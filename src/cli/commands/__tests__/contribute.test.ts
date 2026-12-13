import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { HttpClient, HttpClientError } from "@effect/platform";
import { NodeContext } from "@effect/platform-node";
import { Effect, Either, Layer } from "effect";
import { afterEach, beforeEach, expect, it, onTestFinished, vi } from "vitest";
import { loadSelectedChallenges } from "../../../config/challenges.js";
import { machineKey } from "../../../contribute/machine-key.js";
import { readTarGz, verifyContribution } from "../../../contribute/tarball.js";
import { ModelLoadError } from "../../../errors/server.js";
import { fakeServerHandle, okStub } from "../../../orchestration/__tests__/fixtures.js";
import { execution, hardware, header } from "../../../store/__tests__/fixtures.js";
import {
  appendExecution,
  createOpenBundle,
  hardwareIdOf,
  sealBundle,
} from "../../../store/bundle.js";
import {
  allFitting,
  contributeConfigs,
  contributePack,
  contributeRun,
  contributeRuns,
  localKinds,
  packFailures,
  runOrder,
} from "../contribute.js";
import { fitMemoryBytes, memoryBytesOf } from "../contribute-common.js";

// No weights on disk in tests: every config's weights hash to a fixed digest.
vi.mock("../../../store/weights.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../store/weights.js")>()),
  weightsDigest: () => Effect.succeed("f".repeat(64)),
}));

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(os.tmpdir(), "contribute-"));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

/** console.log lines of `e`, parsed as JSON events. */
const events = async <A, E>(e: Effect.Effect<A, E>) => {
  const lines: string[] = [];
  const spy = vi
    .spyOn(console, "log")
    .mockImplementation((m: unknown) => void lines.push(String(m)));
  await Effect.runPromise(e).finally(() => spy.mockRestore());
  return lines.map((l) => JSON.parse(l));
};

/** No network: every request fails (the weights' Hugging Face lookup reads null). */
const offline = Layer.succeed(
  HttpClient.HttpClient,
  HttpClient.make((request) =>
    Effect.fail(new HttpClientError.RequestError({ request, reason: "Transport" })),
  ),
);

const CONFIG = {
  id: "smoke-config",
  artifact: "org/absent",
  runtime: "mlx",
  temperature: 0,
  systemPrompt: "custom",
  maxTokens: 64,
  systemPromptText: "Answer briefly.",
};
const R1 = "00000000-0000-4000-8000-000000000001";
const R2 = "00000000-0000-4000-8000-000000000002";
const R3 = "00000000-0000-4000-8000-000000000003";
const R4 = "00000000-0000-4000-8000-000000000004";
const writeRecord = async (
  store: string,
  runId: string,
  createdAt = "2026-12-12T00:00:00.000Z",
  extra: Record<string, unknown> = {},
) => {
  await mkdir(join(store, "contributions"), { recursive: true });
  await writeFile(
    join(store, "contributions", `${runId}.json`),
    JSON.stringify({
      runId,
      contributor: "alice",
      configId: "smoke-config",
      release: "draft",
      challenges: "smoke",
      createdAt,
      config: CONFIG,
      ...extra,
    }),
  );
};
const args = (store: string, home: string, platform = "darwin") => ({
  handle: "alice",
  challengesPattern: "smoke",
  store,
  home,
  json: true,
  platform,
  canonical: [CONFIG] as never,
});
const record = (runId: string, createdAt = "2026-12-12T00:00:00.000Z") => ({
  runId,
  contributor: "alice",
  configId: "smoke-config",
  release: "draft",
  challenges: "smoke",
  createdAt,
  config: CONFIG,
});
const deps = {
  llmServer: () => fakeServerHandle(),
  runtimeVersion: () => Effect.succeed("test"),
} as never;

it("run resumes a recorded run; pack signs a verifiable tarball of the complete run and leaves out the rest", async () => {
  const home = join(dir, "home");
  const store = join(dir, "store");
  await Effect.runPromise(machineKey(home).pipe(Effect.provide(NodeContext.layer)));
  await writeRecord(store, R1);
  await writeRecord(store, R2, "2026-12-12T00:00:01.000Z");
  const chat = okStub();
  const ran = await events(
    contributeRun(
      { ...args(store, home), configId: "smoke-config", resume: record(R1) },
      deps,
    ).pipe(Effect.provide(chat.layer), Effect.provide(offline), Effect.provide(NodeContext.layer)),
  );
  expect(ran[0]).toEqual({ event: "resumed", runId: R1, configId: "smoke-config" });
  expect(ran.at(-1)).toEqual({ event: "done", runId: R1, cells: 1, unfinished: 0 });

  const packed = await events(
    contributePack({ store, home, json: true }).pipe(Effect.provide(NodeContext.layer)),
  );
  expect(packed[0]).toMatchObject({ event: "skipped", runId: R2 });
  expect(packed[0].reason).toMatch(/1 of 1 challenges have no complete sealed bundle \(smoke\)/);
  const done = packed[1];
  expect(done).toMatchObject({ event: "packed", runs: 1 });
  expect(done.path).toMatch(/\/store\/contributions\/alice-\d{4}-\d\d-\d\d-[0-9a-f]{8}\.tar\.gz$/);

  const bytes = await readFile(done.path);
  expect(bytes.length).toBe(done.bytes);
  const files = Either.getOrThrow(readTarGz(bytes));
  const { manifest, bundles, failures, doctor } = Either.getOrThrow(verifyContribution(files));
  // The run that never ran is listed for the owner.
  expect(failures).toEqual([
    expect.objectContaining({ configId: "smoke-config", runId: R2, reason: packed[0].reason }),
  ]);
  expect(doctor).toBeNull();
  expect(manifest).toMatchObject({ format: 1, contributor: "alice", release: "draft" });
  expect(manifest.runs).toEqual([
    expect.objectContaining({
      runId: R1,
      configId: "smoke-config",
      bundles: [...bundles.keys()],
    }),
  ]);
  expect([...files.keys()].sort()).toEqual(
    [
      "manifest.json",
      "signature.json",
      "failures.json",
      "doctor.json",
      ...[...bundles.keys()].map((d) => `bundles/${d}.jsonl`),
    ].sort(),
  );

  // No local paths, hostnames or user names anywhere in the archive.
  const text = gunzipSync(bytes).toString("latin1");
  const user = os.userInfo().username;
  for (const s of [os.homedir(), os.hostname(), store, dir, ...(user.length >= 3 ? [user] : [])])
    expect(text).not.toContain(s);
}, 30_000);

it("pack refuses when no run is complete", async () => {
  const home = join(dir, "home");
  const store = join(dir, "store");
  await Effect.runPromise(machineKey(home).pipe(Effect.provide(NodeContext.layer)));
  await writeRecord(store, R1);
  const pack = () =>
    Effect.runPromise(
      Effect.flip(contributePack({ store, home, out: dir, json: true })).pipe(
        Effect.provide(NodeContext.layer),
      ),
    );
  const spy = vi.spyOn(console, "log").mockImplementation(() => undefined);
  expect((await pack()).message).toMatch(/no complete run to pack/);
  spy.mockRestore();
});

it("run refuses an MLX config on Linux and a bad handle", async () => {
  const store = join(dir, "store");
  const fail = <A>(e: Effect.Effect<A, { message: string }, never>) =>
    Effect.runPromise(Effect.flip(e));
  expect(
    (
      await fail(
        contributeRun({ ...args(store, dir, "linux"), configId: "smoke-config" }, deps).pipe(
          Effect.provide(okStub().layer),
          Effect.provide(offline),
          Effect.provide(NodeContext.layer),
        ),
      )
    ).message,
  ).toMatch(/mlx runs only on macOS/);
  expect(
    (
      await fail(
        contributeRuns({ ...args(store, dir), handle: "Not A Handle", configIds: [] }, deps).pipe(
          Effect.provide(okStub().layer),
          Effect.provide(offline),
          Effect.provide(NodeContext.layer),
        ),
      )
    ).message,
  ).toMatch(/handle 'Not A Handle'/);
});

it("configs: canonical configs of the checkout; no MLX or oMLX on Linux", async () => {
  const run = (platform: string) =>
    Effect.runPromise(
      contributeConfigs(() => Effect.succeed("unknown"), platform, 2 ** 40).pipe(
        Effect.provide(NodeContext.layer),
      ),
    );
  const mac = await run("darwin");
  const linux = await run("linux");
  expect(mac.configs.some((c) => c.runtime === "mlx")).toBe(true);
  expect(linux.configs.length).toBeGreaterThan(0);
  expect(linux.configs.every((c) => c.runtime === "llamacpp")).toBe(true);
  const [first] = linux.configs;
  expect(first).toMatchObject({ runtimeInstalled: false });
  expect(first?.installHint).toMatch(/BENCH_LLAMA_SERVER/);
});

const SMOKE = join(import.meta.dirname, "../../../../releases/draft/challenges");

/** Seals a complete bundle of the smoke challenge for `runId`; `output` goes in every execution. */
const sealSmoke = async (
  store: string,
  runId: string,
  o: { startedAt: string; hw?: typeof hardware; sha?: string; output?: string },
) => {
  const { challenges } = await Effect.runPromise(
    loadSelectedChallenges(SMOKE, "smoke").pipe(Effect.provide(NodeContext.layer)),
  );
  const ch = challenges[0]?.resolved;
  if (ch === undefined) throw new Error("no smoke challenge");
  const hw = o.hw ?? hardware;
  const base = header();
  return Effect.runPromise(
    Effect.gen(function* () {
      const p = yield* createOpenBundle(
        store,
        header({
          release: "draft",
          challenge: ch.id,
          run: { ...base.run, id: runId, contributor: "alice", startedAt: o.startedAt },
          env: {
            ...base.env,
            hardware: hw,
            hardwareId: hardwareIdOf(hw),
            harnessGitSha: o.sha ?? "a".repeat(40),
          },
        }),
      );
      for (const item of ch.items)
        yield* appendExecution(
          p,
          execution(item.itemId, 0, {
            item: `${ch.id}/${item.itemId}`,
            ...(o.output === undefined ? {} : { output: o.output }),
          }),
        );
      return yield* sealBundle(store, p, o.startedAt);
    }).pipe(Effect.provide(NodeContext.layer)),
  );
};

const packOf = async (store: string, home: string) => {
  const ev = await events(
    contributePack({ store, home, out: join(dir, "out"), json: true }).pipe(
      Effect.provide(NodeContext.layer),
    ),
  );
  const done = ev.find((e) => e.event === "packed");
  const { manifest } = Either.getOrThrow(
    Either.flatMap(readTarGz(await readFile(done.path)), verifyContribution),
  );
  return { skipped: ev.filter((e) => e.event === "skipped"), manifest };
};

it("pack takes hardware and harness commit from the newest bundle; a run on other hardware is left out", async () => {
  const home = join(dir, "home");
  const store = join(dir, "store");
  await Effect.runPromise(machineKey(home).pipe(Effect.provide(NodeContext.layer)));
  for (const id of [R1, R2, R3]) await writeRecord(store, id);
  await sealSmoke(store, R1, { startedAt: "2026-12-12T01:00:00.000Z", sha: "1".repeat(40) });
  // An OS update and a git pull later: same hardwareId, newer os and sha.
  await sealSmoke(store, R2, {
    startedAt: "2026-12-12T02:00:00.000Z",
    hw: { ...hardware, os: "TestOS 2" },
    sha: "2".repeat(40),
  });
  await sealSmoke(store, R3, {
    startedAt: "2026-12-12T00:30:00.000Z",
    hw: { ...hardware, cpu: "Other CPU" },
  });
  const { skipped, manifest } = await packOf(store, home);
  expect(manifest.runs.map((r) => r.runId).sort()).toEqual([R1, R2]);
  expect(manifest.hardware.os).toBe("TestOS 2");
  expect(manifest.clientGitSha).toBe("2".repeat(40));
  expect(skipped).toEqual([
    expect.objectContaining({ runId: R3, reason: expect.stringMatching(/other hardware/) }),
  ]);
});

it("pack leaves out a run holding a local value, a corrupt bundle's run and an unreadable record", async () => {
  const home = join(dir, "home");
  const store = join(dir, "store");
  await Effect.runPromise(machineKey(home).pipe(Effect.provide(NodeContext.layer)));
  for (const id of [R1, R2, R3]) await writeRecord(store, id);
  await sealSmoke(store, R1, { startedAt: "2026-12-12T01:00:00.000Z" });
  await sealSmoke(store, R2, {
    startedAt: "2026-12-12T01:00:00.000Z",
    output: `saved to ${join(store, "x")}`,
  });
  await sealSmoke(store, R3, { startedAt: "2026-12-12T01:00:00.000Z" });
  // A bundle of R3 that fails the verifying reader, and one of an unrecorded run.
  const corrupt = (runId: string) => `${JSON.stringify({ run: { id: runId } })}\n`;
  for (const text of [corrupt(R3), corrupt("not-recorded")])
    await writeFile(
      join(store, "bundles", `${createHash("sha256").update(text).digest("hex")}.jsonl`),
      text,
    );
  await writeFile(join(store, "contributions", `${R4}.json`), "{");
  const { skipped, manifest } = await packOf(store, home);
  expect(manifest.runs.map((r) => r.runId)).toEqual([R1]);
  expect(skipped).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        runId: R4,
        reason: expect.stringMatching(/^record .*\.json does not read$/),
      }),
      expect.objectContaining({ runId: R2, reason: expect.stringMatching(/store path/) }),
      expect.objectContaining({ runId: R3, reason: expect.stringMatching(/fails its check/) }),
    ]),
  );
  expect(skipped).toHaveLength(3);
});

it("allFitting picks configs that fit, are downloaded and have their runtime", () => {
  const c = (id: string, fits: boolean | null, downloaded = true, runtimeInstalled = true) => ({
    id,
    fits,
    downloaded,
    runtimeInstalled,
  });
  expect(
    allFitting([
      c("ok", true),
      c("big", false),
      c("unknown-size", null),
      c("no-weights", true, false),
      c("no-runtime", true, true, false),
    ]),
  ).toEqual(["ok"]);
});

it("fitMemoryBytes: Metal's working set on a Mac, a container's limit, else RAM or GPU pool", () => {
  const GiB = 2 ** 30;
  const mac = {
    cpu: "Apple M1 Pro",
    cpuCores: 10,
    memoryGb: 16,
    os: "macOS 15",
    gpu: "Apple M1 Pro",
  };
  const m1 =
    "Available devices:\n  BLAS: Accelerate (0 MiB, 0 MiB free)\n  MTL0: Apple M1 Pro (10922 MiB, 10922 MiB free)\n";
  // 16 GB M1 Pro: the 10922 MiB Metal limit, not 16 GiB; a 9 GB Q8_0 model no longer fits.
  const metal = fitMemoryBytes(mac, { total: 16 * GiB, constrained: 0, devices: m1 });
  expect(metal).toBe(10922 * 2 ** 20);
  expect((memoryBytesOf(9 * GiB) ?? 0) <= metal).toBe(false);
  // No device list (no llama-server): the old rule.
  expect(fitMemoryBytes(mac, { total: 16 * GiB, constrained: 0 })).toBe(16 * GiB);
  // A container limited to 8 GiB on a 64 GiB host; Node's "no limit" values change nothing.
  const box = { cpu: "x", cpuCores: 16, memoryGb: 64, os: "Ubuntu 24.04.5 LTS" };
  expect(fitMemoryBytes(box, { total: 64 * GiB, constrained: 8 * GiB })).toBe(8 * GiB);
  expect(fitMemoryBytes(box, { total: 64 * GiB, constrained: 2 ** 64 - 1 })).toBe(64 * GiB);
  // Two 96 GB cards outweigh 94 GB of RAM.
  const gpus = [{ vendor: "nvidia" as const, name: "RTX PRO 6000", memoryGb: 96, count: 2 }];
  expect(fitMemoryBytes({ ...box, memoryGb: 94, gpus }, { total: 94 * GiB, constrained: 0 })).toBe(
    192 * GiB,
  );
});

it("runOrder puts smoke-config first, once", () => {
  expect(runOrder(["a", "b"])).toEqual(["smoke-config", "a", "b"]);
  expect(runOrder(["a", "smoke-config", "a"])).toEqual(["smoke-config", "a"]);
  expect(runOrder([])).toEqual(["smoke-config"]);
});

it("packFailures keeps the latest failure per config unless a later packed run of it exists", () => {
  const f = (configId: string, at: string, runId?: string) => ({
    configId,
    reason: `failed at ${at}`,
    at,
    ...(runId === undefined ? {} : { runId }),
  });
  expect(
    packFailures(
      [f("a", "1"), f("a", "3", "ra"), f("b", "2"), f("c", "5")],
      [
        { configId: "b", createdAt: "4" },
        { configId: "c", createdAt: "4" },
      ],
      [
        { runId: "ra", configId: "a", reason: "incomplete" },
        { runId: "rx", reason: "unreadable" },
      ],
    ),
  ).toEqual([
    f("a", "3", "ra"),
    f("c", "5"),
    { configId: "unknown", runId: "rx", reason: "unreadable" },
  ]);
});

it("run over several configs: smoke first, each failure recorded, the rest still run; pack carries the failures", async () => {
  const home = join(dir, "home");
  const store = join(dir, "store");
  const cfg = (id: string) => ({ ...CONFIG, id }) as never;
  const canonical = [cfg("smoke-config"), cfg("good"), cfg("bad")];
  const failing = {
    llmServer: (m: { name: string }) =>
      m.name === "bad"
        ? Effect.fail(
            new ModelLoadError({
              runtime: "mlx",
              reason: "boom",
              logTail: `loading ${os.homedir()}/model\nout of memory`,
            }),
          )
        : fakeServerHandle(),
    runtimeVersion: () => Effect.succeed("test"),
  } as never;
  const lines: string[] = [];
  const spy = vi
    .spyOn(console, "log")
    .mockImplementation((m: unknown) => void lines.push(String(m)));
  const runAll = () =>
    Effect.runPromise(
      Effect.either(
        contributeRuns(
          { ...args(store, home), canonical, configIds: ["good", "bad", "nowhere"] },
          failing,
        ),
      ).pipe(
        Effect.provide(okStub().layer),
        Effect.provide(offline),
        Effect.provide(NodeContext.layer),
      ),
    );
  const exit = await runAll().finally(() => spy.mockRestore());
  if (Either.isRight(exit)) throw new Error("expected failure");
  expect(exit.left.message).toBe("2 of 4 configs failed");
  const ev = lines.map((l) => JSON.parse(l));
  expect(ev.filter((e) => e.event === "created").map((e) => e.configId)).toEqual([
    "smoke-config",
    "good",
    "bad",
  ]);
  expect(ev.at(-1)).toEqual({ event: "failures", configs: ["bad", "nowhere"] });

  const recorded = JSON.parse(
    await readFile(join(store, "contributions", "failures.json"), "utf8"),
  );
  expect(recorded).toEqual([
    expect.objectContaining({
      configId: "bad",
      runId: expect.any(String),
      reason: "SKIPPED: ModelLoadError: boom",
      stderrTail: "loading <home>/model\nout of memory",
    }),
    expect.objectContaining({
      configId: "nowhere",
      reason: "no canonical config 'nowhere' in configs.yaml",
    }),
  ]);

  const pe = await events(
    contributePack({ store, home, out: join(dir, "out"), json: true }).pipe(
      Effect.provide(NodeContext.layer),
    ),
  );
  const done = pe.find((e) => e.event === "packed");
  expect(done).toMatchObject({ runs: 2, failures: 2, doctor: false });
  const { manifest, failures } = Either.getOrThrow(
    Either.flatMap(readTarGz(await readFile(done.path)), verifyContribution),
  );
  expect(manifest.runs.map((r) => r.configId).sort()).toEqual(["good", "smoke-config"]);
  expect(failures.map((f) => [f.configId, f.reason])).toEqual([
    ["bad", "SKIPPED: ModelLoadError: boom"],
    ["nowhere", "no canonical config 'nowhere' in configs.yaml"],
  ]);

  // Again: the complete runs are not rerun, the failed config's unfinished run resumes.
  const again: string[] = [];
  const spy2 = vi
    .spyOn(console, "log")
    .mockImplementation((m: unknown) => void again.push(String(m)));
  await runAll().finally(() => spy2.mockRestore());
  const ev2 = again.map((l) => JSON.parse(l));
  expect(ev2.filter((e) => e.event === "complete").map((e) => e.configId)).toEqual([
    "smoke-config",
    "good",
  ]);
  expect(ev2.filter((e) => e.event === "resumed").map((e) => e.configId)).toEqual(["bad"]);
  expect(ev2.filter((e) => e.event === "created")).toEqual([]);
}, 30_000);

it("pack writes no local path into failures.json, and refuses a report that still holds one", async () => {
  const fakeHome = join(dir, "fakehome");
  const home = join(fakeHome, ".bench");
  const store = join(fakeHome, "store");
  vi.stubEnv("HOME", fakeHome);
  onTestFinished(() => {
    vi.unstubAllEnvs();
  });
  await Effect.runPromise(machineKey(home).pipe(Effect.provide(NodeContext.layer)));
  for (const id of [R1, R3, R4]) await writeRecord(store, id);
  await sealSmoke(store, R1, { startedAt: "2026-12-12T01:00:00.000Z" });
  // R3: a bundle that fails the verifying reader; R4: an unreadable record.
  const text = `${JSON.stringify({ run: { id: R3 } })}\n`;
  await writeFile(
    join(store, "bundles", `${createHash("sha256").update(text).digest("hex")}.jsonl`),
    text,
  );
  await writeFile(join(store, "contributions", `${R4}.json`), "{");
  const pe = await events(
    contributePack({ store, home, out: join(dir, "out"), json: true }).pipe(
      Effect.provide(NodeContext.layer),
    ),
  );
  const done = pe.find((e) => e.event === "packed");
  const files = Either.getOrThrow(readTarGz(await readFile(done.path)));
  const { failures } = Either.getOrThrow(verifyContribution(files));
  expect(failures.map((f) => f.runId).sort()).toEqual([R3, R4]);
  const reports = Buffer.concat([
    files.get("failures.json") ?? Buffer.alloc(0),
    files.get("doctor.json") ?? Buffer.alloc(0),
  ]).toString("utf8");
  for (const s of [fakeHome, store, dir]) expect(reports).not.toContain(s);

  // A doctor report that still names the store: pack refuses rather than ship it.
  await writeFile(join(home, "doctor.json"), JSON.stringify({ note: `store at ${store}` }));
  const refused = await Effect.runPromise(
    Effect.flip(
      contributePack({ store, home, out: join(dir, "out"), json: true }).pipe(
        Effect.provide(NodeContext.layer),
      ),
    ),
  );
  expect(refused.message).toMatch(/doctor.json still holds a local path or name/);
});

it("pack matches a short user name only in a path and the hostname only as a word; every run left out is in failures.json", async () => {
  const home = join(dir, "home");
  const store = join(dir, "store");
  await Effect.runPromise(machineKey(home).pipe(Effect.provide(NodeContext.layer)));
  vi.spyOn(os, "userInfo").mockReturnValue({ ...os.userInfo(), username: "dev" });
  vi.spyOn(os, "hostname").mockReturnValue("buildhost.lan");
  onTestFinished(() => {
    vi.restoreAllMocks();
  });
  for (const id of [R1, R2, R3, R4]) await writeRecord(store, id);
  const at = "2026-12-12T01:00:00.000Z";
  // "dev" inside words, a bare "dev" and "buildhost" inside a longer word are ordinary output.
  await sealSmoke(store, R1, {
    startedAt: at,
    output: "3 devices on /dev/sda; a dev build; buildhosts are fine",
  });
  await sealSmoke(store, R2, { startedAt: at, output: "saved to /home/dev/x" });
  await sealSmoke(store, R3, { startedAt: at, output: "see C:\\Users\\dev\\notes" });
  await sealSmoke(store, R4, { startedAt: at, output: "built on BuildHost today" });
  const { skipped, manifest } = await packOf(store, home);
  expect(manifest.runs.map((r) => r.runId)).toEqual([R1]);
  expect(skipped.map((e) => [e.runId, e.reason])).toEqual([
    [R2, "its bundles hold this machine's user name"],
    [R3, "its bundles hold this machine's user name"],
    [R4, "its bundles hold this machine's hostname"],
  ]);
});

it("every run pack leaves out is listed in failures.json with its reason", async () => {
  const home = join(dir, "home");
  const store = join(dir, "store");
  await Effect.runPromise(machineKey(home).pipe(Effect.provide(NodeContext.layer)));
  for (const id of [R1, R2, R3, R4]) await writeRecord(store, id);
  await sealSmoke(store, R1, { startedAt: "2026-12-12T02:00:00.000Z" });
  // R2: never ran; R3: other hardware; R4: unreadable record.
  await sealSmoke(store, R3, {
    startedAt: "2026-12-12T01:00:00.000Z",
    hw: { ...hardware, cpu: "Other CPU" },
  });
  await writeFile(join(store, "contributions", `${R4}.json`), "{");
  const ev = await events(
    contributePack({ store, home, out: join(dir, "out"), json: true }).pipe(
      Effect.provide(NodeContext.layer),
    ),
  );
  const done = ev.find((e) => e.event === "packed");
  const { failures } = Either.getOrThrow(
    Either.flatMap(readTarGz(await readFile(done.path)), verifyContribution),
  );
  const skipped = ev.filter((e) => e.event === "skipped");
  expect(skipped.map((e) => e.runId).sort()).toEqual([R2, R3, R4]);
  for (const s of skipped)
    expect(failures).toContainEqual(expect.objectContaining({ runId: s.runId, reason: s.reason }));
});

it("localKinds: a user name only in a home path (any length), the hostname as a word", () => {
  const ident = { home: "/home/al", hostname: "devbox.lan", username: "al" };
  const kinds = (t: string) => localKinds(t, ident, []);
  expect(kinds("total: 3 devices, all fine on devboxes")).toEqual([]);
  expect(kinds('{"out":"/home/al"}')).toEqual(["home directory", "user name"]);
  expect(kinds("/Users/al/x")).toEqual(["user name"]);
  expect(kinds('{"p":"C:\\\\Users\\\\al\\\\x"}')).toEqual(["user name"]);
  expect(kinds("C:\\Users\\AL")).toEqual(["user name"]);
  expect(kinds("ssh devbox now")).toEqual(["hostname"]);
  expect(kinds("DEVBOX.lan")).toEqual(["hostname"]);
  expect(kinds("/data/store/x")).toEqual([]);
  expect(localKinds("/data/store/x", ident, [["store path", "/data/store"]])).toEqual([
    "store path",
  ]);
});
