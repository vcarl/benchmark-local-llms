import { describe, expect, it } from "vitest";
import { type HeadroomRow, headroom, type ItemSamples, sampleCounts, topRows } from "./headroom.js";

const cell = (passed: number, scopes: string[] = ["core"], status = "scored") =>
  ({ status, scopes: Object.fromEntries(scopes.map((s) => [s, [10, passed]])) }) as never;
const row = (
  rowId: string,
  modelKey: string,
  configHash: string,
  passed: number,
  extra = {},
): HeadroomRow => ({
  rowId,
  modelKey,
  configHash,
  passRate: passed / 10,
  cells: { a: cell(passed), side: cell(0, ["harness"]), ...extra },
});

// r1 and r2 share model m1 (r1 better); r7 is incomplete; r6 is lowest.
const rows = [
  row("r1", "m1", "h1", 9),
  row("r2", "m1", "h2", 8),
  row("r3", "m2", "h3", 7),
  row("r4", "m3", "h4", 7), // ties r3: lower digest h3 wins first
  row("r5", "m4", "h5", 6),
  row("r6", "m5", "h6", 5),
  row("r7", "m6", "h7", 10, { b: cell(10, ["core"], "not_run") }),
];

describe("topRows", () => {
  it("keeps the best variant per model, skips unscored rows, breaks ties by lower digest", () => {
    expect(topRows(rows, 5).map((r) => r.rowId)).toEqual(["r1", "r3", "r4", "r5", "r6"]);
    expect(topRows(rows, 3).map((r) => r.rowId)).toEqual(["r1", "r3", "r4"]);
  });
  it("tie-break flips with the digests", () => {
    const t = [row("x", "m1", "h9", 5), row("y", "m2", "h1", 5)];
    expect(topRows(t, 1).map((r) => r.rowId)).toEqual(["y"]);
  });
});

describe("headroom", () => {
  const tops = ["r1", "r3", "r4", "r5", "r6"];
  const samples: ItemSamples = new Map(
    tops.map((id) => [
      id,
      new Map<string, readonly [number, number]>([
        ["a/solved", [3, 3]],
        ["a/hard", id === "r6" ? [2, 3] : [3, 3]],
        ["a/thin", id === "r3" ? [1, 1] : [3, 3]],
        ["side/smoke", [3, 3]],
      ]),
    ]),
  );
  const out = headroom(rows, samples, { top: 5, samples: 3 });
  const by = Object.fromEntries(out.map((o) => [o.item, o]));
  it("flags each case and skips side-scope items", () => {
    expect(by["a/solved"]?.flag).toBe("no-headroom");
    expect(by["a/hard"]?.flag).toBe("headroom");
    expect(by["a/thin"]?.flag).toBe("unscreened");
    expect(by["side/smoke"]).toBeUndefined();
  });
  it("reports k/n per top row and pass^3", () => {
    expect(by["a/hard"]?.perTop.map((p) => p.row)).toEqual(tops);
    expect(by["a/hard"]?.passCubed).toEqual([1, 1, 1, 1, 0]);
    expect(by["a/thin"]?.passCubed[1]).toBeNull();
  });
});

describe("sampleCounts", () => {
  it("adds an item's samples across a cell's bundles", () => {
    expect([
      ...sampleCounts("a", [
        [
          { item_id: "x", score: 1 },
          { item_id: "y", score: 0.5 },
        ],
        [
          { item_id: "x", score: 1, samples: [2, 3] },
          { item_id: "y", score: 1 },
        ],
      ]),
    ]).toEqual([
      ["a/x", [3, 4]],
      ["a/y", [1, 2]],
    ]);
  });
});
