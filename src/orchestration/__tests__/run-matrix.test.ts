import { readdir, readFile } from "node:fs/promises";
import { NodeContext } from "@effect/platform-node";
import { Effect } from "effect";
import { afterEach, beforeEach, expect, it } from "vitest";
import { loadPresent } from "../../store/store-index.js";
import { type RunMatrixInput, runMatrix } from "../run-matrix.js";
import {
  config,
  env,
  fakeDeps,
  fakeServerHandle,
  inertHttpClientLayer,
  makeChallenge,
  makeTempDir,
  okStub,
  removeDir,
} from "./fixtures.js";

let dir: string;
beforeEach(async () => {
  dir = await makeTempDir();
});
afterEach(async () => {
  await removeDir(dir);
});

const challengeA = { stem: "alpha", resolved: { ...makeChallenge(), id: "alpha" } };
const challengeB = { stem: "beta", resolved: { ...makeChallenge(), id: "beta" } };

const sweep = (over: Partial<RunMatrixInput> = {}) =>
  Effect.runPromise(
    runMatrix({
      configs: [config],
      challenges: [challengeA, challengeB],
      store: dir,
      release: "draft",
      runId: "run-1",
      contributor: "tester",
      env,
      present: [],
      deps: fakeDeps(),
      ...over,
    }).pipe(
      Effect.provide(okStub().layer),
      Effect.provide(inertHttpClientLayer),
      Effect.provide(NodeContext.layer),
    ),
  );

/** Deps that log each server's boot and release; boot number `failAt` (1-based) fails. */
const loggedServers = (failAt?: number) => {
  const events: string[] = [];
  let boots = 0;
  const deps = fakeDeps({
    llmServer: (model) =>
      Effect.acquireRelease(
        Effect.suspend(() => {
          boots += 1;
          events.push(`boot ${model.name}`);
          return boots === failAt ? Effect.fail(new Error("boom")) : fakeServerHandle();
        }),
        () => Effect.sync(() => events.push(`release ${model.name}`)),
      ),
  });
  return { deps, events };
};

const present = () => Effect.runPromise(loadPresent(dir).pipe(Effect.provide(NodeContext.layer)));

it("boots a server per suite and releases it before the next boot", async () => {
  const { deps, events } = loggedServers();
  const cells = await sweep({ deps });
  const boot = `boot ${config.id}`;
  const release = `release ${config.id}`;
  expect(events).toEqual([boot, release, boot, release]);
  expect(cells.map((c) => [c.challengeStem, c.status])).toEqual([
    ["alpha", "PASS"],
    ["beta", "PASS"],
  ]);
  const files = await readdir(`${dir}/bundles`);
  expect(files.filter((f) => f.endsWith(".jsonl"))).toHaveLength(2);
});

it("boots only for suites no sealed bundle holds, and scores the held ones", async () => {
  await sweep({ challenges: [challengeA] });
  const some = loggedServers();
  await sweep({ deps: some.deps, present: await present() });
  expect(some.events).toHaveLength(2); // beta's boot and release

  const none = loggedServers();
  const cells = await sweep({ deps: none.deps, present: await present() });
  expect(none.events).toEqual([]);
  expect(cells.map((c) => [c.status, c.score])).toEqual([
    ["PASS", 1],
    ["PASS", 1],
  ]);
});

it("keeps finished suites when a later boot fails, skips the rest unbooted, runs the next config", async () => {
  const configB = { ...config, id: "cfg-b", maxTokens: 129 };
  const challengeC = { stem: "gamma", resolved: { ...makeChallenge(), id: "gamma" } };
  const { deps, events } = loggedServers(2);
  const live: string[] = [];
  const cells = await sweep({
    configs: [config, configB],
    challenges: [challengeA, challengeB, challengeC],
    deps,
    onCell: (c) => Effect.sync(() => live.push(`${c.configId}/${c.challengeStem}`)),
  });
  expect(cells.map((c) => c.status)).toEqual([
    "PASS",
    "SKIPPED",
    "SKIPPED",
    "PASS",
    "PASS",
    "PASS",
  ]);
  expect(cells[1]?.reason).toContain("boom");
  expect(cells[2]?.reason).toBe(cells[1]?.reason);
  expect(events.filter((e) => e === `boot ${config.id}`)).toHaveLength(2);
  expect(live).toEqual(cells.map((c) => `${c.configId}/${c.challengeStem}`));
});

it("isolates a boot failure: that row is SKIPPED, later configs still run", async () => {
  const configB = { ...config, id: "cfg-b", maxTokens: 129 };
  const deps = {
    ...fakeDeps(),
    llmServer: (model: { name: string }) =>
      model.name === config.id ? Effect.fail(new Error("boom")) : fakeServerHandle(),
  };
  const m = okStub();

  const cells = await Effect.runPromise(
    runMatrix({
      configs: [config, configB],
      challenges: [challengeA],
      store: dir,
      release: "draft",
      runId: "run-1",
      contributor: "tester",
      env,
      present: [],
      deps: deps as never,
    }).pipe(
      Effect.provide(m.layer),
      Effect.provide(inertHttpClientLayer),
      Effect.provide(NodeContext.layer),
    ),
  );

  const a = cells.find((c) => c.configId === config.id);
  const b = cells.find((c) => c.configId === "cfg-b");
  expect(a?.status).toBe("SKIPPED");
  expect(b?.status === "PASS" || b?.status === "FAIL").toBe(true);
});

it("stamps the probed runtime version into each bundle's env, probing once per runtime", async () => {
  const probes: string[] = [];
  const deps = {
    ...fakeDeps(),
    runtimeVersion: (rt: string) => {
      probes.push(rt);
      return Effect.succeed(`probed-${rt}`);
    },
  };
  await Effect.runPromise(
    runMatrix({
      configs: [config],
      challenges: [challengeA, challengeB],
      store: dir,
      release: "draft",
      runId: "run-1",
      contributor: "tester",
      env,
      present: [],
      deps: deps as never,
    }).pipe(
      Effect.provide(okStub().layer),
      Effect.provide(inertHttpClientLayer),
      Effect.provide(NodeContext.layer),
    ),
  );
  expect(probes).toEqual([config.runtime]);
  const files = (await readdir(`${dir}/bundles`)).filter((f) => f.endsWith(".jsonl"));
  expect(files).toHaveLength(2);
  for (const f of files) {
    const header = JSON.parse((await readFile(`${dir}/bundles/${f}`, "utf8")).split("\n")[0] ?? "");
    expect(header.env.runtimeVersion).toBe(`probed-${config.runtime}`);
  }
});
