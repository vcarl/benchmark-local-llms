/**
 * The owner's import of a contribution tarball (`./bench contribute import`),
 * with no server. File-level checks (the hostile-input reader, manifest,
 * signature, digests) gate the whole file; past them the decision is per run,
 * all or nothing within a run, with every problem of every run and bundle
 * collected. An accepted run's bundles are placed in `<store>/bundles/` and
 * scored at the draft's eval version (code items in the Docker sandbox). The
 * report is returned and written to `<file>.import.json`. Nothing under
 * `datasets/` changes: adding imported bundles to a dataset is a separate step.
 */
import path from "node:path";
import type { CommandExecutor } from "@effect/platform";
import { FileSystem } from "@effect/platform";
import { Cause, Data, Effect, Either, Option, Schema as S } from "effect";
import { scoreBundles } from "../cli/commands/score.js";
import type { ResolvedConfiguration } from "../config/configurations.js";
import { stableStringify } from "../config/hashing.js";
import { FileIOError } from "../errors/index.js";
import { LLAMACPP_FIXED_FLAGS } from "../llm/servers/llamacpp.js";
import { bundleConfig } from "../orchestration/run-challenge.js";
import { type Release, scorerDigestAt } from "../release/release.js";
import { isCurrent } from "../report/v4-rows.js";
import { ScorerBlob } from "../scoring/rules.js";
import { runSandboxed } from "../scoring/sandbox.js";
import {
  type BundleHeader,
  bundlePath,
  hardwareIdOf,
  readBundle,
  type VerifiedBundle,
} from "../store/bundle.js";
import { digestOf, sha256Hex } from "../store/digest.js";
import { type ContributionFailure, READ_LIMITS, readTarGz, verifyContribution } from "./tarball.js";

class FileRefused extends Data.TaggedError("FileRefused")<{
  readonly reasons: ReadonlyArray<string>;
}> {}

/** Host paths: absolute (`/…`, `C:\…`) or home-relative (`~/…`), in any piece between `=` and `,`. */
const HOST_PATH = /^(\/|~\/|[A-Za-z]:[\\/])/;

/** Host paths in a header's config artifact, chat template or server arguments (bare or after a flag's `=`). */
export const hostPathProblems = (h: BundleHeader): string[] =>
  [
    h.config.artifact,
    h.env.chatTemplate ?? "",
    ...(h.env.extraArgs ?? []),
    ...(h.env.serverFlags ?? []),
  ]
    .filter((x) => x.split(/[=,]/).some((piece) => HOST_PATH.test(piece)))
    .map((p) => `host path ${p}`);

/** Nesting bound for the contributor's `failures.json` and `doctor.json`. */
const MAX_DEPTH = 32;

/** Whether `v` nests objects or arrays deeper than `max` (iterative: no recursion over hostile JSON). */
const depthOver = (v: unknown, max: number) => {
  const stack: [unknown, number][] = [[v, 1]];
  for (let top = stack.pop(); top !== undefined; top = stack.pop()) {
    const [x, d] = top;
    if (x === null || typeof x !== "object") continue;
    if (d > max) return true;
    for (const y of Object.values(x)) stack.push([y, d + 1]);
  }
  return false;
};

/** A contributor-supplied string made safe for a terminal: control characters (ESC, CR, …) escaped. */
export const printable = (s: string) =>
  s.replace(/\p{Cc}/gu, (c) => `\\x${c.charCodeAt(0).toString(16).padStart(2, "0")}`);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Epoch ms of a timestamp written exactly as `Date#toISOString` writes it with a four-digit year, else undefined. */
const instant = (s: string) => {
  const t = Date.parse(s);
  return /^\d{4}-/.test(s) && !Number.isNaN(t) && new Date(t).toISOString() === s ? t : undefined;
};

/** Dotted paths of header strings holding a control character (the system prompt may hold tabs and line breaks). */
const controlCharacters = (h: BundleHeader) => {
  const found: string[] = [];
  const walk = (v: unknown, at: string): void => {
    if (typeof v === "string") {
      const control = at === "config.systemPrompt" ? /[^\P{Cc}\t\n\r]/u : /\p{Cc}/u;
      if (control.test(v)) found.push(at);
    } else if (v !== null && typeof v === "object")
      for (const [k, x] of Object.entries(v)) walk(x, at === "" ? k : `${at}.${k}`);
  };
  walk(h, "");
  return found;
};

export interface RunOutcome {
  readonly runId: string;
  readonly configId: string;
  readonly bundles: number;
  /** accepted: placed in the store; skipped: every bundle already there; refused: nothing placed. */
  readonly state: "accepted" | "skipped" | "refused";
  /** Every problem found, when refused. */
  readonly reasons: ReadonlyArray<string>;
}

export interface DoctorSummary {
  readonly pass: number;
  readonly warn: number;
  readonly fail: number;
  readonly failing: ReadonlyArray<{ readonly id: string; readonly detail: string }>;
}

export interface ImportReport {
  readonly file: string;
  /** An infrastructure failure (IO, sandbox) that stopped placing or scoring. */
  error: string | null;
  /** Why the whole file was refused; empty when it passed the file-level checks. */
  fileProblems: string[];
  contributor: string | null;
  /** First 12 hex of the SHA-256 of the signing public key (SPKI DER). */
  key: string | null;
  hardwareId: string | null;
  runs: RunOutcome[];
  /** Score records appended and already present over the accepted and skipped runs' bundles. */
  scoring: { appended: number; present: number } | null;
  /** The contributor's `failures.json`, as packed. */
  failures: ReadonlyArray<ContributionFailure> | null;
  /** Counts over the packed doctor report's `checks`; null when doctor never ran. */
  doctor: DoctorSummary | null;
}

/** Counts of a doctor report's `checks` by status, and the failing ones; null when absent. */
const doctorSummary = (doctor: unknown): DoctorSummary | null => {
  const checks = (doctor as { checks?: unknown } | null)?.checks;
  if (!Array.isArray(checks)) return null;
  const all = checks.map((c) => c as { id?: unknown; status?: unknown; detail?: unknown });
  const n = (s: string) => all.filter((c) => c.status === s).length;
  return {
    pass: n("pass"),
    warn: n("warn"),
    fail: n("fail"),
    failing: all
      .filter((c) => c.status === "fail")
      .map((c) => ({ id: String(c.id), detail: String(c.detail ?? "") })),
  };
};

/** A no-op in the scoring sandbox: fails when Docker or the sandbox image is unavailable. */
export const sandboxCheck = runSandboxed({
  command: ["python3", "-c", "pass"],
  stdin: "",
  timeoutMs: 120_000,
});

export interface ImportOptions {
  readonly store: string;
  /** The owner's `releases/draft`. */
  readonly release: Release;
  /** The owner's canonical configs (`configs.yaml`). */
  readonly configs: ReadonlyArray<ResolvedConfiguration>;
  readonly harnessGitSha: string;
  /** Runs before scoring code items; defaults to {@link sandboxCheck}. */
  readonly sandbox?: Effect.Effect<unknown, unknown, CommandExecutor.CommandExecutor>;
}

/**
 * Why a contributed bundle may not be accepted into `run`: the header binds to
 * the manifest run, release, config (the owner's canonical config with that id,
 * its digest recomputed as the run path does) and env; strict timestamps; no
 * control characters or host paths; every execution answered the release's
 * current prompt; every release item of the challenge held with samples
 * `0..n-1`; a known harness commit.
 */
export const bundleProblems = (
  b: VerifiedBundle,
  ctx: {
    readonly run: {
      readonly runId: string;
      readonly configId: string;
      readonly configDigest: string;
    };
    readonly contributor: string;
    readonly hardwareId: string;
    readonly release: Release;
    readonly configs: ReadonlyArray<ResolvedConfiguration>;
    readonly now: number;
  },
): string[] => {
  const h = b.header;
  const problems: string[] = [];
  const bind = (what: string, got: string, want: string) => {
    if (got !== want) problems.push(`${what} ${got}, expected ${want}`);
  };
  bind("run id", h.run.id, ctx.run.runId);
  bind("config", h.configId, ctx.run.configId);
  bind("config digest", h.configDigest, ctx.run.configDigest);
  bind("contributor", h.run.contributor, ctx.contributor);
  bind("hardware", h.env.hardwareId, ctx.hardwareId);
  bind("release", h.release, ctx.release.file.release);
  if (h.env.harnessGitSha === "unknown") problems.push("harness commit unknown");

  const c = ctx.configs.find((x) => x.id === h.configId);
  if (c === undefined) problems.push(`config ${h.configId} is not a canonical config`);
  else {
    const want = bundleConfig(c, h.config.weightsDigest);
    if (digestOf(want) !== h.configDigest) {
      const keys = [...new Set([...Object.keys(want), ...Object.keys(h.config)])].filter(
        (k) =>
          stableStringify((want as Record<string, unknown>)[k] ?? null) !==
          stableStringify((h.config as Record<string, unknown>)[k] ?? null),
      );
      problems.push(`config differs from canonical ${c.id} (${keys.sort().join(", ")})`);
    }
    const shown = (v: unknown) => (v === undefined ? "none" : stableStringify(v));
    for (const k of ["ctxSize", "extraArgs"] as const)
      if (shown(h.env[k]) !== shown(c[k]))
        problems.push(`env ${k} ${shown(h.env[k])}, config ${shown(c[k])}`);
    if (c.runtime === "llamacpp" && shown(h.env.serverFlags) !== shown(LLAMACPP_FIXED_FLAGS))
      problems.push(
        `env serverFlags ${shown(h.env.serverFlags)}, expected ${shown(LLAMACPP_FIXED_FLAGS)}`,
      );
  }

  for (const where of controlCharacters(h)) problems.push(`control character in ${where}`);
  problems.push(...hostPathProblems(h));

  const started = instant(h.run.startedAt);
  if (started === undefined)
    problems.push(`started ${h.run.startedAt} is not an ISO-8601 UTC timestamp`);
  if (h.run.finishedAt === null) problems.push("run not finished");
  else {
    const finished = instant(h.run.finishedAt);
    if (finished === undefined)
      problems.push(`finished ${h.run.finishedAt} is not an ISO-8601 UTC timestamp`);
    else if (finished > ctx.now) problems.push(`finished ${h.run.finishedAt}, in the future`);
    else if (started !== undefined && started > finished)
      problems.push(`started ${h.run.startedAt}, after it finished`);
  }

  const held = new Map<string, Set<number>>();
  const stale = new Set<string>();
  for (const e of b.executions) {
    if (scorerDigestAt(ctx.release, null, e.item) === undefined)
      problems.push(`${e.item} is not an item of release ${ctx.release.file.release}`);
    else if (!isCurrent(ctx.release, b, e)) stale.add(e.item);
    held.set(e.item, (held.get(e.item) ?? new Set()).add(e.sample));
  }
  for (const item of stale)
    problems.push(`${item}: stale prompt (messagesDigest is not the release's)`);
  const incomplete = Object.keys(ctx.release.file.items).filter((k) => {
    if (!k.startsWith(`${h.challenge}/`)) return false;
    const got = held.get(k);
    return (
      got === undefined || [...got].some((n) => !Number.isInteger(n) || n < 0 || n >= got.size)
    );
  });
  if (incomplete.length > 0)
    problems.push(`incomplete: no full samples of ${incomplete.join(", ")}`);
  return problems;
};

/**
 * Import `file` into `opts.store`: never fails; an infrastructure failure is
 * the report's `error`. Writes the report to `<file>.import.json`.
 */
export const importTarball = (file: string, opts: ImportOptions) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const report: ImportReport = {
      file,
      error: null,
      fileProblems: [],
      contributor: null,
      key: null,
      hardwareId: null,
      runs: [],
      scoring: null,
      failures: null,
      doctor: null,
    };
    yield* decide(file, opts, report).pipe(
      Effect.catchTag("FileRefused", (e) =>
        Effect.sync(() => {
          report.fileProblems = [...e.reasons];
        }),
      ),
      Effect.scoped,
      Effect.catchAllCause((cause) =>
        Effect.sync(() => {
          report.error = String(Cause.squash(cause));
        }),
      ),
    );
    const out = `${file}.import.json`;
    yield* fs
      .writeFileString(out, `${stableStringify(report)}\n`)
      .pipe(Effect.mapError((cause) => new FileIOError({ path: out, operation: "import", cause })));
    return report;
  });

const decide = (file: string, opts: ImportOptions, report: ImportReport) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const io = (p: string) => (cause: unknown) =>
      new FileIOError({ path: p, operation: "import", cause });
    const refuse = (reasons: ReadonlyArray<string>) => new FileRefused({ reasons });

    // Size-bounded before reading: the tarball is hostile.
    const { size, type } = yield* fs.stat(file).pipe(Effect.mapError(io(file)));
    if (type !== "File") return yield* refuse(["not a regular file"]);
    if (size > BigInt(READ_LIMITS.compressedBytes))
      return yield* refuse([`compressed size ${size} is over ${READ_LIMITS.compressedBytes}`]);
    const bytes = yield* fs.readFile(file).pipe(Effect.mapError(io(file)));
    const tar = readTarGz(bytes);
    if (Either.isLeft(tar)) return yield* refuse([tar.left]);
    const verified = verifyContribution(tar.right);
    if (Either.isLeft(verified)) return yield* refuse(verified.left);
    const { manifest, bundles: files, failures, doctor } = verified.right;
    // The reports are unvalidated JSON: bound their nesting before anything recurses over them.
    for (const [name, v] of [
      ["failures.json", failures],
      ["doctor.json", doctor],
    ] as const)
      if (depthOver(v, MAX_DEPTH)) return yield* refuse([`${name} nests deeper than ${MAX_DEPTH}`]);
    report.contributor = manifest.contributor;
    report.key = sha256Hex(Buffer.from(manifest.publicKey, "base64")).slice(0, 12);
    report.hardwareId = manifest.hardwareId;
    report.failures = failures;
    report.doctor = doctorSummary(doctor);

    const { release } = opts;
    const problems: string[] = [];
    if (manifest.release !== release.file.release)
      problems.push(`release ${manifest.release}, expected ${release.file.release}`);
    if (hardwareIdOf(manifest.hardware) !== manifest.hardwareId)
      problems.push(`hardwareId ${manifest.hardwareId} is not the manifest hardware's`);
    const runIds = manifest.runs.map((r) => r.runId);
    for (const id of runIds) if (!UUID.test(id)) problems.push(`run id ${id} is not a UUID`);
    if (new Set(runIds).size !== runIds.length) problems.push("a run id is listed twice");
    if (problems.length > 0) return yield* refuse(problems);

    const dir = yield* fs
      .makeTempDirectoryScoped({ prefix: "bench-import-" })
      .pipe(Effect.mapError(io("tmp")));
    const now = Date.now();
    const reasonsOf = new Map<string, string[]>();
    const executionsOf = new Map<string, string[]>();
    const checked = new Map<string, VerifiedBundle[]>();
    for (const r of manifest.runs) {
      const reasons: string[] = [];
      const bundles: VerifiedBundle[] = [];
      for (const d of r.bundles) {
        const f = path.join(dir, `${d}.jsonl`);
        yield* fs.writeFile(f, files.get(d) as Uint8Array).pipe(Effect.mapError(io(f)));
        const at = (p: string) => `${d.slice(0, 12)}: ${p}`;
        const b = yield* readBundle(f).pipe(
          Effect.map(Either.right),
          Effect.catchTag("BundleInvalid", (e) =>
            Effect.succeed(Either.left(`${e.check}: ${e.detail}`)),
          ),
        );
        if (Either.isLeft(b)) {
          reasons.push(at(b.left));
          continue;
        }
        for (const p of bundleProblems(b.right, {
          run: r,
          contributor: manifest.contributor,
          hardwareId: manifest.hardwareId,
          release,
          configs: opts.configs,
          now,
        }))
          reasons.push(at(p));
        bundles.push(b.right);
      }
      const challenges = bundles.map((b) => b.header.challenge);
      const doubled = [...new Set(challenges.filter((c, i) => challenges.indexOf(c) !== i))];
      if (doubled.length > 0)
        reasons.push(`more than one bundle of challenge ${doubled.join(", ")}`);
      const executions = bundles.flatMap((b) => b.executions.map(digestOf));
      if (new Set(executions).size !== executions.length)
        reasons.push("execution repeated in the run");
      reasonsOf.set(r.runId, reasons);
      checked.set(r.runId, bundles);
      executionsOf.set(r.runId, executions);
    }
    // Replay: an execution in two runs of the tarball. Outputs are never compared.
    const owners = new Map<string, number>();
    for (const es of executionsOf.values())
      for (const e of new Set(es)) owners.set(e, (owners.get(e) ?? 0) + 1);
    for (const [runId, es] of executionsOf) {
      const shared = es.filter((e) => (owners.get(e) ?? 0) > 1).length;
      if (shared > 0)
        reasonsOf
          .get(runId)
          ?.push(`replay: ${shared} execution(s) also in another run of the tarball`);
    }

    // Place every accepted run's bundles; an identical bundle already stored is left as is.
    const states = new Map<string, RunOutcome["state"]>();
    for (const r of manifest.runs) {
      if ((reasonsOf.get(r.runId) ?? []).length > 0) {
        states.set(r.runId, "refused");
        continue;
      }
      let placed = 0;
      for (const d of r.bundles) {
        const target = bundlePath(opts.store, d);
        if (!(yield* fs.exists(target).pipe(Effect.mapError(io(target))))) {
          const tmp = path.join(path.dirname(target), `.${d}.tmp`);
          yield* fs
            .makeDirectory(path.dirname(target), { recursive: true })
            .pipe(Effect.mapError(io(target)));
          yield* fs.writeFile(tmp, files.get(d) as Uint8Array).pipe(Effect.mapError(io(tmp)));
          yield* fs.rename(tmp, target).pipe(Effect.mapError(io(target)));
          placed += 1;
        }
        yield* readBundle(target);
      }
      states.set(r.runId, placed > 0 ? "accepted" : "skipped");
    }
    report.runs = manifest.runs.map((r) => ({
      runId: r.runId,
      configId: r.configId,
      bundles: r.bundles.length,
      state: states.get(r.runId) ?? "refused",
      reasons: reasonsOf.get(r.runId) ?? [],
    }));

    // Score every stored bundle of the tarball (a rerun completes scoring an earlier import left).
    const scored = manifest.runs.filter((r) => states.get(r.runId) !== "refused");
    if (scored.length === 0) return;
    const sandboxed = (item: string) => {
      const scorer = scorerDigestAt(release, null, item);
      const blob = scorer === undefined ? undefined : release.blobs.get(scorer);
      return (
        blob !== undefined &&
        Option.exists(S.decodeUnknownOption(ScorerBlob)(blob), (x) => x.runner !== undefined)
      );
    };
    const items = new Set(
      scored.flatMap((r) =>
        (checked.get(r.runId) ?? []).flatMap((b) => b.executions.map((e) => e.item)),
      ),
    );
    if ([...items].some(sandboxed))
      yield* (opts.sandbox ?? sandboxCheck).pipe(
        Effect.mapError(
          (e) =>
            `scoring sandbox unavailable (rerun the import once Docker runs): ${JSON.stringify(e)}`,
        ),
      );
    // The draft dataset's eval version: null, graded by release.json's scorers.
    report.scoring = yield* scoreBundles({
      release,
      evalVersion: null,
      digests: scored.flatMap((r) => r.bundles),
      store: opts.store,
      harnessGitSha: opts.harnessGitSha,
    });
  });

/** The report as the owner reads it: the verdict, each run with every reason, failures, doctor. */
export const formatReport = (r: ImportReport): string[] => linesOf(r).map(printable);

const linesOf = (r: ImportReport): string[] => {
  if (r.fileProblems.length > 0)
    return [`refused ${r.file}:`, ...r.fileProblems.map((p) => `  ${p}`)];
  const lines = [`${r.file}: contributor ${r.contributor} key ${r.key} hardware ${r.hardwareId}`];
  for (const run of r.runs) {
    lines.push(
      `${run.state === "skipped" ? "already imported" : run.state} ${run.runId} ${run.configId} (${run.bundles} bundles)`,
    );
    for (const p of run.reasons) lines.push(`  ${p}`);
  }
  if (r.scoring !== null)
    lines.push(`scored: ${r.scoring.appended} record(s) appended, ${r.scoring.present} present`);
  lines.push(`contributor failures: ${r.failures?.length ?? 0}`);
  for (const f of r.failures ?? []) lines.push(`  ${stableStringify(f)}`);
  if (r.doctor === null) lines.push("doctor: not run");
  else {
    lines.push(`doctor: ${r.doctor.pass} pass, ${r.doctor.warn} warn, ${r.doctor.fail} fail`);
    for (const f of r.doctor.failing) lines.push(`  ${f.id}: ${f.detail}`);
  }
  if (r.error !== null) lines.push(`error: ${r.error}`);
  return lines;
};
