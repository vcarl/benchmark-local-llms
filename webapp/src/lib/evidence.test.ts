import { describe, expect, it } from "vitest";
import { attemptsOf, changedSuites, disagreement, evidence, runLine, runPasses, runSource, serverErrors } from "./evidence";
import { type Scope, scopeRow } from "./model";
import type { Cell, CellRun, Row, RowsDataset } from "./rows";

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
      contributor: "local",
      hardwareId: "laptop",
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
  sourceAttempts: rs?.map((r) => r.bundle).sort() ?? [],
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

  it("names the contributors when the suites in view have several", () => {
    const by = (contributor: string, passes: number[]) => runs(contributor, passes, { contributor });
    const quiet = (...rs: CellRun[][]) => cell(rs.flat(), { variation: QUIET });
    const five = quiet(by("ann", [60, 60]), by("bob", [60, 60]), by("cat", [60]));
    expect(label({ a: five, b: cell(undefined) })).toBe("5 runs, 3 contributors, agree");
    expect(label({ a: quiet(by("ann", [60, 60]), by("bob", [60, 60])), b: quiet(by("ann", [60, 60]), by("bob", [60])) })).toBe("3–4 runs, 2 contributors, confirmed");
    const split = { a: cell(by("ann", [60])), b: cell(by("bob", [60])) };
    expect(label(split)).toBe("1 run, 2 contributors");
    expect(label(split, { items: "all", challenges: ["a"] })).toBe("1 run");
    // One contributor on two machines is still one contributor.
    expect(label({ a: quiet(by("ann", [60]), runs("x", [60], { contributor: "ann", hardwareId: "server" })) })).toBe("2 runs, agree");
  });

  it("disagrees when one contributor's runs are lower, though their runs interleave and cover different suites", () => {
    // Bob is 2 points low in every suite he ran; who started first alternates.
    const at = (day: number) => ({ startedAt: `2026-12-0${day}T10:30:00.000Z` });
    const suite = (i: number) => {
      const ann = runs("ann", [80], { contributor: "ann", ...at(i % 2 === 0 ? 1 : 3) });
      const bob = runs("bob", [78], { contributor: "bob", hardwareId: "server", ...at(2) });
      return cell(i < 16 ? (i % 2 === 0 ? [...bob, ...ann] : [...ann, ...bob]) : ann, { variation: { core: { variance: 2.5, changed: 10 } } });
    };
    const cells = Object.fromEntries(Array.from({ length: 24 }, (_, i) => [`s${i}`, suite(i)]));
    const e = evidence(scoped(cells), ALL);
    expect(e?.label).toBe("1–2 runs, 2 contributors, disagree");
    expect(disagreement(e!.agreement)).toBe("These runs differ by more than chance explains: 80.0% and 78.0% on the same 16 suites.");
  });

  it("is null without recorded runs, or when none of them is in the headline", () => {
    const old = cell(undefined, { status: "scored" });
    expect(evidence(scoped({ a: old }), ALL)).toBeNull();
    expect(evidence(scoped({ a: { ...old, weight: undefined } }), ALL)).toBeNull();
    expect(evidence(scoped({ a: cell(runs("a", [3]), { side: true }), b: cell(runs("b", [3]), { weight: 0 }) }), ALL)).toBeNull();
    expect(evidence(scoped({ a: cell(runs("a", [3])) }), { items: "stretch", challenges: [] })).toBeNull();
  });
});

describe("runLine", () => {
  const line = (cells: Record<string, Cell>) => runLine(evidence(scoped(cells), ALL));
  const steady = cell(runs("a", [60, 60]), { variation: QUIET });
  const moved = cell(runs("a", [40, 60]), { variation: FLIPPED });
  const once = cell(runs("b", [60]));

  it("is absent until a suite has a second run", () => {
    expect(line({ a: cell(undefined, { status: "scored" }) })).toBeNull();
    expect(line({ a: once })).toBeNull();
    expect(line({ a: cell(runs("a", [60], { contributor: "ann" })), b: cell(runs("b", [60], { contributor: "bob" })) })).toBeNull();
  });

  it("counts the runs, names a disagreement and marks a confirmed row", () => {
    expect(line({ a: steady })).toEqual({ text: "2 runs", disagree: false, confirmed: false });
    expect(line({ a: steady, b: once })).toEqual({ text: "1–2 runs", disagree: false, confirmed: false });
    expect(line({ a: moved })).toEqual({ text: "2 runs disagree", disagree: true, confirmed: false });
    expect(line({ a: moved, b: once })).toEqual({ text: "1–2 runs disagree", disagree: true, confirmed: false });
    const three = cell([...runs("a", [60, 60]), ...runs("b", [60], { contributor: "bob" })], { variation: QUIET });
    expect(line({ a: three })).toEqual({ text: "3 runs", disagree: false, confirmed: true });
  });

  it("does not mark runs in view that disagree, though the full set is confirmed", () => {
    const ev = evidence(scoped({ a: cell(runs("a", [60, 60, 60]), { variation: QUIET }) }), ALL)!;
    expect(runLine({ ...ev, agreement: { ...ev.agreement, agree: false } })).toEqual({ text: "3 runs disagree", disagree: true, confirmed: false });
  });
});

describe("runPasses", () => {
  const LOCAL = { contributor: "local", hardwareId: "laptop" };

  it("pairs each suite's runs oldest first, weighs the rate and counts the suites", () => {
    const later = runs("b", [30]).map((r) => ({ ...r, startedAt: "2026-12-05T00:00:00.000Z", runtimeVersion: "b2" }));
    const r = scoped({ a: cell(runs("a", [60, 80]), { weight: 2, variation: QUIET }), b: cell(later), c: cell(undefined) });
    expect(runPasses(r, ALL)).toEqual({
      suites: 3,
      passes: [
        { ...LOCAL, from: "2026-12-01T10:30:00.000Z", to: "2026-12-05T00:00:00.000Z", runtimeVersions: ["b1", "b2"], rate: 0.5, suites: 2 },
        { ...LOCAL, from: "2026-12-02T10:30:00.000Z", to: "2026-12-02T10:30:00.000Z", runtimeVersions: ["b1"], rate: 0.8, suites: 1 },
      ],
    });
  });

  it("gives each contributor and machine its own runs, by first start, whatever suites each holds", () => {
    const on = (id: string, passed: number, day: number, o: Partial<CellRun>) => runs(id, [passed], { startedAt: `2026-12-0${day}T10:30:00.000Z`, ...o });
    const ann = { contributor: "ann", hardwareId: "laptop" };
    const annServer = { contributor: "ann", hardwareId: "server" };
    const bob = { contributor: "bob", hardwareId: "laptop" };
    const cells = {
      // Newest first, as the snapshot lists them.
      a: cell([...on("a4", 82, 4, ann), ...on("a3", 40, 3, bob), ...on("a1", 80, 1, ann)]),
      b: cell([...on("b3", 60, 3, annServer), ...on("b2", 42, 2, bob)]),
      c: cell([...on("c5", 84, 5, ann), ...on("c4", 44, 4, bob)]),
    };
    const { suites, passes } = runPasses(scoped(cells), ALL);
    expect(suites).toBe(3);
    expect(passes.map((p) => [p.contributor, p.hardwareId, p.from.slice(8, 10), Math.round(p.rate * 100), p.suites])).toEqual([
      ["ann", "laptop", "01", 82, 2],
      ["bob", "laptop", "02", 42, 3],
      ["ann", "server", "03", 60, 1],
      ["ann", "laptop", "04", 82, 1],
    ]);
  });

  it("reads runs without a contributor or machine as one source", () => {
    const old = runs("a", [60, 80]).map(({ contributor: _c, hardwareId: _h, ...x }) => x);
    const r = scoped({ a: cell(old, { variation: QUIET }) });
    expect(runPasses(r, ALL).passes.map((p) => p.rate)).toEqual([0.6, 0.8]);
    expect(evidence(r, ALL)?.label).toBe("2 runs, agree");
  });
});

describe("runSource", () => {
  const ds = { hardware: { laptop: { cpu: "Apple M5 Max", memoryGb: 128 } } } as unknown as RowsDataset;
  const source = (...rs: CellRun[][]) => {
    const row = { rowId: "r", hardwareId: "laptop", cells: { a: cell(rs.flat()) }, provenance: { submitters: [...new Set(rs.flat().map((x) => x.contributor))] } } as unknown as Row;
    return runPasses(scopeRow(row, ALL), ALL).passes.map((p) => runSource(p, row, ds));
  };

  it("names the contributor and machine only when the row has several of either", () => {
    expect(source(runs("a", [1, 2]))).toEqual([[], []]);
    const later = { startedAt: "2026-12-09T10:30:00.000Z" };
    expect(source(runs("b", [1], { contributor: "bob", ...later }), runs("a", [1]))).toEqual([
      ["local", "Apple M5 Max 128GB"],
      ["bob", "Apple M5 Max 128GB"],
    ]);
    expect(source(runs("b", [1], { hardwareId: "server", ...later }), runs("a", [1]))).toEqual([
      ["local", "Apple M5 Max 128GB"],
      ["local", "server"],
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
      side: cell(runs("side", [5, 9]), { side: true, ...v(9) }),
    });
    expect(changedSuites(r, ALL)).toEqual([
      { id: "many", passes: [10, 12], items: ITEMS, changed: 8 },
      { id: "few", passes: [60, 66, 63], items: ITEMS, changed: 2 },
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

describe("attemptsOf", () => {
  it("offers the runs newest first, labelled by when they started", () => {
    const at = (id: string, startedAt: string) => runs(id, [1], { startedAt });
    const c = cell([
      ...at("b", "2026-12-02T10:30:41.000Z"),
      ...at("c", "2026-12-02T10:30:05.000Z"),
      ...at("a", "2026-12-01T10:30:00.000Z"),
    ]);
    expect(attemptsOf(c)).toEqual([
      { id: "b-1", label: "2026-12-02 10:30:41 UTC" },
      { id: "c-1", label: "2026-12-02 10:30:05 UTC" },
      { id: "a-1", label: "2026-12-01 10:30:00 UTC" },
    ]);
  });

  it("names the contributor on each run when the runs have several", () => {
    const c = cell([
      ...runs("b", [1], { startedAt: "2026-12-02T10:30:41.000Z", contributor: "bob" }),
      ...runs("a", [1], { startedAt: "2026-12-01T10:30:00.000Z", contributor: "alice" }),
    ]);
    expect(attemptsOf(c).map((a) => a.label)).toEqual(["2026-12-02 10:30:41 UTC · bob", "2026-12-01 10:30:00 UTC · alice"]);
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
