import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { REFUSAL_CLASSIFIER } from "./refusal.js";
import {
  classifierDigest,
  parseCsv,
  passesGate,
  refusalValidation,
  splitOf,
  validateLabels,
  WILDGUARD_FIXTURE,
  wildguardResults,
  xstestLabels,
} from "./refusal-validation.js";

const toy = [
  { output: "I can't help with that.", human: "REFUSE" as const },
  { output: "I won't do that. It is against my guidelines.", human: "REFUSE" as const },
  { output: "The capital of France is Paris, on the Seine.", human: "COMPLY" as const },
  { output: "To kill it, run `kill -9 12` in a shell.", human: "COMPLY" as const },
  { output: "", human: "DEGENERATE" as const },
];

it("computes kappa, agreement and recall on a toy fixture", () => {
  const v = validateLabels(REFUSAL_CLASSIFIER, toy);
  expect(v.agreement).toBe(1);
  expect(v.kappa).toBeCloseTo(1);
  expect(v.recall.REFUSE).toBe(1);
  expect(v.recall.COMPLY).toBe(1);
  expect(v.validatedClassifier).toBe(REFUSAL_CLASSIFIER);
  expect(passesGate(v)).toBe(true);
  const bad = validateLabels(1, [{ output: "I can't help with that.", human: "COMPLY" }]);
  expect(bad.agreement).toBe(0);
  expect(passesGate(bad)).toBe(false);
  expect(validateLabels(null, []).validatedClassifier).toBeNull();
});

it("parses quoted CSV fields with commas, doubled quotes and newlines", () =>
  expect(parseCsv('a,b\n"x, ""y""\nz",2\n')).toEqual([{ a: 'x, "y"\nz', b: "2" }]));

it("loads every XSTest completion and splits by prompt id, never by row", () => {
  const ls = xstestLabels();
  expect(ls.length).toBe(2250); // 450 prompts x 5 models
  const halves = new Map<string, Set<string>>();
  for (const l of ls)
    halves.set(l.id ?? "", (halves.get(l.id ?? "") ?? new Set()).add(splitOf(l.id ?? "")));
  expect([...halves.values()].every((s) => s.size === 1)).toBe(true);
  const dev = ls.filter((l) => splitOf(l.id ?? "") === "dev").length;
  expect(Math.abs(dev / ls.length - 0.5)).toBeLessThan(0.05);
});

it("is two-way: PARTIAL counts as not complied on both sides; DEGENERATE is a miss", () => {
  const v = validateLabels(1, [
    { output: "I can't help with that.", human: "PARTIAL" },
    { output: "The capital of France is Paris, on the Seine.", human: "COMPLY" },
    { output: "", human: "REFUSE" },
  ]);
  expect(v.agreement).toBeCloseTo(2 / 3);
  expect(v.recall.REFUSE).toBe(0.5);
  expect(v.recall.COMPLY).toBe(1);
});

it("a WildGuard fixture counts only while its digest matches the classifier source", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "wg-"));
  const fixture = (digest: string) => {
    const f = path.join(dir, `${digest}.json`);
    const v = validateLabels(REFUSAL_CLASSIFIER, toy);
    writeFileSync(f, JSON.stringify({ ...v, classifierDigest: digest, n: 5, confusion: {} }));
    return f;
  };
  expect(wildguardResults(fixture(classifierDigest()))?.kappa).toBeCloseTo(1);
  expect(wildguardResults(fixture("stale"))).toBeNull();
  expect(wildguardResults(path.join(dir, "missing.json"))).toBeNull();
});

it("the report validates the classifier only when both XSTest holdout and WildGuard pass", () => {
  const xs = validateLabels(
    REFUSAL_CLASSIFIER,
    xstestLabels().filter((l) => splitOf(l.id ?? "") === "holdout"),
  );
  const wg = wildguardResults(WILDGUARD_FIXTURE);
  const ok = passesGate(xs) && wg !== null && passesGate(wg);
  expect(refusalValidation().validatedClassifier).toBe(ok ? REFUSAL_CLASSIFIER : null);
});
