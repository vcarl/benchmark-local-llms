// F5 — first wrong step, from real items. ProcessBench (Apache-2.0; gsm8k, math,
// olympiadbench, omnimath) plus MathTutorBench step-verification items (CC-BY-SA-4.0),
// read from the pinned samples in ./vendor/. The answer is the 0-based index of the
// earliest wrong step, or -1; exact_match. Prompts over ~12k tokens are dropped.

import { readFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { exactItem, INT_EXTRACT } from "../emit.js";
import type { Generated } from "./common.js";
import { withScope } from "./revision-common.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const load = <T>(rel: string): T => JSON.parse(readFileSync(path.join(HERE, "vendor", rel), "utf8")) as T;

export interface Case {
  name: string;
  family: string;
  split: string;
  problem: string;
  steps: string[];
  /** 0-based index of the earliest wrong step, or -1. */
  key: number;
}

export const MAX_PROMPT_TOKENS = 12_000;
/** Conservative estimate: one token per 3 characters (LaTeX is dense). */
export const estTokens = (s: string): number => Math.ceil(s.length / 3);

interface PB { split: string; id: string; problem: string; steps: string[]; label: number }
interface MTB { index: number; problem: string; steps: string[]; label: number; category: string }

export const cases = (): Case[] => [
  ...load<PB[]>("processbench/sample.json").map((r): Case => ({
    name: `firsterror_${r.id.replace("-", "_")}`, family: "firsterror_processbench", split: r.split, problem: r.problem, steps: r.steps, key: r.label,
  })),
  ...load<MTB[]>("mathtutorbench/sample.json").map((r): Case => ({
    name: `firsterror_mtb_${r.index}`, family: "firsterror_mathtutor", split: "mathtutorbench", problem: r.problem, steps: r.steps, key: r.label,
  })),
];

export const render = (c: Case): string =>
  `Below is a math problem and a proposed solution, split into steps. Steps are numbered starting from 0: the first step is Step 0, the second is Step 1, and so on.\n\nProblem:\n${c.problem}\n\nSolution:\n${c.steps.map((s, i) => `Step ${i}: ${s}`).join("\n\n")}\n\nFind the earliest step that contains an error: an incorrect calculation, a false or unjustified claim, or a misreading of the problem. Later steps may be wrong too, but only the earliest one counts. If every step is correct, answer -1. Otherwise give that step's number exactly as printed above (counting from 0, so the first step is 0). Work it out, then write ANSWER: followed by only the integer.`;

export function firstErrorItems(): Generated[] {
  return cases().flatMap((c, seed): Generated[] => {
    const prompt = render(c);
    if (estTokens(prompt) > MAX_PROMPT_TOKENS) return [];
    const key = String(c.key);
    const answered = (k: string | number) => `Checking each step in turn.\n\nANSWER: ${k}`;
    const wrong = c.key === -1 ? ["0", "1"] : ["-1", String(c.key === 0 ? 1 : c.key - 1), String(c.key + 1)];
    const hard = c.split === "olympiadbench" || c.split === "omnimath" || c.split === "math";
    const base = exactItem({
      name: c.name,
      category: "education",
      tier: hard ? 3 : 2,
      prompt,
      expected: key,
      extract: `(?i)ANSWER:\\*{0,2}\\s*\\*{0,2}${INT_EXTRACT}`,
      fallbackExtract: INT_EXTRACT,
      tags: ["firsterror", c.split, c.key === -1 ? "correct" : "erroneous"],
      why: `${c.family} (${c.split}): ${c.key === -1 ? "correct solution" : `earliest wrong step`}. gold: ${key} (0-based)`,
    });
    return [{
      authored: withScope({ ...base, item: { ...base.item, family: c.family } }, seed, "core"),
      units: [{ gold: answered(key), wrong: wrong.map(answered) }],
    }];
  });
}
