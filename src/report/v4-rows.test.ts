import * as fsp from "node:fs/promises";
import * as path from "node:path";
import { NodeContext } from "@effect/platform-node";
import { Effect, Exit } from "effect";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { scoreDataset } from "../cli/commands/score.js";
import { stableStringify } from "../config/hashing.js";
import { writeManifest } from "../dataset/manifest.js";
import { LlmTimeoutError } from "../errors/index.js";
import type { Cell } from "../legacy/rows.js";
import { stringifyLlmError } from "../orchestration/run-prompt.js";
import {
  MATH_CHALLENGE,
  MESSAGES_DIGEST,
  makeDraftRelease,
} from "../release/__tests__/fixtures.js";
import { commitRelease, syncRelease } from "../release/release.js";
import { execution, header } from "../store/__tests__/fixtures.js";
import type { BundleHeader, Execution } from "../store/bundle.js";
import { appendExecution, createOpenBundle, hardwareIdOf, sealBundle } from "../store/bundle.js";
import { digestOf } from "../store/digest.js";
import { appendScores, readScores } from "../store/scores.js";
import { buildSnapshot, type ReportOptions, runReport } from "./index.js";

const run = <A, E>(eff: Effect.Effect<A, E, NodeContext.NodeContext>) =>
  Effect.runPromise(eff.pipe(Effect.provide(NodeContext.layer)));
const exit = <A, E>(eff: Effect.Effect<A, E, NodeContext.NodeContext>) =>
  Effect.runPromiseExit(eff.pipe(Effect.provide(NodeContext.layer)));

let root: string;
let opts: ReportOptions;
beforeEach(async () => {
  const made = await makeDraftRelease();
  root = made.root;
  await fsp.mkdir(path.join(root, "datasets"));
  opts = {
    datasetsDir: path.join(root, "datasets"),
    store: path.join(root, "store"),
    releasesDir: made.releases,
    legacyRoot: root,
    output: path.join(root, "out"),
    configsPath: path.join(root, "configs.yaml"),
    harnessGitSha: "f".repeat(40),
  };
});
afterEach(() => fsp.rm(root, { recursive: true, force: true }));

const exec = (item: string, output: string, executedAt = "2026-01-01T00:00:01.000Z") =>
  execution(item, 0, {
    item: `math/${item}`,
    messagesDigest: MESSAGES_DIGEST[`math/${item}`] as string,
    output,
    rawOutput: output,
    executedAt,
  });

const seal = (
  runId: string,
  execs: ReadonlyArray<Execution>,
  contributor = "local",
  startedAt = header().run.startedAt,
  env: Partial<BundleHeader["env"]> = {},
) =>
  run(
    Effect.gen(function* () {
      const open = yield* createOpenBundle(
        opts.store,
        header({
          run: { ...header().run, id: runId, contributor, startedAt },
          env: { ...header().env, ...env },
        }),
      );
      for (const e of execs) yield* appendExecution(open, e);
      return yield* sealBundle(opts.store, open, "2026-01-01T00:01:00.000Z");
    }),
  );

const manifest = (bundles: string[]) =>
  run(
    writeManifest(path.join(opts.datasetsDir, "d.yaml"), {
      name: "d",
      title: "Draft",
      release: "draft",
      evalVersion: null,
      ranked: false,
      bundles,
    }),
  );

const score = () =>
  run(
    scoreDataset({
      name: "d",
      datasetsDir: opts.datasetsDir,
      store: opts.store,
      releasesDir: opts.releasesDir,
      harnessGitSha: "x",
    }),
  );

const snapshot = async () =>
  (await run(buildSnapshot(path.join(opts.datasetsDir, "d.yaml"), opts))).snapshot;

const ALL = ["a", "b", "chain#1", "chain#2"];

describe("v4 rows", () => {
  it("one row per config, cells over the release's challenge set", async () => {
    const mine = await seal("r1", [
      exec("a", "4"),
      exec("b", "9"),
      exec("chain#1", "2"),
      exec("chain#2", "4"),
    ]);
    const theirs = await seal("r2", [exec("a", "4"), exec("b", "0")], "bob");
    await manifest([mine, theirs]);
    await score();
    const snap = await snapshot();
    expect(snap.dataset).toMatchObject({
      label: "d",
      release: "draft",
      version: null,
      legacy: false,
      ranked: false,
    });
    expect(snap.inputs.runners).toEqual([]);
    // Bob's bundle is incomplete, so it adds nothing to the row.
    expect(snap.rows.map((r) => [r.rowId, r.passed, r.items, r.cells["math"]?.status])).toEqual([
      [header().configDigest, 4, 4, "scored"],
    ]);
    const row = snap.rows[0];
    expect(row?.cells["math"]?.sourceAttempts).toEqual([mine]);
    expect(row?.provenance.submitters).toEqual(["local"]);
    expect(row?.configHash).toBe(header().configDigest);
    expect(Object.keys(snap.hardware)).toEqual([header().env.hardwareId]);
  });

  it("copies of one run count once: the most recent, a tie going to the lower digest", async () => {
    const all = (outputs: Record<string, string>) =>
      ALL.map((i) => exec(i, outputs[i] ?? "wrong", "2026-01-01T00:00:01.000Z"));
    const day = (d: number) => `2026-01-0${d}T00:00:00.000Z`;
    // Every bundle shares an execution with the next, so all are copies of one run.
    const one = await seal("r1", all({ a: "4", b: "9" }), "local", day(1));
    const two = await seal("r2", all({ b: "9" }), "local", day(2));
    const three = await seal("r3", [exec("a", "4")], "local", day(3));
    await manifest([one, two, three]);
    await score();
    let cell = (await snapshot()).rows[0]?.cells["math"];
    // Run 2's results only: no pooling of run 1's pass on a, run 3 is incomplete.
    expect(cell).toMatchObject({ status: "scored", passed: 1, scoreSum: 1, sourceAttempts: [two] });

    // Another contributor's copy is still a copy.
    const sent = await seal("r6", all({ b: "9" }), "bob", day(3));
    await manifest([one, two, sent]);
    await score();
    expect((await snapshot()).rows[0]?.cells["math"]?.runs?.map((r) => r.bundle)).toEqual([sent]);

    // Two copies started together: the lower bundle digest counts.
    const tieA = await seal("r4", all({ a: "4" }), "local", day(4));
    const tieB = await seal("r5", all({ a: "4", b: "9" }), "local", day(4));
    await manifest([one, two, three, tieA, tieB]);
    await score();
    cell = (await snapshot()).rows[0]?.cells["math"];
    const lower = tieA < tieB ? tieA : tieB;
    expect(cell).toMatchObject({ passed: lower === tieA ? 1 : 2, sourceAttempts: [lower] });
  });

  describe("repeat runs", () => {
    const day = (d: number) => `2026-01-0${d}T00:00:00.000Z`;
    /** A complete run on day `d`, its executions its own. */
    const runOn = (
      d: number,
      outputs: Record<string, string>,
      over: {
        env?: Partial<BundleHeader["env"]>;
        exec?: Record<string, Partial<Execution>>;
        contributor?: string;
      } = {},
    ) =>
      seal(
        `run-${d}`,
        ALL.map((i) => ({ ...exec(i, outputs[i] ?? "wrong", day(d)), ...over.exec?.[i] })),
        over.contributor ?? "local",
        day(d),
        over.env,
      );
    const cellOf = async (bundles: string[]) => {
      await manifest(bundles);
      await score();
      return (await snapshot()).rows[0]?.cells["math"];
    };

    it("averages two complete runs and lists both, newest first", async () => {
      const one = await runOn(1, { a: "4" });
      const two = await runOn(2, { a: "4", b: "9" });
      const cell = await cellOf([one, two]);
      expect(cell).toMatchObject({
        status: "scored",
        items: 4,
        passed: 1.5,
        scopes: { core: [4, 1.5] },
        failureKinds: { no_answer: 2.5 },
        sourceAttempts: [one, two].sort(),
        variation: { core: { variance: 0.5, changed: 1 } },
      });
      const common = {
        contributor: "local",
        hardwareId: header().env.hardwareId,
        runtimeVersion: "test",
        gitSha: "0".repeat(40),
        harnessErrors: 0,
        cost: { tokens: 8, wallSec: 2, peakMemoryGb: 1, genTps: 20 },
      };
      expect(cell?.runs).toEqual([
        {
          ...common,
          bundle: two,
          startedAt: day(2),
          passed: 2,
          scopes: { core: [4, 2] },
        },
        {
          ...common,
          bundle: one,
          startedAt: day(1),
          passed: 1,
          scopes: { core: [4, 1] },
        },
      ]);
      // Every run keeps its detail file.
      const summary = await run(runReport(opts));
      expect([summary.detailsWritten, summary.detailsPruned]).toEqual([2, 0]);
    });

    it("weighs a 1-sample run and a 3-sample run the same", async () => {
      const one = await runOn(1, { a: "4" });
      // Item a passes in all 3 samples, item b in the first only.
      const three = await seal(
        "run-2",
        [0, 1, 2].flatMap((sample) =>
          ALL.map((i) => ({
            ...exec(i, i === "a" ? "4" : i === "b" && sample === 0 ? "9" : "wrong", day(2)),
            sample,
          })),
        ),
        "local",
        day(2),
      );
      const cell = await cellOf([one, three]);
      expect(cell?.runs?.map((r) => r.passed)).toEqual([expect.closeTo(4 / 3, 6), 1]);
      // Pooling the 4 samples of b would give 1 + 1/4.
      expect(cell?.passed).toBeCloseTo((4 / 3 + 1) / 2, 6);
      expect(cell?.samples).toEqual([1, 3]);
    });

    it("counts runs on older runtime versions beside a newer one", async () => {
      const older = await runOn(1, { a: "4", b: "9" }, { env: { runtimeVersion: "old" } });
      const newer = await runOn(3, { a: "4" });
      const between = await runOn(2, { b: "9", a: "4" }, { env: { runtimeVersion: "old" } });
      const cell = await cellOf([older, newer, between]);
      expect(cell).toMatchObject({
        sourceAttempts: [older, newer, between].sort(),
        runtimeVersions: ["old", "test"],
      });
      expect(cell?.passed).toBeCloseTo(5 / 3, 12);
      expect(cell?.runs?.map((r) => [r.bundle, r.passed, r.runtimeVersion])).toEqual([
        [newer, 1, "test"],
        [between, 2, "old"],
        [older, 2, "old"],
      ]);
    });

    const server = { ...header().env.hardware, cpu: "Server CPU", memoryGb: 512 };
    const SERVER = { hardware: server, hardwareId: hardwareIdOf(server), runtimeVersion: "b2" };
    /** Every execution longer, slower and larger than the fixture's. */
    const slow = Object.fromEntries(
      ALL.map((i) => [
        i,
        {
          measured: {
            ...exec(i, "4").measured,
            generationTokens: 10,
            generationTps: 1,
            peakMemoryGb: 9,
            wallTimeSec: 5,
          },
        },
      ]),
    );

    it("merges two contributors on two machines into one row, its cost from one machine", async () => {
      const laptop = header().env;
      const mine = [await runOn(1, { a: "4" }), await runOn(2, { a: "4" })];
      const theirs = await runOn(
        3,
        { a: "4", b: "9", "chain#1": "2", "chain#2": "4" },
        { env: SERVER, contributor: "bob", exec: slow },
      );
      await manifest([...mine, theirs]);
      await score();
      const snap = await snapshot();
      expect(snap.rows).toHaveLength(1);
      const row = snap.rows[0];
      expect(row?.passed).toBe(2);
      expect(row?.passRate).toBe(0.5);
      expect([...(row?.provenance.submitters ?? [])].sort()).toEqual(["bob", "local"]);
      expect(snap.hardware).toEqual({
        [laptop.hardwareId]: laptop.hardware,
        [SERVER.hardwareId]: server,
      });
      // Both machines ran the one suite; the laptop has the most runs.
      expect(row?.hardwareId).toBe(laptop.hardwareId);
      const cell = row?.cells["math"];
      // Tokens over all three runs (8, 8 and 40); the rest over the laptop's two.
      expect(cell?.cost).toEqual({ tokens: 56 / 3, wallSec: 2, peakMemoryGb: 1, genTps: 20 });
      expect(cell?.runs?.map((r) => [r.contributor, r.hardwareId, r.cost?.wallSec])).toEqual([
        ["bob", SERVER.hardwareId, 20],
        ["local", laptop.hardwareId, 2],
        ["local", laptop.hardwareId, 2],
      ]);
    });

    it("keeps the tokens of a suite that only another machine ran, the rest unmeasured", async () => {
      const draft = path.join(opts.releasesDir, "draft");
      await fsp.writeFile(
        path.join(draft, "challenges", "extra.yaml"),
        MATH_CHALLENGE.replace("id: math", "id: extra"),
      );
      await run(syncRelease(draft));
      const on = (
        challenge: string,
        d: number,
        contributor: string,
        env: Partial<BundleHeader["env"]>,
      ) =>
        run(
          Effect.gen(function* () {
            const h = header({
              challenge,
              run: { ...header().run, id: challenge, contributor, startedAt: day(d) },
              env: { ...header().env, ...env },
            });
            const open = yield* createOpenBundle(opts.store, h);
            for (const i of ALL)
              yield* appendExecution(open, { ...exec(i, "4"), item: `${challenge}/${i}` });
            return yield* sealBundle(opts.store, open, "2026-01-01T00:01:00.000Z");
          }),
        );
      await manifest([await on("math", 2, "local", {}), await on("extra", 1, "bob", SERVER)]);
      await score();
      const row = (await snapshot()).rows[0];
      expect(row?.cells["extra"]).toMatchObject({
        status: "scored",
        cost: { tokens: 8, wallSec: null, peakMemoryGb: 0, genTps: 0 },
      });
      const measured = { tokens: 8, wallSec: 2, peakMemoryGb: 1, genTps: 20 };
      expect(row?.cells["extra"]?.runs?.[0]?.cost).toEqual(measured);
      expect(row?.cells["math"]?.cost).toEqual(measured);
      expect(row?.completeness.state).toBe("complete");
    });

    it("counts an errored execution as failed, and as a harness error unless it is a limit", async () => {
      const failed = (error: string) => ({ output: "", rawOutput: "", error });
      const timeout = stringifyLlmError(
        new LlmTimeoutError({ model: "org/model", promptName: "b", timeoutSec: 1200 }),
      );
      const good = await runOn(1, { a: "4", b: "9", "chain#1": "2", "chain#2": "4" });
      const bad = await runOn(
        2,
        {},
        {
          exec: {
            a: failed("HTTP 500"),
            b: failed(timeout),
            "chain#1": failed("thinking_truncated"),
            "chain#2": failed("context_exceeded"),
          },
        },
      );
      const cell = await cellOf([good, bad]);
      expect(cell?.passed).toBe(2);
      expect(cell?.runs?.map((r) => [r.passed, r.harnessErrors])).toEqual([
        [0, 1],
        [4, 0],
      ]);
    });

    it("changes nothing but `runs` in a cell with one complete run", async () => {
      const one = await runOn(1, { a: "4", b: "9" });
      const { runs, ...cell } = (await cellOf([one])) as Cell;
      const families = { "math/a": [1, 1], "math/b": [1, 1], "math/chain": [2, 0] };
      expect(cell).toEqual({
        status: "scored",
        weight: 1,
        items: 4,
        passed: 2,
        nearMissCredit: 0,
        scoreSum: 2,
        families,
        scopes: { core: [4, 2] },
        scopeFamilies: { core: families },
        failureKinds: { no_answer: 2 },
        cost: { tokens: 8, wallSec: 2, peakMemoryGb: 1, genTps: 20 },
        samples: [1, 1],
        executedFrom: day(1),
        executedTo: day(1),
        runtimeVersions: ["test"],
        gitShas: ["0".repeat(40)],
        sourceAttempts: [one],
        restamped: false,
      });
      expect(runs?.length).toBe(1);
    });
  });

  it("a bundle missing a sample below its highest is incomplete: samples run 0..k-1", async () => {
    const day = (d: number) => `2026-01-0${d}T00:00:00.000Z`;
    const one = await seal(
      "r1",
      ALL.map((i) => exec(i, "4")),
      "local",
      day(1),
    );
    // A later bundle holding samples 1 and 2 of every item, but no sample 0.
    const gappy = await seal(
      "r2",
      ALL.flatMap((i) => [1, 2].map((s) => ({ ...exec(i, "wrong"), sample: s }))),
      "local",
      day(2),
    );
    await manifest([one, gappy]);
    await score();
    expect((await snapshot()).rows[0]?.cells["math"]).toMatchObject({
      status: "scored",
      sourceAttempts: [one],
    });
  });

  it("a cell with no complete bundle is not run", async () => {
    const part = await seal("r1", [exec("a", "4")]);
    await manifest([part]);
    await score();
    const cell = (await snapshot()).rows[0]?.cells["math"];
    expect(cell).toMatchObject({ status: "not_run", passed: 0 });
    expect(cell).not.toHaveProperty("runs");
  });

  it("each config version of one configId is its own row", async () => {
    const config = (maxTokens: number) => ({ ...header().config, maxTokens });
    const bundle = (runId: string, maxTokens: number) =>
      run(
        Effect.gen(function* () {
          const h = header({ run: { ...header().run, id: runId } });
          const open = yield* createOpenBundle(opts.store, {
            ...h,
            config: config(maxTokens),
            configDigest: digestOf(config(maxTokens)),
          });
          yield* appendExecution(open, exec("a", "4"));
          return yield* sealBundle(opts.store, open, "2026-01-01T00:01:00.000Z");
        }),
      );
    await manifest([await bundle("r1", 128), await bundle("r2", 256)]);
    await score();
    const rows = (await snapshot()).rows;
    expect(rows.map((r) => [r.configId, r.variantLabel]).sort()).toEqual([
      ["cfg", "maxTokens 128"],
      ["cfg", "maxTokens 256"],
    ]);
  });

  it("labels a config by its settings, never by the machine that ran it", async () => {
    const elsewhere = { ...header().env.hardware, memoryGb: 512 };
    const bundle = (maxTokens: number, env: Partial<BundleHeader["env"]>) =>
      run(
        Effect.gen(function* () {
          const config = { ...header().config, maxTokens };
          const open = yield* createOpenBundle(opts.store, {
            ...header({ run: { ...header().run, id: `r${maxTokens}` } }),
            config,
            configDigest: digestOf(config),
            env: { ...header().env, ...env },
          });
          yield* appendExecution(open, exec("a", "4"));
          return yield* sealBundle(opts.store, open, "2026-01-01T00:01:00.000Z");
        }),
      );
    await manifest([
      await bundle(128, {}),
      await bundle(256, { hardware: elsewhere, hardwareId: hardwareIdOf(elsewhere) }),
    ]);
    await score();
    const { rows, hardware } = await snapshot();
    expect(rows.map((r) => r.variantLabel).sort()).toEqual(["maxTokens 128", "maxTokens 256"]);
    // Neither row has a complete run; each still names its machine.
    expect(rows.every((r) => hardware[r.hardwareId] !== undefined)).toBe(true);
  });

  it("tells config versions apart by weights digest, unknown when unrecorded", async () => {
    const config = (weightsDigest: string | null) => ({ ...header().config, weightsDigest });
    const bundle = (runId: string, weightsDigest: string | null) =>
      run(
        Effect.gen(function* () {
          const h = header({ run: { ...header().run, id: runId } });
          const open = yield* createOpenBundle(opts.store, {
            ...h,
            config: config(weightsDigest),
            configDigest: digestOf(config(weightsDigest)),
          });
          yield* appendExecution(open, exec("a", "4"));
          return yield* sealBundle(opts.store, open, "2026-01-01T00:01:00.000Z");
        }),
      );
    await manifest([await bundle("r1", null), await bundle("r2", "ab".repeat(32))]);
    await score();
    const rows = (await snapshot()).rows;
    expect(rows.map((r) => r.variantLabel).sort()).toEqual([
      "weights abababababab",
      "weights unknown",
    ]);
  });

  it("counts an execution only when its messagesDigest is the release's current prompt", async () => {
    const stale = { ...exec("a", "4"), messagesDigest: "0".repeat(64) };
    const one = await seal("r1", [stale, ...["b", "chain#1", "chain#2"].map((i) => exec(i, "4"))]);
    await manifest([one]);
    await score();
    // The stale execution needs no score record and leaves the cell stale.
    expect((await run(readScores(opts.store, one))).length).toBe(3);
    const snap = await snapshot();
    // A bundle with a stale execution is not complete, so the cell is not run.
    expect(snap.rows[0]?.cells["math"]).toMatchObject({ status: "not_run", passed: 0 });
    // No cell references the bundle, so its detail file is pruned.
    expect((await run(runReport(opts))).detailsPruned).toBe(1);
    await expect(fsp.access(path.join(opts.output, "details", `${one}.json`))).rejects.toThrow();
  });

  it("fails on a missing score record, naming ./bench score", async () => {
    const one = await seal("r1", [exec("a", "4")]);
    await manifest([one]);
    const r = await exit(buildSnapshot(path.join(opts.datasetsDir, "d.yaml"), opts));
    expect(Exit.isFailure(r) && String(r.cause)).toMatch(/math\/a.*\.\/bench score --dataset d/s);
  });

  it("fails naming the item when two records of one execution disagree", async () => {
    const one = await seal("r1", [exec("a", "4"), exec("b", "9")]);
    await manifest([one]);
    await score();
    const [first] = (await run(readScores(opts.store, one))).filter((x) => x.score === 1);
    if (first === undefined) throw new Error("no record");
    await run(appendScores(opts.store, one, [{ ...first, score: 0 }]));
    const r = await exit(buildSnapshot(path.join(opts.datasetsDir, "d.yaml"), opts));
    expect(Exit.isFailure(r) && String(r.cause)).toMatch(/math\/a.*nondeterministic/s);
  });

  it("writes details/<bundleDigest>.json with the release's prompt text", async () => {
    const one = await seal(
      "r1",
      ALL.map((i) => exec(i, "4")),
    );
    await manifest([one]);
    await score();
    const summary = await run(runReport(opts));
    expect(summary.detailsWritten).toBe(1);
    const detail = JSON.parse(
      await fsp.readFile(path.join(opts.output, "details", `${one}.json`), "utf8"),
    );
    expect(detail.attempt_id).toBe(one);
    expect(detail.system_prompt_text).toBe(header().config.systemPrompt);
    expect(detail.items.map((i: { item_id: string }) => i.item_id)).toEqual(ALL);
    // Prompt text lives in the shared prompt pack the detail names.
    const pack = JSON.parse(
      await fsp.readFile(path.join(opts.output, "prompts", `${detail.prompts}.json`), "utf8"),
    );
    expect(pack[ALL[0] as string]).toBe("What is 2+2?");
    expect(detail.items[0].prompt_text).toBeUndefined();
    expect(detail.items[0]).toMatchObject({
      score: 1,
      scorer: { type: "exact_match" },
    });
    expect(detail.items[3]).toMatchObject({
      parent_item_id: "chain",
      turn: 2,
      prior_turn_passed: false,
    });
    const snap = JSON.parse(
      await fsp.readFile(
        path.join(opts.output, `${summary.snapshots[0]?.entry.digest}.json`),
        "utf8",
      ),
    );
    expect(stableStringify(snap.rows[0].cells.math.sourceAttempts)).toBe(stableStringify([one]));
  });
});

describe("evaluation timing", () => {
  it("labels a frozen release's items against each row's weights date", async () => {
    await run(commitRelease(opts.releasesDir, "2027.1", path.join(opts.releasesDir, "draft")));
    const frozen = JSON.parse(
      await fsp.readFile(path.join(opts.releasesDir, "2027.1", "release.json"), "utf8"),
    );
    // One config per weights date, told apart by configId.
    const bundle = (configId: string, publishedAt: string | null) =>
      run(
        Effect.gen(function* () {
          const config = { ...header().config, artifact: `o/${configId}` };
          const h = header({
            release: "2027.1",
            configId,
            config,
            configDigest: digestOf(config),
            run: { ...header().run, id: configId },
          });
          const weightsSource = { repo: "o/m", revision: "a".repeat(40), publishedAt };
          const open = yield* createOpenBundle(opts.store, {
            ...h,
            env: { ...h.env, weightsSource },
          });
          for (const i of ALL) yield* appendExecution(open, exec(i, "4"));
          return yield* sealBundle(opts.store, open, "2026-01-01T00:01:00.000Z");
        }),
      );
    const bundles = [
      await bundle("old", "2020-01-01T00:00:00.000Z"),
      await bundle("new", "2099-01-01T00:00:00.000Z"),
      await bundle("offline", null),
    ];
    await run(
      writeManifest(path.join(opts.datasetsDir, "d.yaml"), {
        name: "d",
        title: "Frozen",
        release: "2027.1",
        evalVersion: "2027.1.0",
        ranked: true,
        bundles,
      }),
    );
    await score();
    const { timing, rows } = await snapshot();
    expect(Object.values(timing?.items ?? {})).toEqual(ALL.map(() => frozen.committedAt));
    const labels = rows.map((r) => [r.configId, timing?.rows[r.rowId]?.["math"]?.labels]);
    expect(Object.fromEntries(labels)).toEqual({
      old: { predates: 4, exposable: 0, unknown: 0 },
      new: { predates: 0, exposable: 4, unknown: 0 },
      offline: { predates: 0, exposable: 0, unknown: 4 },
    });
  });

  it("gives a draft dataset no timing", async () => {
    await manifest([await seal("r1", [exec("a", "4")])]);
    await score();
    expect((await snapshot()).timing).toBeNull();
  });
});
