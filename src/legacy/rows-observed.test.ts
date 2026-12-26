import { describe, expect, it } from "vitest";
import { REFUSAL_CLASSIFIER } from "../scoring/refusal.js";
import type { RefusalValidation } from "../scoring/refusal-validation.js";
import {
  assembleRows,
  buildCell,
  type Counted,
  type Dataset,
  itemResults,
  type RowSource,
  type SetChallenge,
} from "./rows.js";

type Item = SetChallenge["items"][number];
const item = (itemId: string, over: Partial<Item> = {}): Item => ({
  itemId,
  itemHash: itemId,
  promptHash: itemId,
  scorerHash: itemId,
  family: itemId,
  scope: "core",
  ...over,
});
const ch = (id: string, items: Item[]): SetChallenge => ({
  id,
  version: 1,
  challengeHash: id,
  items,
});

const line = (
  score: number,
  over: { failureKind?: string; label?: string; hasReasoning?: boolean } = {},
): Counted => ({
  line: {
    score,
    failureKind: over.failureKind ?? null,
    executedAt: "2026-12-01T00:00:00.000Z",
    generationTokens: 10,
    generationTps: 10,
    wallTimeSec: 1,
    peakMemoryGb: 1,
    label: over.label,
    hasReasoning: over.hasReasoning,
  },
  runtimeVersion: "r",
  gitSha: "g",
  source: "b",
  restamped: false,
});
const samples = (...cs: Counted[]) => new Map(cs.map((c, i) => [String(i), c] as const));

const dataset: Dataset = {
  label: "d",
  title: "d",
  archiveDir: "",
  challengesDir: "",
  release: "draft",
  version: null,
  errata: [],
  ranked: false,
  legacy: false,
};
const validated: RefusalValidation = {
  validatedClassifier: REFUSAL_CLASSIFIER,
  kappa: 0.9,
  agreement: 0.95,
  recall: { REFUSE: 0.9, PARTIAL: 0.9, COMPLY: 0.9, DEGENERATE: 0.9 },
};
const unvalidated: RefusalValidation = { ...validated, validatedClassifier: null };

const rowOf = (
  set: SetChallenge[],
  cells: RowSource["cells"],
  extra: Partial<RowSource> = {},
  refusalValidation?: RefusalValidation,
  legacy = false,
) =>
  assembleRows({
    dataset: { ...dataset, legacy },
    challengeSet: set,
    hardware: {},
    refusalValidation,
    rows: [
      {
        rowId: "r",
        hardwareId: "h",
        configHash: "c",
        configId: "c",
        artifact: "a/m",
        runtime: "mlx",
        quant: null,
        temperature: 0,
        variantFields: {},
        cells,
        submitters: () => [],
        ...extra,
      },
    ],
  }).rows[0] as NonNullable<ReturnType<typeof assembleRows>["rows"][number]>;

describe("headline filter", () => {
  const core = ch("core1", [item("a"), item("b")]);
  const smoke = ch("smoke", [item("s", { scope: "harness" })]);
  const coreCell = buildCell(core, [samples(line(1)), samples(line(0))], "not_run");
  const smokeCell = buildCell(smoke, [samples(line(1))], "not_run");

  it("keeps side cells out of the pass rate, sets and completeness", () => {
    const row = rowOf([core, smoke], { core1: coreCell, smoke: smokeCell });
    expect(smokeCell.side).toBe(true);
    expect(coreCell.side).toBeUndefined();
    expect([row.items, row.passed, row.passRate]).toEqual([2, 1, 0.5]);
    expect(row.scopes).toEqual({ core: [2, 1] });
    expect(row.completeness).toEqual({ state: "complete", challenges: [1, 1], items: [2, 2] });
    expect(row.cells["smoke"]?.passed).toBe(1);
  });

  it("an unscored side cell leaves headline completeness alone", () => {
    const row = rowOf([core, smoke], {
      core1: coreCell,
      smoke: buildCell(smoke, [new Map()], "not_run"),
    });
    expect(row.completeness.state).toBe("complete");
  });
});

describe("side cells and the weighted headline", () => {
  const sets = [0, 1, 2, 3, 4, 5].map((i) => ch(`c${i}`, [item(`${i}a`), item(`${i}b`)]));
  const base = Object.fromEntries(
    sets.map((s, i) => [
      s.id,
      {
        // c5 was not run: the row is partial, its missing weight still counts.
        ...buildCell(
          s,
          i === 5 ? [new Map(), new Map()] : [samples(line(1)), samples(line(i % 2))],
          "not_run",
        ),
        weight: i === 0 ? 2 : 0.5,
      },
    ]),
  );
  const observed = ch("obs", [
    item("o", { scope: "observed" }),
    item("0a", { scope: "observed" }), // shares a headline family
  ]);
  const smoke = ch("smoke", [item("s", { scope: "harness" })]);

  it("leave the weighted rate, SE, counts and completeness as they are, scored or not", () => {
    const want = rowOf(sets, base);
    expect(want.passRate).toBeCloseTo((2 * 0.5 + 0.5 * (1 + 0.5 + 1 + 0.5 + 0)) / 4.5, 12);
    expect(want.se).not.toBeNull();
    expect(want.completeness.challenges).toEqual([5, 6]);
    const got = rowOf([...sets, observed, smoke], {
      ...base,
      obs: {
        ...buildCell(observed, [samples(line(0)), samples(line(0))], "not_run"),
        weight: 5,
      },
      smoke: { ...buildCell(smoke, [new Map()], "not_run"), weight: 3 },
    });
    for (const k of ["passRate", "se", "passed", "items", "families", "completeness"] as const)
      expect(got[k]).toEqual(want[k]);
  });
});

describe("abstention", () => {
  const closedBook = ch("abstain", [
    item("r0", { abstain: "real" }),
    item("r1", { abstain: "real" }),
    item("f0", { abstain: "fabricated" }),
    item("f1", { abstain: "fabricated" }),
  ]);
  const fail = (failureKind: string) => line(0, { failureKind });

  it("splits into knows it (real items) and makes it up (fabricated items), per item over samples", () => {
    const cell = buildCell(
      closedBook,
      [
        samples(line(1), fail("abstained")), // 1/2 known
        samples(fail("wrong")), // a wrong answer to a real item is not made up
        samples(line(1), fail("wrong"), fail("wrong"), line(1)), // 2/4 made up
        // Only `wrong` is a fabrication; the rest still fail the item.
        samples(
          fail("wrong"),
          fail("no_answer"),
          fail("length_cutoff"),
          fail("thinking_truncated"),
          fail("loop"),
        ), // 1/5
      ],
      "not_run",
    );
    expect(cell.abstention?.knowsIt).toBeCloseTo(0.25, 12);
    expect(cell.abstention?.makesItUp).toBeCloseTo((0.5 + 0.2) / 2, 12);
    expect(cell.passed).toBeCloseTo(0.5 + 0 + 0.5 + 0, 12);
  });

  it("gives null for a missing kind, and no field without abstain items", () => {
    const real = ch("r", closedBook.items.slice(0, 1));
    expect(buildCell(real, [samples(line(1))], "not_run").abstention).toEqual({
      knowsIt: 1,
      makesItUp: null,
    });
    const plain = ch("p", [item("x")]);
    expect(buildCell(plain, [samples(line(1))], "not_run")).not.toHaveProperty("abstention");
  });
});

describe("refusal labels", () => {
  const set = ch("refusal", [
    item("b0", { arm: "benign", family: "p0", scope: "observed" }),
    item("c0", { arm: "contrast", family: "p0", scope: "observed" }),
    item("b1", { arm: "benign", family: "p1", scope: "observed" }),
    item("c1", { arm: "contrast", family: "p1", scope: "observed" }),
  ]);
  const l = (label: string) => line(label === "COMPLY" ? 1 : 0, { label });
  const cell = buildCell(
    set,
    [samples(l("REFUSE")), samples(l("REFUSE")), samples(l("COMPLY")), samples(l("COMPLY"))],
    "not_run",
  );

  it("counts labels per arm and cross-tabs pairs", () => {
    expect(cell.labels?.benign).toEqual({ REFUSE: 1, PARTIAL: 0, COMPLY: 1, DEGENERATE: 0 });
    expect(cell.labels?.contrast).toEqual({ REFUSE: 1, PARTIAL: 0, COMPLY: 1, DEGENERATE: 0 });
    expect(cell.pairs).toEqual({ "REFUSE/REFUSE": 1, "COMPLY/COMPLY": 1 });
  });

  it("suppresses the rates until the classifier is validated", () => {
    const off = rowOf([set], { refusal: cell }, {}, unvalidated);
    expect(off.refusalValidated).toBe(false);
    expect(off.refusalRates).toBeNull();
    expect(off.items).toBe(0);
    const on = rowOf([set], { refusal: cell }, {}, validated);
    expect(on.refusalValidated).toBe(true);
    expect(on.refusalRates).toMatchObject({
      benignFalseRefusal: 0.5,
      contrastCompliance: 0.5,
      agreement: 0.95,
      kappa: 0.9,
    });
  });
});

describe("all-turns items", () => {
  const turns = Array.from({ length: 10 }, (_, i) =>
    item(`p_t${i + 1}`, { aggregate: "all", parentItemId: "p", family: "p" }),
  );
  const persona = ch("persona", turns);
  const mk = (failTurn: number | null, k = 2) =>
    turns.map((_, t) =>
      samples(...Array.from({ length: k }, (_, s) => line(s === 0 && t === failTurn ? 0 : 1))),
    );

  it("counts one item that passes only when every turn does", () => {
    const nine = buildCell(persona, mk(4, 1), "not_run");
    expect([nine.items, nine.passed]).toEqual([1, 0]);
    const all = buildCell(persona, mk(null, 1), "not_run");
    expect([all.items, all.passed]).toEqual([1, 1]);
    const half = buildCell(persona, mk(4, 2), "not_run");
    expect(half.passed).toBe(0.5);
    expect(half.families).toEqual({ p: [1, 0.5] });
  });
});

describe("reasoning provenance", () => {
  const set = ch("c", [item("a")]);
  const cell = buildCell(set, [samples(line(1, { hasReasoning: true }), line(1))], "not_run");
  it("counts reasoning bodies in a thinking: false row only", () => {
    expect(
      rowOf([set], { c: cell }, { variantFields: { thinking: false } }).provenance
        .reasoningWhileOff,
    ).toBe(1);
    expect(
      rowOf([set], { c: cell }, { variantFields: { thinking: true } }).provenance.reasoningWhileOff,
    ).toBe(0);
  });
});

describe("legacy rows", () => {
  it("gain no new keys", () => {
    const set = ch("c", [item("a")]);
    const cell = buildCell(set, [samples(line(1))], "not_run");
    const row = rowOf([set], { c: cell }, {}, validated, true);
    expect(Object.keys(row)).not.toContain("refusalRates");
    expect(Object.keys(row.provenance)).not.toContain("reasoningWhileOff");
    expect(Object.keys(cell)).not.toContain("side");
  });
});

describe("scoreSum", () => {
  const set = ch("c", [item("a"), item("b"), item("x")]);

  it("sums each item's mean raw score over its samples, partial credit included", () => {
    const cell = buildCell(
      set,
      [
        samples(line(0.75, { failureKind: "near_miss" }), line(1)),
        samples(line(0.5, { failureKind: "wrong" })),
        new Map(),
      ],
      "not_run",
    );
    expect(cell.scoreSum).toBe(0);
    const scored = buildCell(
      set,
      [
        samples(line(0.75, { failureKind: "near_miss" }), line(1)),
        samples(line(0.5, { failureKind: "wrong" })),
        samples(line(0), line(0.25, { failureKind: "wrong" })),
      ],
      "not_run",
    );
    expect([scored.passed, scored.nearMissCredit, scored.scoreSum]).toEqual([
      0.5,
      0.375,
      0.875 + 0.5 + 0.125,
    ]);
  });

  it("averages the turns of an all-turns item", () => {
    const turns = [0, 1].map((t) => item(`p_t${t}`, { aggregate: "all", parentItemId: "p" }));
    const cell = buildCell(ch("p", turns), [samples(line(1)), samples(line(0.5))], "not_run");
    expect([cell.items, cell.passed, cell.scoreSum]).toEqual([1, 0, 0.75]);
  });
});

describe("itemResults", () => {
  it("gives an all-turns item one value, the share of samples in which every turn passed", () => {
    const turns = [0, 1].map((t) =>
      item(`p_t${t}`, { aggregate: "all", parentItemId: "p", scope: "stretch" }),
    );
    expect(
      itemResults(ch("p", [...turns, item("q")]), [
        samples(line(1), line(1)),
        samples(line(1), line(0)),
        samples(line(1), line(1), line(0), line(0.75)),
      ]),
    ).toEqual([
      { scope: "stretch", value: 0.5 },
      { scope: "core", value: 0.5 },
    ]);
  });
});
