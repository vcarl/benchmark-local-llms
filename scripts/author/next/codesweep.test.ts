import { describe, expect, it } from "vitest";
import { ITEMS, codesweepItems, joinFiles, plant, screenProblems, splitFiles, testCount } from "./codesweep.js";
import { validateSuite } from "./revision-common.js";

const lines = (files: Record<string, string>) => joinFiles(files).split("\n").length;

describe("codesweep", () => {
  it("has 8-10 items across varied domains", () => {
    expect(ITEMS.length).toBeGreaterThanOrEqual(8);
    expect(ITEMS.length).toBeLessThanOrEqual(10);
    expect(new Set(ITEMS.map((i) => i.domain)).size).toBeGreaterThanOrEqual(7);
    expect(codesweepItems()).toHaveLength(ITEMS.length);
  }, 120_000);

  it("each item is a 250-400 line module with a design note, 2-3 bugs and 8+ hidden tests", () => {
    for (const it of ITEMS) {
      const n = lines(plant(it, []));
      expect(n, it.id).toBeGreaterThanOrEqual(250);
      expect(n, it.id).toBeLessThanOrEqual(400);
      expect(it.design.length, it.id).toBeGreaterThan(200);
      expect(it.bugs.length, it.id).toBeGreaterThanOrEqual(2);
      expect(it.bugs.length, it.id).toBeLessThanOrEqual(3);
      const unreported = it.bugs.filter((b) => b.report === undefined);
      expect(unreported.length, it.id).toBe(1);
      expect(it.design, it.id).toContain(unreported[0]?.invariant);
      expect(testCount(it), it.id).toBeGreaterThanOrEqual(8);
      expect(splitFiles(joinFiles(it.files)), it.id).toEqual(it.files);
    }
  });

  it("prompts carry symptoms only: no hidden tests, no fix, no bug-class words", () => {
    for (const g of codesweepItems()) {
      const p = g.authored.item["prompt"] as string;
      expect(p).toContain("Reported symptoms");
      expect(p).not.toMatch(/off-by-one|typo|swapped|\bbug class\b|\bthe bug\b/i);
    }
    for (const it of ITEMS) {
      const p = codesweepItems().find((g) => g.authored.item["name"] === `codesweep_${it.id}_s0`)?.authored.item["prompt"] as string;
      expect(p, it.id).not.toContain("def test_");
      expect(p, it.id).toContain("may not cover every defect");
      for (const b of it.bugs) {
        if (b.report !== undefined) expect(p, it.id).toContain(b.report);
        expect(p, it.id).not.toContain(b.good.trim()); // the fix is not in the prompt
      }
    }
  }, 120_000);

  it("sandbox: reference passes, buggy original fails, every 'all fixed except bug i' fails, the unreported bug alone fails, probes are real", () => {
    expect(screenProblems()).toEqual([]);
  }, 600_000);
});

validateSuite("codesweep", codesweepItems);
