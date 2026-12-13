import { generateKeyPairSync } from "node:crypto";
import * as fsp from "node:fs/promises";
import * as path from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { NodeContext } from "@effect/platform-node";
import { Effect } from "effect";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ResolvedConfiguration } from "../config/configurations.js";
import { stableStringify } from "../config/hashing.js";
import { MESSAGES_DIGEST, makeDraftRelease } from "../release/__tests__/fixtures.js";
import { loadRelease, type Release } from "../release/release.js";
import { execution, hardware, header } from "../store/__tests__/fixtures.js";
import {
  appendExecution,
  bundlePath,
  createOpenBundle,
  hardwareIdOf,
  sealBundle,
} from "../store/bundle.js";
import { sha256Hex } from "../store/digest.js";
import { readScores } from "../store/scores.js";
import { formatReport, type ImportReport, importTarball } from "./import.js";
import { machineKey, sign } from "./machine-key.js";
import { jsonEntry, writeTarGz } from "./tarball.js";

const run = <A, E>(eff: Effect.Effect<A, E, NodeContext.NodeContext>) =>
  Effect.runPromise(eff.pipe(Effect.provide(NodeContext.layer)));

const CFG: ResolvedConfiguration = {
  id: "cfg",
  artifact: "org/model",
  runtime: "mlx",
  temperature: 0,
  maxTokens: 128,
  systemPrompt: "concise",
  systemPromptText: "Be concise.",
};
const RUN_A = "11111111-1111-4111-8111-111111111111";
const RUN_B = "22222222-2222-4222-8222-222222222222";
const ITEMS = ["a", "b", "chain#1", "chain#2"];

let root: string;
let release: Release;
let store: string;
let src: string;
beforeEach(async () => {
  const made = await makeDraftRelease();
  root = made.root;
  release = await run(loadRelease(path.join(made.releases, "draft")));
  store = path.join(root, "owner-store");
  src = path.join(root, "contributor-store");
});
afterEach(() => fsp.rm(root, { recursive: true, force: true }));

/** A sealed contributor bundle of `math` under `runId`; `stale` items answer another prompt. */
const bundle = (
  runId: string,
  o: { items?: string[]; stale?: string[]; config?: Partial<typeof CFG>; sha?: string } = {},
) =>
  run(
    Effect.gen(function* () {
      const h = header({
        run: {
          id: runId,
          contributor: "alice",
          startedAt: "2026-01-01T00:00:00.000Z",
          finishedAt: null,
        },
        ...(o.sha === undefined ? {} : { env: { ...header().env, harnessGitSha: o.sha } }),
      });
      const open = yield* createOpenBundle(src, h);
      for (const item of o.items ?? ITEMS)
        yield* appendExecution(
          open,
          execution(item, 0, {
            messagesDigest: o.stale?.includes(item)
              ? "0".repeat(64)
              : (MESSAGES_DIGEST[`math/${item}`] as string),
            output: `${runId}-${item}`,
          }),
        );
      return yield* sealBundle(src, open, "2026-01-01T00:01:00.000Z");
    }),
  ).then(async (digest) => ({ digest, bytes: await fsp.readFile(bundlePath(src, digest)) }));

const FAILURES = [{ configId: "big", reason: "llama-server exited\u001b[31m", stderrTail: "oom" }];
const DOCTOR = {
  checks: [
    { id: "node", status: "pass", detail: "v24" },
    { id: "disk", status: "fail", detail: "2 GB free" },
  ],
};

/** A signed contribution tarball at `<root>/c.tar.gz`; `tamper` edits entries after signing. */
const tarball = async (
  runs: ReadonlyArray<{
    runId: string;
    bundles: ReadonlyArray<{ digest: string; bytes: Uint8Array }>;
  }>,
  tamper: (entries: { name: string; bytes: Uint8Array }[]) => void = () => {},
) => {
  const key = await run(machineKey(path.join(root, "home")));
  const failures = jsonEntry(FAILURES);
  const doctor = jsonEntry(DOCTOR);
  const h = header();
  const manifest = {
    format: 1,
    contributor: "alice",
    clientGitSha: "0".repeat(40),
    release: "draft",
    publicKey: key.publicKey,
    hardware,
    hardwareId: hardwareIdOf(hardware),
    runs: runs.map((r) => ({
      runId: r.runId,
      configId: "cfg",
      configDigest: h.configDigest,
      bundles: r.bundles.map((b) => b.digest).sort(),
    })),
    packedAt: "2026-01-02T00:00:00.000Z",
    failuresSha256: sha256Hex(failures),
    doctorSha256: sha256Hex(doctor),
  };
  const text = stableStringify(manifest);
  const entries = [
    { name: "manifest.json", bytes: Buffer.from(`${text}\n`) as Uint8Array },
    { name: "signature.json", bytes: jsonEntry({ signature: sign(key.privateKey, text) }) },
    { name: "failures.json", bytes: failures },
    { name: "doctor.json", bytes: doctor },
    ...runs.flatMap((r) =>
      r.bundles.map((b) => ({ name: `bundles/${b.digest}.jsonl`, bytes: b.bytes })),
    ),
  ];
  tamper(entries);
  const file = path.join(root, "c.tar.gz");
  await fsp.writeFile(file, writeTarGz(entries));
  return file;
};

const importIt = (file: string, configs: ReadonlyArray<ResolvedConfiguration> = [CFG]) =>
  run(
    importTarball(file, {
      store,
      release,
      configs,
      harnessGitSha: "1".repeat(40),
      sandbox: Effect.die("no code items here"),
    }),
  );

const refusedReasons = (r: ImportReport, runId: string) =>
  r.runs.find((x) => x.runId === runId)?.reasons.join("\n") ?? "";

describe("importTarball", () => {
  it("accepts a good run, places and scores its bundle, and skips it when imported again", async () => {
    const b = await bundle(RUN_A);
    const file = await tarball([{ runId: RUN_A, bundles: [b] }]);
    const r = await importIt(file);
    expect(r.fileProblems).toEqual([]);
    expect(r.error).toBeNull();
    expect(r.runs).toEqual([
      { runId: RUN_A, configId: "cfg", bundles: 1, state: "accepted", reasons: [] },
    ]);
    expect(r.scoring).toEqual({ appended: 4, present: 0 });
    expect(Buffer.from(await fsp.readFile(bundlePath(store, b.digest))).equals(b.bytes)).toBe(true);
    expect(await run(readScores(store, b.digest))).toHaveLength(4);
    expect(JSON.parse(await fsp.readFile(`${file}.import.json`, "utf8"))).toEqual(
      JSON.parse(JSON.stringify(r)),
    );
    const again = await importIt(file);
    expect(again.runs[0]?.state).toBe("skipped");
    expect(again.scoring).toEqual({ appended: 0, present: 4 });
  });

  it("imports a tarball with no run: nothing placed, the failures and doctor reported", async () => {
    const r = await importIt(await tarball([]));
    expect(r.fileProblems).toEqual([]);
    expect(r.error).toBeNull();
    expect(r.runs).toEqual([]);
    expect(r.scoring).toBeNull();
    expect(r.failures).toEqual(FAILURES);
    expect(formatReport(r)).toEqual(
      expect.arrayContaining(["contributor failures: 1", "doctor: 1 pass, 0 warn, 1 fail"]),
    );
  });

  it("surfaces failures.json and the doctor summary, escaping control characters", async () => {
    const r = await importIt(await tarball([{ runId: RUN_A, bundles: [await bundle(RUN_A)] }]));
    expect(r.failures).toEqual(FAILURES);
    expect(r.doctor).toEqual({
      pass: 1,
      warn: 0,
      fail: 1,
      failing: [{ id: "disk", detail: "2 GB free" }],
    });
    const text = formatReport(r).join("\n");
    expect(text).toContain("llama-server exited\\u001b[31m");
    expect(text).not.toContain("\u001b");
    expect(text).toContain("doctor: 1 pass, 0 warn, 1 fail\n  disk: 2 GB free");
  });

  it("refuses a tampered file with every reason, placing nothing", async () => {
    const b = await bundle(RUN_A);
    const other = generateKeyPairSync("ec", { namedCurve: "prime256v1" }).privateKey;
    const file = await tarball([{ runId: RUN_A, bundles: [b] }], (entries) => {
      for (const e of entries) {
        if (e.name === "signature.json") e.bytes = jsonEntry({ signature: sign(other, "x") });
        if (e.name.startsWith("bundles/"))
          e.bytes = Buffer.from(
            Buffer.from(e.bytes).toString("utf8").replace("Be concise", "Be terse"),
          );
      }
    });
    const r = await importIt(file);
    expect(r.fileProblems).toEqual([
      "signature.json does not verify over the manifest by its publicKey",
      `bundle ${b.digest} does not hash to its name`,
    ]);
    expect(r.runs).toEqual([]);
    expect(await fsp.readdir(store).catch(() => [])).toEqual([]);
    expect(formatReport(r)[0]).toBe(`refused ${file}:`);
  });

  it.each([
    [
      "a `..` entry",
      (h: Buffer) => h.fill(0, 0, 100).write("../x", 0, "latin1"),
      /"\.\.\/x": name not allowed/,
    ],
    [
      "a symlink",
      (h: Buffer) => h.write("2", 156, "latin1"),
      /not a regular file \(typeflag "2"\)/,
    ],
  ])("refuses %s in the tar", async (_, patch, reason) => {
    const file = path.join(root, "evil.tar.gz");
    const tar = gunzipSync(writeTarGz([{ name: "manifest.json", bytes: Buffer.from("{}") }]));
    const h = tar.subarray(0, 512);
    patch(h);
    h.fill(0x20, 148, 156);
    h.write(
      `${h
        .reduce((a, x) => a + x, 0)
        .toString(8)
        .padStart(6, "0")}\0 `,
      148,
      "latin1",
    );
    await fsp.writeFile(file, gzipSync(tar));
    const r = await importIt(file);
    expect(r.fileProblems).toHaveLength(1);
    expect(r.fileProblems[0]).toMatch(reason);
  });

  it("refuses a run whose config differs from the owner's canonical one", async () => {
    const file = await tarball([
      { runId: RUN_A, bundles: [await bundle(RUN_A)] },
      { runId: RUN_B, bundles: [await bundle(RUN_B)] },
    ]);
    // The owner's configs.yaml has cfg at another temperature: neither run's config is canonical.
    const r = await importIt(file, [{ ...CFG, temperature: 0.7 }]);
    expect(r.runs.map((x) => x.state)).toEqual(["refused", "refused"]);
    expect(refusedReasons(r, RUN_A)).toMatch(/config differs from canonical cfg \(temperature\)/);
    expect(r.scoring).toBeNull();
    const ok = await importIt(file);
    expect(ok.runs.map((x) => x.state)).toEqual(["accepted", "accepted"]);
  });

  it("refuses a run whose harness commit is unknown", async () => {
    const file = await tarball([
      { runId: RUN_A, bundles: [await bundle(RUN_A, { sha: "unknown" })] },
      { runId: RUN_B, bundles: [await bundle(RUN_B)] },
    ]);
    const r = await importIt(file);
    expect(r.runs.map((x) => x.state)).toEqual(["refused", "accepted"]);
    expect(refusedReasons(r, RUN_A)).toContain("harness commit unknown");
  });

  it("reports a stale prompt per item and an incomplete bundle, refusing those runs only", async () => {
    const good = await bundle("33333333-3333-4333-8333-333333333333");
    const file = await tarball([
      { runId: RUN_A, bundles: [await bundle(RUN_A, { stale: ["a", "chain#2"] })] },
      { runId: RUN_B, bundles: [await bundle(RUN_B, { items: ["a", "chain#1", "chain#2"] })] },
      { runId: "33333333-3333-4333-8333-333333333333", bundles: [good] },
    ]);
    const r = await importIt(file);
    expect(r.error).toBeNull();
    expect(r.runs.map((x) => x.state)).toEqual(["refused", "refused", "accepted"]);
    expect(r.scoring).toEqual({ appended: 4, present: 0 });
    expect(await fsp.readdir(path.join(store, "bundles"))).toEqual([`${good.digest}.jsonl`]);
    const a = refusedReasons(r, RUN_A);
    expect(a).toMatch(/math\/a: stale prompt/);
    expect(a).toMatch(/math\/chain#2: stale prompt/);
    expect(a).not.toMatch(/math\/b: stale/);
    expect(refusedReasons(r, RUN_B)).toMatch(/incomplete: no full samples of math\/b$/m);
  });
});
