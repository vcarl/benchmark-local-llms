import { describe, expect, it } from "vitest";
import type { Cell, CellCost } from "../legacy/rows.js";
import { averageCells, variationOf } from "./average-cells.js";

const cost = (over: Partial<CellCost> = {}): CellCost => ({
  tokens: 100,
  wallSec: 10,
  peakMemoryGb: 4,
  genTps: 50,
  ...over,
});

const cell = (passed: number, over: Partial<Cell> = {}): Cell => ({
  status: "scored",
  weight: 2,
  items: 10,
  passed,
  nearMissCredit: 0,
  scoreSum: passed,
  families: { x: [10, passed] },
  scopes: { core: [10, passed] },
  scopeFamilies: { core: { x: [10, passed] } },
  failureKinds: {},
  cost: cost(),
  samples: [1, 1],
  executedFrom: "2026-01-01T00:00:00.000Z",
  executedTo: "2026-01-01T01:00:00.000Z",
  runtimeVersions: ["v1"],
  gitShas: ["g1"],
  sourceAttempts: ["b1"],
  restamped: false,
  ...over,
});

describe("averageCells", () => {
  it("gives one cell back unchanged", () => {
    const one = cell(6);
    expect(averageCells([one])).toBe(one);
  });

  it("averages passes, credit and score sums; item counts and weight never change", () => {
    const avg = averageCells([
      cell(6, { nearMissCredit: 1, scoreSum: 7 }),
      cell(8, { nearMissCredit: 0, scoreSum: 8 }),
    ]);
    expect(avg).toMatchObject({
      status: "scored",
      weight: 2,
      items: 10,
      passed: 7,
      nearMissCredit: 0.5,
      scoreSum: 7.5,
    });
  });

  it("averages the passes of every family, scope and scope family", () => {
    const of = (y: number, z: number): Partial<Cell> => ({
      families: { x: [4, y], z: [6, z] },
      scopes: { core: [4, y], stretch: [6, z] },
      scopeFamilies: { core: { x: [4, y] }, stretch: { z: [6, z] } },
    });
    expect(averageCells([cell(6, of(1, 5)), cell(8, of(3, 5))])).toMatchObject({
      families: { x: [4, 2], z: [6, 5] },
      scopes: { core: [4, 2], stretch: [6, 5] },
      scopeFamilies: { core: { x: [4, 2] }, stretch: { z: [6, 5] } },
    });
  });

  it("averages abstention, labels and pairs, an absent label or pair counting 0", () => {
    const none = { REFUSE: 0, PARTIAL: 0, COMPLY: 0, DEGENERATE: 0 };
    const avg = averageCells([
      cell(6, {
        abstention: { knowsIt: 0.5, makesItUp: null },
        labels: { benign: { ...none, COMPLY: 2 }, contrast: { ...none, REFUSE: 2 } },
        pairs: { "COMPLY/REFUSE": 2 },
      }),
      cell(8, {
        abstention: { knowsIt: 1, makesItUp: null },
        labels: { benign: { ...none, COMPLY: 1, REFUSE: 1 }, contrast: { ...none, REFUSE: 2 } },
        pairs: { "COMPLY/REFUSE": 1, "REFUSE/REFUSE": 1 },
      }),
    ]);
    expect(avg.abstention).toEqual({ knowsIt: 0.75, makesItUp: null });
    expect(avg.labels).toEqual({
      benign: { ...none, COMPLY: 1.5, REFUSE: 0.5 },
      contrast: { ...none, REFUSE: 2 },
    });
    expect(avg.pairs).toEqual({ "COMPLY/REFUSE": 1.5, "REFUSE/REFUSE": 0.5 });
    // A run whose every labelled item errored has no labels: it still weighs in.
    const half = averageCells([
      cell(6, { labels: { benign: { ...none, COMPLY: 2 }, contrast: none }, pairs: {} }),
      cell(0),
    ]);
    expect(half.labels?.benign.COMPLY).toBe(1);
  });

  it("averages cost, with speed as total tokens over total decode time", () => {
    const avg = averageCells([
      cell(6, { cost: cost({ tokens: 1000, genTps: 50, wallSec: 10, peakMemoryGb: 4 }) }),
      cell(8, { cost: cost({ tokens: 3000, genTps: 100, wallSec: 20, peakMemoryGb: 6 }) }),
    ]);
    expect(avg.cost).toEqual({ tokens: 2000, wallSec: 15, peakMemoryGb: 5, genTps: 80 });
  });

  it("leaves unknown memory and unmeasured speed out of their means", () => {
    const of = (a: Partial<CellCost>, b: Partial<CellCost>) =>
      averageCells([cell(6, { cost: cost(a) }), cell(8, { cost: cost(b) })]).cost;
    expect(of({ peakMemoryGb: 0 }, { peakMemoryGb: 6 })?.peakMemoryGb).toBe(6);
    expect(of({ peakMemoryGb: 0 }, { peakMemoryGb: 0 })?.peakMemoryGb).toBe(0);
    expect(of({ genTps: 0, tokens: 0 }, { genTps: 100 })?.genTps).toBe(100);
    expect(of({ genTps: 0 }, { genTps: 0 })?.genTps).toBe(0);
  });

  it("averages failure kinds, an absent kind counting 0, and sums reasoning bodies", () => {
    const avg = averageCells([
      cell(6, { failureKinds: { wrong: 3 }, reasoningBodies: 2 }),
      cell(8, { failureKinds: { wrong: 1, loop: 1 } }),
    ]);
    expect(avg.failureKinds).toEqual({ wrong: 2, loop: 0.5 });
    expect(avg.reasoningBodies).toBe(2);
    expect(averageCells([cell(6), cell(8)])).not.toHaveProperty("reasoningBodies");
  });

  it("weighs a 1-sample run and a 3-sample run the same", () => {
    const avg = averageCells([cell(6, { samples: [1, 1] }), cell(8, { samples: [3, 3] })]);
    expect(avg).toMatchObject({ samples: [1, 3], passed: 7 });
  });

  it("spans the dates and unites versions, SHAs and sources, sorted", () => {
    const avg = averageCells([
      cell(6, {
        executedFrom: "2026-01-05T00:00:00.000Z",
        executedTo: "2026-01-06T00:00:00.000Z",
        runtimeVersions: ["v2"],
        gitShas: ["g2"],
        sourceAttempts: ["b9"],
      }),
      cell(8, { runtimeVersions: ["unknown", "v2"] }),
    ]);
    expect(avg).toMatchObject({
      executedFrom: "2026-01-01T00:00:00.000Z",
      executedTo: "2026-01-06T00:00:00.000Z",
      runtimeVersions: ["unknown", "v2"],
      gitShas: ["g1", "g2"],
      sourceAttempts: ["b1", "b9"],
    });
  });
});

describe("variationOf", () => {
  const run = (...values: number[]) =>
    values.map((value, i) => ({ scope: i < 2 ? ("core" as const) : ("stretch" as const), value }));
  it("sums each scope's item variances and counts its changed items", () => {
    expect(variationOf([run(0, 1, 1), run(1, 1, 1)])).toEqual({
      core: { variance: 0.5, changed: 1 },
      stretch: { variance: 0, changed: 0 },
    });
    // Three runs: values 0, 0.5, 1 have sample variance 0.25.
    expect(variationOf([run(0, 0), run(0.5, 0.5), run(1, 1)])).toEqual({
      core: { variance: 0.5, changed: 2 },
    });
  });
  it("gives an item with equal results exactly 0", () => {
    const third = run(1 / 3, 0.1);
    expect(variationOf([third, third, third])).toEqual({ core: { variance: 0, changed: 0 } });
  });
});
