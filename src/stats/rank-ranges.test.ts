import { describe, expect, it } from "vitest";
import { type RankEntry, rankRanges, tTwoSidedP } from "./rank-ranges.js";

const fam = (id: string, k: number[]): RankEntry => ({
  id,
  score: k.reduce((s, x) => s + x, 0) / (10 * k.length),
  clusters: new Map(k.map((y, i) => [`f${i}`, { n: 10, y }])),
});

describe("tTwoSidedP", () => {
  it("matches Student's t", () => {
    expect(tTwoSidedP(2.776, 4)).toBeCloseTo(0.05, 4);
    expect(tTwoSidedP(-2.042, 30)).toBeCloseTo(0.05, 4);
    expect(tTwoSidedP(3.5, 197)).toBeCloseTo(0.000575, 5);
    expect(tTwoSidedP(0, 10)).toBe(1);
  });
});

describe("rankRanges", () => {
  const field = [
    fam("a", [10, 10, 10, 10, 9]),
    fam("b", [10, 9, 10, 10, 9]),
    fam("c", [9, 10, 9, 10, 9]),
    fam("d", [2, 3, 1, 2, 3]),
    fam("e", [2, 2, 1, 3, 2]),
  ];
  it("gives each entry the ranks its clear wins and losses allow", () => {
    const r = rankRanges(field);
    for (const id of ["a", "b", "c"])
      expect(r.get(id)).toMatchObject({ lo: 1, hi: 3, wins: 2, losses: 0, field: 5 });
    for (const id of ["d", "e"])
      expect(r.get(id)).toMatchObject({ lo: 4, hi: 5, wins: 0, losses: 3 });
  });
  it("corrects for the number of pairs", () => {
    // p ≈ 0.02 alone: clear in a field of two, not after four equal entries add pairs.
    const x = fam("x", [9, 9, 8, 9, 7]);
    const y = fam("y", [8, 7, 5, 5, 6]);
    expect(rankRanges([x, y]).get("x")).toMatchObject({ lo: 1, hi: 1 });
    const crowd = ["p", "q", "r", "s"].map((id) => fam(id, [8, 8, 7, 7, 7]));
    expect(rankRanges([x, y, ...crowd]).get("x")?.wins).toBe(0);
  });
  it("steps the correction down after each clear pair", () => {
    // x–y (p ≈ 0.02) misses 5% / 3, but is clear once the two smaller p-values have cleared.
    const r = rankRanges([
      fam("x", [9, 9, 8, 9, 7]),
      fam("y", [8, 7, 5, 5, 6]),
      fam("z", [1, 0, 1, 0, 1]),
    ]);
    expect(r.get("x")).toMatchObject({ lo: 1, hi: 1 });
    expect(r.get("y")).toMatchObject({ lo: 2, hi: 2 });
    expect(r.get("z")).toMatchObject({ lo: 3, hi: 3 });
  });
  it("shares a position between equal scores", () => {
    const r = rankRanges([
      fam("a", [9, 9, 9, 9, 9]),
      fam("b", [9, 9, 9, 9, 9]),
      fam("c", [1, 2, 1, 2, 1]),
    ]);
    expect([..."abc"].map((id) => r.get(id)?.position)).toEqual([1, 1, 3]);
  });
  it("ignores differences that are only float noise", () => {
    const a = fam("a", [3, 3, 3, 3, 3]);
    const b = {
      ...a,
      id: "b",
      clusters: new Map([...a.clusters].map(([k, c]) => [k, { n: c.n, y: c.y + 1e-15 }])),
    };
    expect(rankRanges([a, b]).get("b")).toMatchObject({ lo: 1, hi: 2 });
  });
  it("separates a constant nonzero difference", () => {
    expect(
      rankRanges([fam("a", [9, 9, 9, 9, 9]), fam("b", [2, 2, 2, 2, 2])]).get("a"),
    ).toMatchObject({ lo: 1, hi: 1 });
  });
  it("leaves the whole field open below 5 shared families", () => {
    expect(rankRanges([fam("a", [10, 10, 10, 10]), fam("b", [0, 0, 0, 0])]).get("b")).toMatchObject(
      { lo: 1, hi: 2 },
    );
  });
  it("handles a field of one and an empty field", () => {
    expect(rankRanges([fam("a", [5, 5, 5, 5, 5])]).get("a")).toMatchObject({
      lo: 1,
      hi: 1,
      position: 1,
      field: 1,
    });
    expect(rankRanges([]).size).toBe(0);
  });
});
