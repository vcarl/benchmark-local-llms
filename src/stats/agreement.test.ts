import { describe, expect, it } from "vitest";
import { agreement, type RepeatedCell } from "./agreement.js";

const cell = (
  weight: number,
  items: number,
  passes: ReadonlyArray<number | null>,
  changed: number,
  variance = changed / 2,
): RepeatedCell => ({ weight, items, passes, variance, changed });

const NEMOTRON: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [1, 13, 1, 1, 0],
  [1, 10, 3, 5, 2],
  [1, 35, 12, 12, 6],
  [2, 26, 4, 5, 1],
  [0.5, 12, 3, 3, 0],
  [2, 26, 4, 7, 5],
  [1, 36, 7, 6, 1],
  [0.5, 12, 7, 8, 3],
  [1, 8, 2, 4, 2],
  [1, 13, 3, 4, 1],
  [1, 9, 2, 3, 3],
  [2, 29, 0, 1, 1],
  [1, 316, 214, 210, 22],
  [1, 12, 0, 1, 1],
  [1, 26, 8, 12, 4],
];

describe("agreement", () => {
  it("has nothing to compare with one run each", () => {
    const r = agreement([cell(1, 10, [5], 0, 0), cell(1, 20, [9], 0, 0)]);
    expect(r).toEqual({ runs: [1, 1], agree: true, widest: null });
  });

  it("returns an empty result when no cell is in scope", () => {
    expect(agreement([cell(0, 10, [5, 6], 2), cell(1, 0, [0, 0], 0)])).toEqual({
      runs: [0, 0],
      agree: true,
      widest: null,
    });
  });

  it("flags the Nemotron passes as different", () => {
    const r = agreement(NEMOTRON.map(([w, n, a, b, c]) => cell(w, n, [a, b], c)));
    expect(r.runs).toEqual([2, 2]);
    expect(r.agree).toBe(false);
    expect(r.widest?.a).toBeCloseTo(0.2138, 4);
    expect(r.widest?.b).toBeCloseTo(0.2875, 4);
    expect(r.widest?.suites).toBe(15);
  });

  it("accepts passes 0.4 points apart over 24 suites", () => {
    const r = agreement(Array.from({ length: 24 }, () => cell(1, 100, [89.4, 89.0], 2)));
    expect(r.agree).toBe(true);
  });

  it("compares a pair only on the suites that hold both", () => {
    const one = Array.from({ length: 24 }, () => cell(1, 50, [20], 0, 0));
    const r = agreement([...one, cell(1, 78, [56, 55], 17)]);
    expect(r.runs).toEqual([1, 2]);
    expect(r.agree).toBe(true);
    expect(r.widest?.suites).toBe(1);
  });

  it("does not test a pair with too few changed items", () => {
    const r = agreement([cell(1, 8, [3, 4], 1)]);
    expect(r.agree).toBe(true);
    expect(r.widest).toEqual({ a: 3 / 8, b: 4 / 8, suites: 1 });
  });

  it("names the far-off third pass", () => {
    const r = agreement(Array.from({ length: 10 }, () => cell(1, 100, [52, 50, 60], 30)));
    expect(r.agree).toBe(false);
    expect(r.widest).toEqual({ a: expect.closeTo(0.5, 6), b: expect.closeTo(0.6, 6), suites: 10 });
  });

  describe("three reruns of 24 suites, the second 2 points low, 8 other answers per suite changing", () => {
    const CHANGED = 2 + 8;
    // Each changed answer differs in one run of n: a variance of 1/n.
    const suites = (count: number, passes: ReadonlyArray<number | null>) =>
      Array.from({ length: count }, () =>
        cell(1, 100, passes, CHANGED, CHANGED / passes.filter((p) => p !== null).length),
      );

    it("disagrees when every suite holds the same runs", () => {
      const r = agreement(suites(24, [80, 78, 80]));
      expect(r).toMatchObject({ runs: [3, 3], agree: false, widest: { suites: 24 } });
      expect(r.widest?.a).toBeCloseTo(0.8, 6);
      expect(r.widest?.b).toBeCloseTo(0.78, 6);
    });

    it("disagrees when the older run counts in only 8 suites", () => {
      const r = agreement([...suites(16, [null, 80, 78, 80]), ...suites(8, [80, 80, 78, 80])]);
      expect(r).toMatchObject({ runs: [3, 4], agree: false, widest: { suites: 24 } });
      expect(r.widest?.a).toBeCloseTo(0.8, 6);
      expect(r.widest?.b).toBeCloseTo(0.78, 6);
    });

    it("misses it when 16 suites leave out the slot of the older run: the caller must keep it", () => {
      expect(agreement([...suites(16, [80, 78, 80]), ...suites(8, [80, 80, 78, 80])]).agree).toBe(
        true,
      );
    });
  });

  it("never returns NaN when the noise is 0", () => {
    const same = agreement([cell(1, 100, [10, 10], 5, 0)]);
    expect(same.agree).toBe(true);
    const apart = agreement([cell(1, 100, [10, 12], 5, 0)]);
    expect(apart.agree).toBe(false);
    expect(apart.widest?.b).toBeCloseTo(0.12, 6);
  });
});
