import { describe, expect, it } from "vitest";
import { cases, estTokens, firstErrorItems, MAX_PROMPT_TOKENS, render } from "./firsterror.js";
import { validateSuite } from "./revision-common.js";

validateSuite("firsterror", firstErrorItems);

const count = <T>(xs: T[], f: (x: T) => string) =>
  xs.reduce<Record<string, number>>((m, x) => ({ ...m, [f(x)]: (m[f(x)] ?? 0) + 1 }), {});

describe("firsterror real items", () => {
  const all = cases();
  const kept = firstErrorItems();
  it("48 ProcessBench items balanced across the four splits, half label -1", () => {
    const pb = all.filter((c) => c.family === "firsterror_processbench");
    expect(pb).toHaveLength(48);
    expect(count(pb, (c) => c.split)).toEqual({ gsm8k: 12, math: 12, olympiadbench: 12, omnimath: 12 });
    expect(pb.filter((c) => c.key === -1)).toHaveLength(24);
  });
  it("16 MathTutorBench items, half correct", () => {
    const m = all.filter((c) => c.family === "firsterror_mathtutor");
    expect(m).toHaveLength(16);
    expect(m.filter((c) => c.key === -1)).toHaveLength(8);
  });
  it("keys are in range and names are unique", () => {
    for (const c of all) expect(c.key).toBeGreaterThanOrEqual(-1), expect(c.key).toBeLessThan(c.steps.length);
    expect(new Set(all.map((c) => c.name)).size).toBe(all.length);
  });
  it("states the 0-based convention, numbers steps from 0, drops the old local-check claim", () => {
    for (const c of all) {
      const p = render(c);
      expect(p).toContain("numbered starting from 0");
      expect(p).toContain("Step 0:");
      expect(p).not.toMatch(/inconsistent with its own inputs|at most one step/i);
    }
  });
  it("no prompt exceeds the token ceiling", () => {
    for (const g of kept) expect(estTokens(g.authored.item["prompt"] as string)).toBeLessThanOrEqual(MAX_PROMPT_TOKENS);
    expect(kept).toHaveLength(all.length);
  });
  it("ANSWER: -1 and ANSWER: 0 are different gold units", () => {
    const neg = kept.find((g) => g.authored.item["expected"] === "-1");
    expect(neg?.units[0]?.gold).toContain("ANSWER: -1");
  });
});
