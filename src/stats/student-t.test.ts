import { describe, expect, it } from "vitest";
import { tCrit, tTwoSidedP } from "./student-t.js";

describe("tTwoSidedP", () => {
  it("matches the closed forms at 1 and 2 degrees of freedom", () => {
    expect(tTwoSidedP(1, 1)).toBeCloseTo(0.5, 12);
    expect(tTwoSidedP(3, 2)).toBeCloseTo(1 - 3 / Math.sqrt(11), 12);
  });

  it("matches published values, odd and even, whichever the sign", () => {
    expect(tTwoSidedP(2.776, 4)).toBeCloseTo(0.05, 4);
    expect(tTwoSidedP(-2.042, 30)).toBeCloseTo(0.05, 4);
    expect(tTwoSidedP(3.5, 197)).toBeCloseTo(0.000575, 5);
  });

  it("is 1 at 0 and never negative far out", () => {
    expect(tTwoSidedP(0, 10)).toBe(1);
    expect(tTwoSidedP(50, 197)).toBeGreaterThanOrEqual(0);
    expect(tTwoSidedP(50, 197)).toBeLessThan(1e-12);
  });
});

describe("tCrit", () => {
  it("matches the published 95% values, tending to 1.96", () => {
    const published = {
      1: 12.706,
      2: 4.303,
      3: 3.182,
      4: 2.776,
      5: 2.571,
      10: 2.228,
      30: 2.042,
      60: 2.0,
      120: 1.98,
    };
    for (const [df, t] of Object.entries(published)) expect(tCrit(Number(df))).toBeCloseTo(t, 3);
    expect(tCrit(100_000)).toBeCloseTo(1.96, 3);
  });
});
