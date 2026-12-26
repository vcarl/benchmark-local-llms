import { describe, expect, it } from "vitest";
import { attemptsOf, changedSuites, disagreement, evidence, evidenceTitle, runPasses, serverErrors } from "./evidence";
import { type Scope, scopeRow } from "./model";
import type { Cell, CellRun, Row } from "./rows";

const ALL: Scope = { items: "all", challenges: [] };
const ITEMS = 100;

/** Runs passing `passes` items, given oldest first as `agreement` takes them; the snapshot lists them newest first. */
const runs = (id: string, passes: number[], o: Partial<CellRun> = {}): CellRun[] =>
  passes
    .map((passed, i) => ({
      bundle: `${id}-${i + 1}`,
      startedAt: `2026-12-0${i + 1}T10:30:00.000Z`,
      runtimeVersion: "b1",
      gitSha: "sha",
      counted: true,
      passed,
      scopes: { core: [ITEMS, passed] as [number, number] },
      harnessErrors: 0,
      ...o,
    }))
    .reverse();

const cell = (rs: CellRun[] | undefined, o: Partial<Cell> = {}): Cell => ({
  status: rs === undefined ? "not_run" : "scored",
  weight: 1,
  items: ITEMS,
  passed: 0,
  nearMissCredit: 0,
  families: {},
  scopes: { core: [ITEMS, 0] },
  scopeFamilies: {},
  failureKinds: {},
  cost: null,
  samples: [1, 1],
  executedFrom: null,
  executedTo: null,
  runtimeVersions: [],
  gitShas: [],
  sourceAttempts: rs?.filter((r) => r.counted).map((r) => r.bundle).sort() ?? [],
  restamped: false,
  ...(rs && { runs: rs }),
  ...o,
});

/** Ten items flipped: enough to test, and noise far below a 20-item gap. */
const FLIPPED = { core: { variance: 5, changed: 10 } };
const QUIET = { core: { variance: 0, changed: 0 } };

const scoped = (cells: Record<string, Cell>, scope = ALL) => {
  const row = { rowId: "r", cells } as Row;
  return scopeRow(row, scope);
};
const label = (cells: Record<string, Cell>, scope = ALL) => evidence(scoped(cells, scope), scope)?.label;

describe("evidence", () => {
  it("labels one run, agreeing runs, disagreeing runs and uneven counts", () => {
    const steady = cell(runs("a", [60, 60]), { variation: QUIET });
    const moved = cell(runs("a", [40, 60]), { variation: FLIPPED });
    expect(label({ a: cell(runs("a", [60])) })).toBe("1 run");
    expect(label({ a: steady })).toBe("2 runs, agree");
    expect(label({ a: moved })).toBe("2 runs, disagree");
    expect(label({ a: steady, b: cell(runs("b", [60])) })).toBe("1–2 runs, agree");
    expect(label({ a: moved, b: cell(runs("b", [60])) })).toBe("1–2 runs, disagree");
  });

  it("confirms three agreeing runs of every headline suite, without harness errors", () => {
    const three = (id: string) => cell(runs(id, [60, 60, 60]), { variation: QUIET });
    const ok = { a: three("a"), b: three("b") };
    expect(evidence(scoped(ok), ALL)).toMatchObject({ confirmed: true, harnessErrors: 0, label: "3 runs, confirmed" });
    expect(label({ ...ok, b: cell(runs("b", [60, 60, 60, 60]), { variation: QUIET }) })).toBe("3–4 runs, confirmed");
    // Suites outside the headline do not hold it back.
    expect(label({ ...ok, side: cell(runs("s", [1]), { side: true }), w0: cell(undefined, { weight: 0 }) })).toBe("3 runs, confirmed");

    expect(label({ ...ok, c: cell(undefined) })).toBe("3 runs, agree");
    expect(label({ ...ok, b: cell(runs("b", [60, 60]), { variation: QUIET }) })).toBe("2–3 runs, agree");
    expect(evidence(scoped({ ...ok, b: cell(runs("b", [60, 60, 60], { harnessErrors: 2 }), { variation: QUIET }) }), ALL)).toMatchObject({
      confirmed: false,
      harnessErrors: 6,
      label: "3 runs, agree",
    });
    expect(label({ ...ok, b: cell(runs("b", [40, 60, 60]), { variation: FLIPPED }) })).toBe("3 runs, disagree");
  });

  it("judges only the suites and items in scope, but confirms on the full set", () => {
    const cells = {
      a: cell(runs("a", [60, 60, 60]), { variation: QUIET }),
      b: cell(runs("b", [40, 60]), { variation: FLIPPED }),
    };
    const only = (id: string): Scope => ({ items: "all", challenges: [id] });
    expect(label(cells, only("a"))).toBe("3 runs, agree");
    expect(label(cells, only("b"))).toBe("2 runs, disagree");

    // The core items hold still; the stretch items moved.
    const split = cell(
      runs("a", [40, 60]).map((r) => ({ ...r, scopes: { core: [50, 30], stretch: [50, r.passed - 30] } })),
      { scopes: { core: [50, 30], stretch: [50, 20] }, variation: { core: { variance: 0, changed: 0 }, stretch: { variance: 5, changed: 10 } } },
    );
    expect(label({ a: split }, { items: "core", challenges: [] })).toBe("2 runs, agree");
    expect(label({ a: split }, { items: "stretch", challenges: [] })).toBe("2 runs, disagree");
    expect(label({ a: split })).toBe("2 runs, disagree");
  });

  it("says disagree when the runs in view disagree, though the full set is confirmed", () => {
    const wide = Object.fromEntries("bcdefghij".split("").map((id) => [id, cell(runs(id, [60, 60, 60]), { items: 1000, variation: { core: { variance: 300, changed: 900 } } })]));
    const cells = { a: cell(runs("a", [40, 60, 60]), { variation: FLIPPED }), ...wide };
    const view: Scope = { items: "all", challenges: ["a"] };
    expect(label(cells)).toBe("3 runs, confirmed");
    expect(label(cells, view)).toBe("3 runs, disagree");
  });

  it("finds a low rerun when the older run counts in only some suites", () => {
    // 24 suites, three reruns, the second 2 points low, 8 other answers per suite changing.
    const older = (counted: boolean) => runs("old", [80], { counted, startedAt: "2026-11-30T10:30:00.000Z" });
    const suite = (counted: boolean) =>
      cell([...runs("r", [80, 78, 80]), ...older(counted)], { variation: { core: { variance: 10 / (counted ? 4 : 3), changed: 10 } } });
    const cells = Object.fromEntries(Array.from({ length: 24 }, (_, i) => [`s${i}`, suite(i < 8)]));
    const e = evidence(scoped(cells), ALL);
    expect(e?.label).toBe("3–4 runs, disagree");
    expect(disagreement(e!.agreement)).toBe("These runs differ by more than chance explains: 80.0% and 78.0% on the same 24 suites.");
  });

  it("does not count runs on another setup", () => {
    const other = runs("old", [10], { counted: false, harnessErrors: 3 });
    expect(evidence(scoped({ a: cell([...runs("a", [60]), ...other]) }), ALL)).toMatchObject({ label: "1 run", harnessErrors: 0 });
  });

  it("is null without recorded runs, or when none of them is in the headline", () => {
    const old = cell(undefined, { status: "scored" });
    expect(evidence(scoped({ a: old }), ALL)).toBeNull();
    expect(evidence(scoped({ a: { ...old, weight: undefined } }), ALL)).toBeNull();
    expect(evidence(scoped({ a: cell(runs("a", [3]), { side: true }), b: cell(runs("b", [3]), { weight: 0 }) }), ALL)).toBeNull();
    expect(evidence(scoped({ a: cell(runs("a", [3])) }), { items: "stretch", challenges: [] })).toBeNull();
  });
});

describe("runPasses", () => {
  it("pairs each suite's runs oldest first, weighs the rate and counts the suites", () => {
    const later = runs("b", [30]).map((r) => ({ ...r, startedAt: "2026-12-05T00:00:00.000Z", runtimeVersion: "b2" }));
    const r = scoped({ a: cell(runs("a", [60, 80]), { weight: 2, variation: QUIET }), b: cell(later), c: cell(undefined) });
    expect(runPasses(r, ALL)).toEqual({
      suites: 3,
      counted: [
        { from: "2026-12-01T10:30:00.000Z", to: "2026-12-05T00:00:00.000Z", runtimeVersions: ["b1", "b2"], rate: 0.5, suites: 2 },
        { from: "2026-12-02T10:30:00.000Z", to: "2026-12-02T10:30:00.000Z", runtimeVersions: ["b1"], rate: 0.8, suites: 1 },
      ],
      otherSetup: [],
    });
  });

  it("keeps a rerun in one line when the run before it counts in only one suite", () => {
    const suite = (counted: boolean) =>
      cell([...runs("r", [60, 70, 80]), ...runs("orig", [50], { counted, startedAt: "2026-11-30T10:30:00.000Z", runtimeVersion: "b0" })]);
    const { counted, otherSetup } = runPasses(scoped({ a: suite(false), b: suite(true) }), ALL);
    expect(counted.map((p) => [p.from.slice(0, 10), p.to.slice(0, 10), p.rate, p.suites])).toEqual([
      ["2026-11-30", "2026-11-30", 0.5, 1],
      ["2026-12-01", "2026-12-01", 0.6, 2],
      ["2026-12-02", "2026-12-02", 0.7, 2],
      ["2026-12-03", "2026-12-03", 0.8, 2],
    ]);
    expect(otherSetup.map((p) => [p.rate, p.suites])).toEqual([[0.5, 1]]);
  });

  it("leaves no gap for a run no suite counts", () => {
    const old = runs("old", [50], { counted: false, startedAt: "2026-11-30T10:30:00.000Z" });
    const r = scoped({ a: cell([...runs("a", [60, 70]), ...old]), b: cell([...runs("b", [60, 70]), ...old]) });
    expect(runPasses(r, ALL).counted.map((p) => p.rate)).toEqual([0.6, 0.7]);
  });

  it("lists runs on another setup apart, one group per runtime version", () => {
    const old = (v: string, passed: number) => runs(v, [passed], { counted: false, runtimeVersion: v });
    const r = scoped({ a: cell([...runs("a", [60]), ...old("v2", 30), ...old("v1", 10)]), b: cell([...runs("b", [60]), ...old("v2", 50), ...old("v1", 30)]) });
    const { counted, otherSetup } = runPasses(r, ALL);
    expect(counted.map((p) => p.rate)).toEqual([0.6]);
    expect(otherSetup.map((p) => [p.runtimeVersions, p.rate, p.suites])).toEqual([
      [["v1"], 0.2, 2],
      [["v2"], 0.4, 2],
    ]);
  });
});

describe("changedSuites", () => {
  it("lists the suites whose items changed, most changed first, each run in order", () => {
    const v = (changed: number) => ({ variation: { core: { variance: 1, changed } } });
    const r = scoped({
      few: cell(runs("few", [60, 66, 63]), v(2)),
      many: cell(runs("many", [10, 12]), v(8)),
      still: cell(runs("still", [5, 5]), v(0)),
      once: cell(runs("once", [5])),
      older: cell([...runs("older", [20, 21]), ...runs("old", [9], { counted: false })], v(1)),
      side: cell(runs("side", [5, 9]), { side: true, ...v(9) }),
    });
    expect(changedSuites(r, ALL)).toEqual([
      { id: "many", passes: [10, 12], items: ITEMS, changed: 8 },
      { id: "few", passes: [60, 66, 63], items: ITEMS, changed: 2 },
      { id: "older", passes: [20, 21], items: ITEMS, changed: 1 },
    ]);
  });
});

describe("disagreement", () => {
  it("quotes the widest pair and its suites, and is null for runs that agree", () => {
    const of = (agree: boolean, suites: number) => disagreement({ runs: [2, 2], agree, widest: { a: 0.2141, b: 0.2869, suites } });
    expect(of(false, 15)).toBe("These runs differ by more than chance explains: 21.4% and 28.7% on the same 15 suites.");
    expect(of(false, 1)).toBe("These runs differ by more than chance explains: 21.4% and 28.7% on the same suite.");
    expect(of(true, 15)).toBeNull();
  });
});

describe("evidenceTitle", () => {
  const LEFT_OUT = "Runs on another setup are not counted.";
  const title = (cells: Record<string, Cell>, scope = ALL) => evidenceTitle(evidence(scoped(cells, scope), scope)!);
  const old = runs("old", [10], { counted: false });

  it("says that runs were left out, after the disagreement if there is one", () => {
    const moved = runs("a", [40, 60]);
    expect(title({ a: cell(runs("a", [60])) })).toBeUndefined();
    expect(title({ a: cell([...runs("a", [60]), ...old]) })).toBe(LEFT_OUT);
    expect(title({ a: cell(moved, { variation: FLIPPED }) })).toBe("These runs differ by more than chance explains: 40.0% and 60.0% on the same suite.");
    expect(title({ a: cell([...moved, ...old], { variation: FLIPPED }) })).toBe(
      `These runs differ by more than chance explains: 40.0% and 60.0% on the same suite. ${LEFT_OUT}`,
    );
  });

  it("looks only at the headline suites in view", () => {
    const cells = { a: cell(runs("a", [60])), b: cell([...runs("b", [60]), ...old]), w0: cell([...runs("w", [60]), ...old], { weight: 0 }) };
    expect(title(cells, { items: "all", challenges: ["a", "w0"] })).toBeUndefined();
    expect(title(cells)).toBe(LEFT_OUT);
  });
});

describe("attemptsOf", () => {
  it("offers the counted runs newest first, labelled by when they started", () => {
    const at = (id: string, startedAt: string, counted = true) => runs(id, [1], { startedAt, counted });
    const c = cell([
      ...at("b", "2026-12-02T10:30:41.000Z"),
      ...at("c", "2026-12-02T10:30:05.000Z"),
      ...at("old", "2026-12-01T12:00:00.000Z", false),
      ...at("a", "2026-12-01T10:30:00.000Z"),
    ]);
    expect(attemptsOf(c)).toEqual([
      { id: "b-1", label: "2026-12-02 10:30:41 UTC" },
      { id: "c-1", label: "2026-12-02 10:30:05 UTC" },
      { id: "a-1", label: "2026-12-01 10:30:00 UTC" },
    ]);
  });

  it("keeps the source attempts of a cell without runs", () => {
    expect(attemptsOf(cell(undefined, { sourceAttempts: ["x", "y"] }))).toEqual([
      { id: "x", label: "x" },
      { id: "y", label: "y" },
    ]);
  });
});

describe("serverErrors", () => {
  it("counts the lost answers, and says nothing when there are none", () => {
    expect(serverErrors(0)).toBeNull();
    expect(serverErrors(1)).toBe("1 answer failed with a server error");
    expect(serverErrors(3)).toBe("3 answers failed with a server error");
  });
});
