/**
 * `contribute` / `contribute doctor` / `contribute pack`: a contributor's runs of
 * the checkout's canonical configs against its draft release, handed to the
 * owner as a signed tarball. No server.
 *
 * `contribute` runs each chosen config (default: every canonical config that
 * runs here, fits and has its weights and runtime), `smoke-config` first, each
 * under a local run id recorded at `<store>/contributions/<runId>.json`. A
 * config whose recorded run of the same resolved config is unfinished resumes
 * it; one whose run is complete is not rerun. A config that fails is recorded in
 * `<store>/contributions/failures.json` and the rest still run. Code items are
 * left unscored (the owner scores them at import). `pack` signs a manifest of
 * every recorded run whose cells are all sealed with the machine key and writes
 * the contribution tarball (`contribute/tarball.ts`), which the contributor
 * sends to the owner by hand. `--json` prints newline-delimited events.
 */
import { randomUUID } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { Args, Command, Options } from "@effect/cli";
import { FileSystem } from "@effect/platform";
import { NodeHttpClient } from "@effect/platform-node";
import { Console, Effect, Either, Option, Schema as S } from "effect";
import { loadSelectedChallenges } from "../../config/challenges.js";
import type { ResolvedConfiguration } from "../../config/configurations.js";
import { stableStringify } from "../../config/hashing.js";
import { formatReport, hostPathProblems, importTarball } from "../../contribute/import.js";
import { machineKey, sign } from "../../contribute/machine-key.js";
import { ContributionFailure, Handle, jsonEntry, writeTarGz } from "../../contribute/tarball.js";
import { ContributeError } from "../../errors/index.js";
import { ChatCompletionLive } from "../../llm/chat-completion.js";
import { probeHardware, runtimeRunsHere } from "../../orchestration/hardware.js";
import { defaultRunEnv, gitSha } from "../../orchestration/run-loop.js";
import { runMatrix } from "../../orchestration/run-matrix.js";
import type { RunModelDeps } from "../../orchestration/run-model.js";
import { loadRelease } from "../../release/release.js";
import { bundlePath, hardwareIdOf, readBundle, type VerifiedBundle } from "../../store/bundle.js";
import { sha256Hex } from "../../store/digest.js";
import { loadPresent } from "../../store/store-index.js";
import { weightsDigest } from "../../store/weights.js";
import { makeRunDeps } from "../deps.js";
import { makeLoggerLayer } from "../logger.js";
import { formatCellLine } from "../matrix-format.js";
import {
  canonicalConfigs,
  downloadCommand,
  emit,
  fitMemoryBytes,
  homeOpt,
  hostMemory,
  installHint,
  jsonOpt,
  localState,
  macDevices,
  macWiredLimitMb,
  RELEASE,
  REPO,
  SMOKE,
  say,
  storeOpt,
  unknownShaProblem,
} from "./contribute-common.js";
import { benchPaths, doctorCommand, nodeRunner, recordedHandle, redactPaths } from "./doctor.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const challengesDir = (repo: string) => path.join(repo, "releases", RELEASE, "challenges");

const ContributionRecord = S.Struct({
  runId: S.String,
  contributor: S.String,
  configId: S.String,
  release: S.String,
  /** the `--challenges` glob; absent: every challenge */
  challenges: S.optional(S.String),
  createdAt: S.String,
  /** the resolved config the run ran; a later run of the same config resumes it */
  config: S.Unknown,
});
type ContributionRecord = typeof ContributionRecord.Type;

const fail = (reason: string) => Effect.fail(new ContributeError({ reason }));
const recordsDir = (store: string) => path.join(store, "contributions");
const recordPath = (store: string, runId: string) => path.join(recordsDir(store), `${runId}.json`);
const readRecord = (file: string) =>
  Effect.flatMap(FileSystem.FileSystem, (fs) => fs.readFileString(file)).pipe(
    Effect.flatMap(S.decode(S.parseJson(ContributionRecord))),
    Effect.mapError(
      () => new ContributeError({ reason: `no readable contribution record at ${file}` }),
    ),
  );

/** The checkout's canonical configs, as a failure the run loop records. */
const checkoutConfigs = Effect.mapError(
  canonicalConfigs(),
  (e) => new ContributeError({ reason: `configs.yaml: ${e.message}` }),
);

/**
 * The canonical configs runnable on `platform` (no MLX or oMLX off macOS), each
 * with its local state (`localState`) against `fitMemoryBytes`.
 */
export const contributeConfigs = (
  runtimeVersion: RunModelDeps["runtimeVersion"],
  platform: string = process.platform,
  memoryBytes?: number,
) =>
  Effect.gen(function* () {
    const canonical = yield* checkoutConfigs;
    const memory =
      memoryBytes ??
      fitMemoryBytes(yield* probeHardware, {
        ...hostMemory(),
        devices: yield* macDevices(platform),
        platform,
        wiredLimitMb: yield* macWiredLimitMb(platform),
      });
    const configs = [];
    for (const c of canonical.filter((x) => runtimeRunsHere(x.runtime, platform)))
      configs.push({
        id: c.id,
        runtime: c.runtime,
        ...(yield* localState(c, yield* runtimeVersion(c.runtime), memory, platform)),
      });
    return { memoryBytes: memory, configs };
  });

/** The configs a bare `contribute` picks: fits, weights present, runtime installed. */
export const allFitting = (
  configs: ReadonlyArray<{
    readonly id: string;
    readonly fits: boolean | null;
    readonly downloaded: boolean;
    readonly runtimeInstalled: boolean;
  }>,
) => configs.filter((c) => c.fits === true && c.downloaded && c.runtimeInstalled).map((c) => c.id);

/** Why `config` may not run on this machine; undefined when it may. */
const hereProblem = (config: ResolvedConfiguration, version: string, platform: string) =>
  !runtimeRunsHere(config.runtime, platform)
    ? `${config.runtime} runs only on macOS; pick a llama.cpp config`
    : version === "unknown"
      ? `${config.runtime} is not installed (or its version is unreadable); install it: ${installHint(config.runtime, platform)}`
      : undefined;

export interface ContributeArgs {
  readonly handle: string;
  readonly challengesPattern: string | undefined;
  readonly store: string;
  readonly home: string;
  readonly json: boolean;
  readonly platform?: string;
  /** the canonical configs; default the checkout's (tests pass their own) */
  readonly canonical?: ReadonlyArray<ResolvedConfiguration>;
}

/**
 * Runs one config: the unfinished recorded run of the same resolved config and
 * challenge selection (`resume`), or a new run under a new local run id. Creates
 * the machine key on first use. Fails before anything runs when the config is
 * not canonical, cannot run here or has no weights, or the harness commit is unknown.
 */
export const contributeRun = (
  args: ContributeArgs & { readonly configId: string; readonly resume?: ContributionRecord },
  deps: RunModelDeps,
) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const platform = args.platform ?? process.platform;
    const canonical = args.canonical ?? (yield* checkoutConfigs);
    const config = canonical.find((c) => c.id === args.configId);
    if (config === undefined)
      return yield* fail(`no canonical config '${args.configId}' in configs.yaml`);
    const problem = hereProblem(config, yield* deps.runtimeVersion(config.runtime), platform);
    if (problem !== undefined) return yield* fail(problem);
    const selected = yield* loadSelectedChallenges(challengesDir(REPO), args.challengesPattern);
    if (selected.stems.length === 0)
      return yield* fail(`no challenges matched '${args.challengesPattern}'`);
    if ((yield* weightsDigest(args.store, config)) === null)
      return yield* fail(`weights not downloaded or incomplete: ${downloadCommand(config)}`);
    // A run whose harness commit is unknown is useless to the owner (import refuses it).
    const env = yield* defaultRunEnv();
    if (env.harnessGitSha === "unknown")
      return yield* fail(
        unknownShaProblem(
          (yield* nodeRunner("git", ["rev-parse", "HEAD"])).stderr,
          process.cwd(),
          env.hardware.container,
        ),
      );
    yield* machineKey(args.home);
    let record = args.resume;
    if (record === undefined) {
      record = {
        runId: randomUUID(),
        contributor: args.handle,
        configId: config.id,
        release: RELEASE,
        ...(args.challengesPattern === undefined ? {} : { challenges: args.challengesPattern }),
        createdAt: new Date().toISOString(),
        config,
      };
      yield* fs.makeDirectory(recordsDir(args.store), { recursive: true });
      yield* fs.writeFileString(
        recordPath(args.store, record.runId),
        `${JSON.stringify(record)}\n`,
      );
      yield* say(args.json, `run ${record.runId} (${config.id})`, {
        event: "created",
        runId: record.runId,
        contributor: record.contributor,
        configId: config.id,
      });
    } else
      yield* say(args.json, `resuming run ${record.runId} (${config.id})`, {
        event: "resumed",
        runId: record.runId,
        configId: config.id,
      });
    const runId = record.runId;
    const cells = yield* runMatrix({
      configs: [config],
      challenges: [...selected.challenges],
      store: args.store,
      release: RELEASE,
      runId,
      contributor: record.contributor,
      env,
      present: yield* loadPresent(args.store, runId),
      ownRunOnly: true,
      // Code items need the Docker sandbox; the owner scores them at import.
      skipSandboxScoring: true,
      deps,
      onCell: (cell, i, total) =>
        say(args.json, formatCellLine(cell, i, total), {
          event: "cell",
          challenge: cell.challengeStem,
          status: cell.status,
          ...(cell.score === undefined ? {} : { score: cell.score }),
          ...(cell.reason === undefined ? {} : { reason: cell.reason }),
        }),
    });
    const unfinished = cells.filter((c) => c.status === "ERROR" || c.status === "SKIPPED").length;
    yield* say(
      args.json,
      unfinished === 0
        ? `run ${runId}: every cell sealed`
        : `run ${runId}: ${unfinished} of ${cells.length} cells unfinished`,
      { event: "done", runId, cells: cells.length, unfinished },
    );
    return { runId, cells };
  });

interface Ident {
  readonly home: string;
  readonly hostname: string;
  readonly username: string;
}

/** This machine's home directory, hostname and user name. */
const identHere = (): Ident => ({
  home: os.homedir(),
  hostname: os.hostname(),
  // Throws without a passwd entry (a container's bare uid): then there is no name to leak.
  username: Either.getOrElse(
    Either.try(() => os.userInfo().username),
    () => "",
  ),
});

const escapeRe = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The kinds of this machine's values in `text`: the home directory and each of
 * `paths` (absolute, ≥3 chars) as a path prefix (followed by a separator, a
 * quote or the line's end, so a home `/root` is not `/rooted`); the user name
 * (any length) only as a home-directory path segment (`/home/<u>`,
 * `/Users/<u>`, `C:\Users\<u>` and its JSON-escaped form), so a short name
 * inside ordinary output (`dev` in `devices`) is not one; the hostname or its
 * first DNS label (≥3 chars) as a whole word, any case, in `hostText` only
 * (default `text`): a hostname like `ubuntu` or `server` is an ordinary word in
 * model output, so callers pass only the text a host identifier could leak into.
 */
export const localKinds = (
  text: string,
  ident: Ident,
  paths: ReadonlyArray<readonly [string, string]>,
  hostText: string = text,
): string[] => {
  const u = escapeRe(ident.username);
  const word = (v: string) =>
    v.length >= 3 &&
    new RegExp(`(?<![A-Za-z0-9_-])${escapeRe(v)}(?![A-Za-z0-9_-])`, "i").test(hostText);
  const prefix = (p: string) =>
    p.length >= 3 && new RegExp(String.raw`${escapeRe(p)}(?=[/\\"]|$)`, "m").test(text);
  const userPath =
    u !== "" &&
    (new RegExp(`/(?:home|Users)/${u}(?=/|"|$)`, "m").test(text) ||
      new RegExp(String.raw`[A-Za-z]:\\Users\\${u}(?=\\|"|$)`, "im").test(text) ||
      new RegExp(String.raw`[A-Za-z]:\\\\Users\\\\${u}(?=\\\\|"|$)`, "im").test(text));
  const hits: ReadonlyArray<readonly [string, boolean]> = [
    ["home directory", prefix(ident.home)],
    ["hostname", word(ident.hostname) || word(ident.hostname.split(".")[0] ?? "")],
    ["user name", userPath],
    ...paths.map(([kind, p]) => [kind, prefix(p)] as const),
  ];
  return hits.filter(([, hit]) => hit).map(([kind]) => kind);
};

/**
 * Where a host identifier could leak structurally: each header without its
 * `config` (the canonical config's text; its host paths are `hostPathProblems`)
 * and `env.hardware` (the probe's os, cpu and gpu strings name products, not
 * this host), and each execution's harness `error`; never model-generated text.
 */
export const hostText = (bundles: ReadonlyArray<VerifiedBundle>) =>
  bundles
    .flatMap((b) => {
      const { config: _config, env: fullEnv, ...header } = b.header;
      const { hardware: _hardware, ...env } = fullEnv;
      return [
        JSON.stringify({ ...header, env }),
        ...b.executions.flatMap((e) => (e.error === null ? [] : [e.error])),
      ];
    })
    .join("\n");

interface Stored {
  readonly bundle: VerifiedBundle;
  readonly bytes: Uint8Array;
}

/**
 * The newest complete sealed bundle of the run per selected challenge, or why
 * the run may not be packed: a missing challenge, a host path in a header, one
 * of this machine's values in the bytes (`localKinds`), or several config digests.
 */
const completeBundles = (
  r: ContributionRecord,
  mine: ReadonlyArray<Stored>,
  local: (text: string, host: string) => string[],
) =>
  Effect.gen(function* () {
    const dir = challengesDir(REPO);
    const { challenges } = yield* loadSelectedChallenges(dir, r.challenges).pipe(
      Effect.mapError((e) => new ContributeError({ reason: `${dir}: ${e.message}` })),
    );
    const chosen: Stored[] = [];
    const missing: string[] = [];
    for (const { resolved: ch } of challenges) {
      const keys = ch.items.map((i) => `${ch.id}/${i.itemId}`);
      const [newest] = mine
        .filter(({ bundle: b }) => {
          if (b.header.challenge !== ch.id || b.header.release !== r.release) return false;
          const held = new Set(b.executions.map((e) => e.item));
          return keys.every((k) => held.has(k));
        })
        .sort(
          (a, b) =>
            b.bundle.header.run.startedAt.localeCompare(a.bundle.header.run.startedAt) ||
            a.bundle.digest.localeCompare(b.bundle.digest),
        );
      if (newest === undefined) missing.push(ch.id);
      else chosen.push(newest);
    }
    if (missing.length > 0)
      return Either.left(
        `${missing.length} of ${challenges.length} challenges have no complete sealed bundle (${missing.join(", ")})`,
      );
    const hostPaths = chosen.flatMap((s) => hostPathProblems(s.bundle.header));
    if (hostPaths.length > 0) return Either.left(hostPaths.join("; "));
    const text = chosen.map((s) => Buffer.from(s.bytes).toString("utf8")).join("\n");
    const found = local(text, hostText(chosen.map((s) => s.bundle)));
    if (found.length > 0) return Either.left(`its bundles hold this machine's ${found.join(", ")}`);
    if (new Set(chosen.map((s) => s.bundle.header.configDigest)).size !== 1)
      return Either.left("its bundles name several config digests");
    return Either.right(chosen.map((s) => s.bundle));
  });

/** The run id a bundle's header line names, without verifying the bundle; undefined when unreadable. */
const runIdOf = (bytes: Uint8Array) => {
  const line = Buffer.from(bytes.subarray(0, Buffer.from(bytes).indexOf(10))).toString("utf8");
  return Either.getOrUndefined(
    Either.try(() => (JSON.parse(line) as { run: { id: string } }).run.id),
  );
};

interface LeftOut {
  readonly runId: string;
  readonly configId?: string;
  readonly reason: string;
}

/**
 * The store's recorded runs: those whose selected challenges each have a
 * complete sealed bundle (`completeBundles`), and the others with the reason. An
 * unreadable record or a recorded run's corrupt bundle leaves out only that run;
 * bundles of unrecorded runs are not verified.
 */
const scanRuns = (store: string, home: string) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const left: LeftOut[] = [];
    const names = (yield* fs
      .readDirectory(recordsDir(store))
      .pipe(Effect.orElseSucceed(() => [] as string[])))
      .filter((n) => UUID.test(n.slice(0, -".json".length)) && n.endsWith(".json"))
      .sort();
    const records: ContributionRecord[] = [];
    for (const n of names) {
      const r = yield* Effect.either(readRecord(path.join(recordsDir(store), n)));
      if (Either.isRight(r)) records.push(r.right);
      else left.push({ runId: n.slice(0, -".json".length), reason: `record ${n} does not read` });
    }
    const ids = new Set(records.map((r) => r.runId));
    const byRun = new Map<string, Stored[]>();
    const broken = new Map<string, string>();
    const bundleNames = yield* fs
      .readDirectory(path.join(store, "bundles"))
      .pipe(Effect.orElseSucceed(() => [] as string[]));
    for (const n of bundleNames.filter((x) => /^[0-9a-f]{64}\.jsonl$/.test(x))) {
      const file = path.join(store, "bundles", n);
      const bytes = yield* fs.readFile(file);
      const runId = runIdOf(bytes);
      if (runId === undefined || !ids.has(runId)) continue;
      const b = yield* Effect.either(readBundle(file));
      // Named by the file, not by its absolute path.
      if (Either.isLeft(b))
        broken.set(
          runId,
          `bundle ${n} fails its check: ${"check" in b.left ? `${b.left.check}: ${b.left.detail}` : b.left._tag}`,
        );
      else byRun.set(runId, [...(byRun.get(runId) ?? []), { bundle: b.right, bytes }]);
    }
    const ident = identHere();
    const paths = [
      ["store path", path.resolve(store)],
      ["bench home path", path.resolve(home)],
    ] as const;
    const local = (text: string, host: string) => localKinds(text, ident, paths, host);
    const complete: Array<{ record: ContributionRecord; bundles: VerifiedBundle[] }> = [];
    for (const r of records.sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
      const bad = broken.get(r.runId);
      const got =
        bad === undefined
          ? yield* completeBundles(r, byRun.get(r.runId) ?? [], local)
          : Either.left(bad);
      if (Either.isLeft(got)) left.push({ runId: r.runId, configId: r.configId, reason: got.left });
      else complete.push({ record: r, bundles: got.right });
    }
    return { records, complete, left };
  });

const failuresPath = (store: string) => path.join(recordsDir(store), "failures.json");

/** `<store>/contributions/failures.json`: every config failure `contribute` recorded (none when absent or unreadable). */
const readFailures = (store: string) =>
  Effect.flatMap(FileSystem.FileSystem, (fs) => fs.readFileString(failuresPath(store))).pipe(
    Effect.flatMap(S.decode(S.parseJson(S.Array(ContributionFailure)))),
    Effect.orElseSucceed((): ReadonlyArray<ContributionFailure> => []),
  );

/**
 * What `failures.json` holds: per config the latest recorded failure, dropped
 * when a packed run of that config started after it, then the runs pack left
 * out (but those a kept failure already names).
 */
export const packFailures = (
  recorded: ReadonlyArray<ContributionFailure>,
  packed: ReadonlyArray<{ readonly configId: string; readonly createdAt: string }>,
  left: ReadonlyArray<LeftOut>,
): ContributionFailure[] => {
  const at = (f: ContributionFailure) => (typeof f["at"] === "string" ? f["at"] : "");
  const latest = new Map<string, ContributionFailure>();
  for (const f of recorded) {
    const prev = latest.get(f.configId);
    if (prev === undefined || at(f) >= at(prev)) latest.set(f.configId, f);
  }
  const kept = [...latest.values()]
    .filter((f) => !packed.some((r) => r.configId === f.configId && r.createdAt > at(f)))
    .sort((a, b) => a.configId.localeCompare(b.configId));
  const named = new Set(kept.flatMap((f) => (f.runId === undefined ? [] : [f.runId])));
  return [
    ...kept,
    ...left
      .filter((l) => !named.has(l.runId))
      .map((l) => ({ configId: l.configId ?? "unknown", runId: l.runId, reason: l.reason })),
  ];
};

/**
 * Writes the tarball (`out`, default `<store>/contributions/<handle>-<YYYY-MM-DD>-<shortid>.tar.gz`)
 * from every recorded run whose selected challenges each have a complete sealed
 * bundle; other runs are named (`skipped`) and listed in `failures.json`.
 * `hardware`, `hardwareId` and `clientGitSha` are the newest bundle's; a run on
 * other hardware is left out. `failures.json` holds `packFailures`, `doctor.json`
 * the latest doctor report. The manifest is signed with the machine key.
 */
export const contributePack = (o: {
  readonly store: string;
  readonly home: string;
  readonly out?: string | undefined;
  readonly json: boolean;
}) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const skip = ({ runId, configId, reason }: LeftOut) =>
      say(
        o.json,
        `left out run ${runId}${configId === undefined ? "" : ` (${configId})`}: ${reason}`,
        {
          event: "skipped",
          runId,
          ...(configId === undefined ? {} : { configId }),
          reason,
        },
      );
    const scan = yield* scanRuns(o.store, o.home);
    const recorded = yield* readFailures(o.store);
    if (scan.records.length === 0 && scan.left.length === 0 && recorded.length === 0)
      return yield* fail(
        `no contribution run or failure in ${recordsDir(o.store)}; run \`./bench contribute\``,
      );
    const left = [...scan.left];
    const newest = scan.complete
      .flatMap((r) => r.bundles)
      .sort((a, b) => b.header.run.startedAt.localeCompare(a.header.run.startedAt))[0];
    // No complete run: the tarball carries only the failures and doctor report, on this machine's hardware.
    const env = newest?.header.env;
    const hardware = env?.hardware ?? (yield* probeHardware);
    const hardwareId = env?.hardwareId ?? hardwareIdOf(hardware);
    const clientGitSha = env?.harnessGitSha ?? (yield* gitSha);
    const runs = scan.complete.filter((r) =>
      r.bundles.every((b) => b.header.env.hardwareId === hardwareId),
    );
    for (const r of scan.complete.filter((x) => !runs.includes(x)))
      left.push({
        runId: r.record.runId,
        configId: r.record.configId,
        reason: `ran on other hardware than the newest run (hardwareId ${hardwareId})`,
      });
    for (const l of left) yield* skip(l);
    const handles = new Set(runs.map((r) => r.record.contributor));
    if (handles.size > 1)
      return yield* fail(
        `the complete runs name several handles (${[...handles].join(", ")}); one tarball holds one handle`,
      );
    const contributor =
      newest?.header.run.contributor ??
      (yield* recordedHandle(o.store)) ??
      recorded
        .map((f) => f["contributor"])
        .filter((h) => typeof h === "string")
        .at(-1);
    if (typeof contributor !== "string")
      return yield* fail("no handle recorded; run `./bench contribute --handle <handle>`");
    const key = yield* machineKey(o.home);
    // The owner's reports.
    const hide = (t: string) => redactPaths(t, benchPaths(o));
    const failureList = packFailures(
      recorded,
      runs.map((r) => r.record),
      left,
    ).map(({ reason, stderrTail, ...f }) => ({
      ...f,
      reason: hide(reason),
      ...(stderrTail === undefined ? {} : { stderrTail: hide(stderrTail) }),
    }));
    const failures = jsonEntry(failureList);
    const doctorFile = path.join(o.home, "doctor.json");
    // An unreadable or unparseable report packs as null.
    const doctor = jsonEntry(
      (yield* fs.exists(doctorFile))
        ? yield* fs.readFileString(doctorFile).pipe(
            Effect.flatMap((t) => Effect.try(() => JSON.parse(t) as unknown)),
            Effect.orElseSucceed(() => null),
          )
        : null,
    );
    // A bug guard: everything above is redacted, so neither report may still change under redaction.
    for (const [name, bytes] of [
      ["failures.json", failures],
      ["doctor.json", doctor],
    ] as const) {
      const text = bytes.toString("utf8");
      if (hide(text) !== text)
        return yield* fail(
          `${name} still holds a local path or name (home directory, hostname, user name, store or bench home path); nothing was written. Rerun \`./bench contribute doctor\`, then pack again; if it persists, tell the owner (this is a client bug)`,
        );
    }
    const manifest = {
      format: 1 as const,
      contributor,
      clientGitSha,
      release: newest?.header.release ?? RELEASE,
      publicKey: key.publicKey,
      hardware,
      hardwareId,
      runs: runs.map((r) => ({
        runId: r.record.runId,
        configId: r.record.configId,
        configDigest: r.bundles[0]?.header.configDigest ?? "",
        bundles: r.bundles.map((b) => b.digest).sort(),
      })),
      packedAt: new Date().toISOString(),
      failuresSha256: sha256Hex(failures),
      doctorSha256: sha256Hex(doctor),
    };
    const text = stableStringify(manifest);
    const entries = [
      { name: "manifest.json", bytes: Buffer.from(`${text}\n`) },
      {
        name: "signature.json",
        bytes: Buffer.from(`${stableStringify({ signature: sign(key.privateKey, text) })}\n`),
      },
      { name: "failures.json", bytes: failures },
      { name: "doctor.json", bytes: doctor },
    ];
    const all = runs.flatMap((r) => r.bundles);
    for (const b of all.sort((x, y) => x.digest.localeCompare(y.digest)))
      entries.push({
        name: `bundles/${b.digest}.jsonl`,
        bytes: Buffer.from(yield* fs.readFile(bundlePath(o.store, b.digest))),
      });
    const tar = writeTarGz(entries);
    const file =
      o.out ??
      path.join(
        recordsDir(o.store),
        `${contributor}-${manifest.packedAt.slice(0, 10)}-${sha256Hex(text).slice(0, 8)}.tar.gz`,
      );
    yield* fs.makeDirectory(path.dirname(file), { recursive: true });
    yield* fs.writeFile(file, tar);
    const size =
      tar.length < 2 ** 20
        ? `${Math.ceil(tar.length / 1024)} KiB`
        : `${(tar.length / 2 ** 20).toFixed(1)} MiB`;
    yield* say(
      o.json,
      [
        `wrote ${file} (${size})`,
        "The owner will see:",
        ...runs.map((r) => `  run ${r.record.runId} (${r.record.configId}): complete`),
        ...failureList.map(
          (f) =>
            `  failed ${f.configId}${f.runId === undefined ? "" : ` (run ${f.runId})`}: ${f.reason}`,
        ),
        `  doctor report: ${doctor.toString().trim() === "null" ? "none (run `./bench contribute doctor`)" : "included"}`,
        "Send this file to the benchmark owner by hand (chat or email).",
      ].join("\n"),
      {
        event: "packed",
        path: file,
        bytes: tar.length,
        runs: runs.length,
        failures: failureList.length,
        doctor: doctor.toString().trim() !== "null",
      },
    );
    return file;
  });

/** `ids` in run order: `smoke-config` first, once. */
export const runOrder = (ids: ReadonlyArray<string>): string[] => [
  SMOKE,
  ...[...new Set(ids)].filter((id) => id !== SMOKE),
];

/** A failure's reason: a tagged error's reason (its `String()` is only its tag), else its message. */
const reasonOf = (e: unknown) => {
  const f = (typeof e === "object" && e !== null ? e : {}) as Record<string, unknown>;
  return typeof f["reason"] === "string"
    ? f["reason"]
    : typeof f["message"] === "string" && f["message"] !== ""
      ? f["message"]
      : String(e);
};

/**
 * The command boundary: an expected failure prints as one line on stderr (or,
 * under `--json`, an `error` event on stdout) and exits non-zero, not as a
 * stack trace. Defects still surface whole.
 */
export const reportFailure =
  (json: boolean) =>
  <A, E, R>(e: Effect.Effect<A, E, R>) =>
    e.pipe(
      Effect.catchAll((err) =>
        Effect.zipRight(
          json
            ? emit({ event: "error", message: reasonOf(err) })
            : Console.error(`error: ${reasonOf(err)}`),
          Effect.sync(() => {
            process.exitCode = 1;
          }),
        ),
      ),
    );

/**
 * Runs each config of `configIds` (none: every canonical config that runs here,
 * fits and has its weights and runtime), `smoke-config` first (`runOrder`). A
 * config whose recorded run of the same resolved config and challenges is
 * complete is not rerun; one whose run is unfinished resumes it. A config
 * refused before it starts, or whose server fails to start or dies (an `ERROR`
 * or `SKIPPED` cell), is recorded in `failures.json` with a redacted reason and
 * server log tail, and the next config runs. Fails at the end, naming every
 * failed config. Cells that ran, whatever their score, are results.
 */
export const contributeRuns = (
  args: Omit<ContributeArgs, "handle"> & {
    readonly handle: string | undefined;
    readonly configIds: ReadonlyArray<string>;
  },
  runDeps: RunModelDeps,
) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const platform = args.platform ?? process.platform;
    // One version probe per runtime, however many configs use it.
    const deps = {
      ...runDeps,
      runtimeVersion: yield* Effect.cachedFunction(runDeps.runtimeVersion),
    };
    const handle = args.handle ?? (yield* recordedHandle(args.store));
    if (handle === undefined) return yield* fail("a first run needs --handle <handle>");
    if (Either.isLeft(S.decodeEither(Handle)(handle)))
      return yield* fail(
        `handle '${handle}': 2-32 of a-z, 0-9 and '-', starting with a letter or digit`,
      );
    const canonical = args.canonical ?? (yield* checkoutConfigs);
    // A missing prerequisite is the machine's, not a config's: refuse before anything runs or is recorded.
    const smoke = canonical.find((c) => c.id === SMOKE);
    const missing =
      smoke === undefined
        ? [`no ${SMOKE} in configs.yaml`]
        : [
            hereProblem(smoke, yield* deps.runtimeVersion(smoke.runtime), platform),
            (yield* weightsDigest(args.store, smoke)) === null
              ? `${SMOKE} weights not downloaded: ${downloadCommand(smoke)}`
              : undefined,
          ].filter((p) => p !== undefined);
    if (missing.length > 0)
      return yield* fail(
        `${missing.join("; ")}. Nothing ran; fix this (\`./bench contribute doctor\` lists every check with its fix), then rerun`,
      );
    let wanted = args.configIds;
    if (wanted.length === 0) {
      const { configs } = yield* contributeConfigs(deps.runtimeVersion, platform);
      wanted = allFitting(configs);
      for (const c of configs.filter((x) => !wanted.includes(x.id)))
        yield* say(
          args.json,
          `not picked ${c.id}: ${
            !c.downloaded
              ? `${c.incomplete ? "incomplete download: rerun" : "weights not downloaded:"} ${c.downloadCommand}`
              : !c.runtimeInstalled
                ? `${c.runtime} missing (${c.installHint})`
                : "too large for this machine"
          }`,
          {
            event: "unpicked",
            configId: c.id,
            downloaded: c.downloaded,
            runtimeInstalled: c.runtimeInstalled,
            fits: c.fits,
          },
        );
      if (wanted.length === 0)
        return yield* fail(
          "no config is ready here (each is not downloaded, lacks its runtime or is too large; see above). Nothing ran; `./bench contribute doctor` lists every check with its fix",
        );
    }
    const ids = runOrder(wanted);
    const scan = yield* scanRuns(args.store, args.home);
    const done = new Set(scan.complete.map((r) => r.record.runId));
    const failed: ContributionFailure[] = [];
    for (const configId of ids) {
      const current = canonical.find((c) => c.id === configId);
      // The newest recorded run of this exact config and challenge selection.
      const prior = scan.records
        .filter(
          (r) =>
            r.configId === configId &&
            r.contributor === handle &&
            r.challenges === args.challengesPattern &&
            current !== undefined &&
            stableStringify(r.config) === stableStringify(current),
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      if (prior !== undefined && done.has(prior.runId)) {
        yield* say(args.json, `${configId}: run ${prior.runId} is complete`, {
          event: "complete",
          runId: prior.runId,
          configId,
        });
        continue;
      }
      const got = yield* Effect.either(
        contributeRun(
          {
            ...args,
            handle,
            canonical,
            configId,
            ...(prior === undefined ? {} : { resume: prior }),
          },
          deps,
        ),
      );
      const down = Either.isRight(got)
        ? got.right.cells.filter((c) => c.status === "ERROR" || c.status === "SKIPPED")
        : [];
      if (Either.isRight(got) && down.length === 0) continue;
      const tail = down.find((c) => c.logTail !== undefined)?.logTail;
      const failure: ContributionFailure = {
        configId,
        contributor: handle,
        ...(Either.isRight(got) ? { runId: got.right.runId } : {}),
        reason: redactPaths(
          Either.isLeft(got)
            ? reasonOf(got.left)
            : [...new Set(down.map((c) => `${c.status}: ${c.reason ?? "no reason"}`))].join("; "),
          benchPaths(args),
        ),
        ...(tail === undefined ? {} : { stderrTail: redactPaths(tail, benchPaths(args)) }),
        at: new Date().toISOString(),
      };
      failed.push(failure);
      yield* fs.makeDirectory(recordsDir(args.store), { recursive: true });
      yield* fs.writeFileString(
        failuresPath(args.store),
        // A retry's failure replaces the config's earlier one.
        `${JSON.stringify([...(yield* readFailures(args.store)).filter((f) => f.configId !== configId), failure])}\n`,
      );
      yield* say(args.json, `config ${configId} failed: ${failure.reason}`, {
        event: "failed",
        ...failure,
      });
    }
    if (failed.length > 0) {
      yield* say(
        args.json,
        `${failed.length} of ${ids.length} configs failed (${failed.map((f) => f.configId).join(", ")}); they are recorded in ${failuresPath(args.store)} and \`./bench contribute pack\` sends them to the owner with the complete runs. Do not retry them: pack and send.`,
        { event: "failures", configs: failed.map((f) => f.configId) },
      );
      return yield* fail(`${failed.length} of ${ids.length} configs failed`);
    }
    yield* say(args.json, "every config ran; `./bench contribute pack` writes the tarball", {
      event: "finished",
      configs: ids,
    });
  });

const packCommand = Command.make(
  "pack",
  {
    out: Options.file("out").pipe(
      Options.optional,
      Options.withDescription(
        "Tarball to write (default: <store>/contributions/<handle>-<date>-<id>.tar.gz)",
      ),
    ),
    home: homeOpt,
    store: storeOpt,
    json: jsonOpt,
  },
  (o) =>
    contributePack({
      store: o.store,
      home: o.home,
      out: Option.getOrUndefined(o.out),
      json: o.json,
    }).pipe(Effect.asVoid, reportFailure(o.json)),
).pipe(Command.withDescription("Write the signed tarball of every complete run, to send by hand"));

/**
 * The owner's import of a contributor's tarball (`contribute/import.ts`) against
 * this checkout's configs and draft. Fails (non-zero exit) only when the whole
 * file is refused or on an infrastructure error; refused runs are in the report.
 */
const importCommand = Command.make(
  "import",
  {
    file: Args.file({ name: "file.tar.gz", exists: "yes" }).pipe(
      Args.withDescription("A contribution tarball (`./bench contribute pack`)"),
    ),
    store: storeOpt,
  },
  (o) =>
    Effect.gen(function* () {
      const release = yield* loadRelease(path.join(REPO, "releases", RELEASE));
      const report = yield* importTarball(o.file, {
        store: o.store,
        release,
        configs: yield* checkoutConfigs,
        harnessGitSha: yield* gitSha,
      });
      for (const line of formatReport(report)) yield* Console.log(line);
      yield* Console.log(`report: ${o.file}.import.json`);
      if (report.fileProblems.length > 0) return yield* fail("the tarball was refused");
      if (report.error !== null) return yield* fail("the import stopped on an error");
    }).pipe(Effect.provide(makeLoggerLayer(false)), reportFailure(false)),
).pipe(
  Command.withDescription(
    "Owner: verify a contribution tarball, place accepted runs' bundles in the store and score them",
  ),
);

/** `contribute`'s subcommands. */
export const contributeSubcommands = [doctorCommand, packCommand, importCommand] as const;

export const contributeCommand = Command.make(
  "contribute",
  {
    config: Options.text("config").pipe(
      Options.repeated,
      Options.withDescription(
        "Canonical config id; repeat for several. Default: every config that runs here, fits and has its weights and runtime",
      ),
    ),
    handle: Options.text("handle").pipe(
      Options.optional,
      Options.withDescription("Your contributor handle (default: the one earlier runs recorded)"),
    ),
    challenges: Options.text("challenges").pipe(
      Options.optional,
      Options.withDescription("Glob over challenge file stems. Default: all."),
    ),
    home: homeOpt,
    store: storeOpt,
    json: jsonOpt,
    verbose: Options.boolean("verbose").pipe(Options.withAlias("v"), Options.withDefault(false)),
  },
  (o) =>
    contributeRuns(
      {
        configIds: o.config,
        handle: Option.getOrUndefined(o.handle),
        challengesPattern: Option.getOrUndefined(o.challenges),
        store: o.store,
        home: o.home,
        json: o.json,
      },
      makeRunDeps({}),
    ).pipe(
      reportFailure(o.json),
      Effect.provide(ChatCompletionLive),
      // Hugging Face lookups of the weights' revision (`weightsSource`).
      Effect.provide(NodeHttpClient.layer),
      Effect.provide(makeLoggerLayer(o.verbose)),
    ),
).pipe(
  Command.withDescription(
    "Run canonical configs of this checkout against the draft (smoke-config first), recording each failure; then doctor, pack",
  ),
  Command.withSubcommands([...contributeSubcommands]),
);
