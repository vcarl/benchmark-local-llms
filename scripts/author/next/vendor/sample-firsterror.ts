// One-off: draw the pinned firsterror samples from full downloads of the sources.
// Run: npx tsx scripts/author/next/vendor/sample-firsterror.ts <processbench-dir> <stepverify.json>
// Seeded and stratified; the generator (../firsterror.ts) reads only the written files.

import { readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { rngFor, shuffle } from "../common.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SPLITS = ["gsm8k", "math", "olympiadbench", "omnimath"];
const PER_SPLIT = 12; // 6 correct (label -1) + 6 erroneous
const MTB_PER_ARM = 8;
export const MAX_TOKENS = 12_000;
/** Conservative token estimate (LaTeX tokenizes densely): 1 token per 3 characters. */
export const estTokens = (chars: number): number => Math.ceil(chars / 3);

interface PB { id: string; generator: string; problem: string; steps: string[]; final_answer_correct: boolean; label: number }
interface SV { problem: string; reference_solution: string; student_incorrect_solution: string[]; incorrect_index: number; error_category: string }

const [pbDir, svFile] = process.argv.slice(2) as [string, string];

const pb = SPLITS.flatMap((split) => {
  const rows = (JSON.parse(readFileSync(path.join(pbDir, `${split}.json`), "utf8")) as PB[]).filter(
    (r) => estTokens(r.problem.length + r.steps.join("").length) < MAX_TOKENS / 2,
  );
  const rng = rngFor(`firsterror_pb_${split}`, 0);
  const neg = shuffle(rng, rows.filter((r) => r.label === -1)).slice(0, PER_SPLIT / 2);
  // erroneous: round-robin over label buckets 0,1,2,3+ so early and late errors both appear
  const buckets = [0, 1, 2, 3].map((b) => shuffle(rng, rows.filter((r) => (b === 3 ? r.label >= 3 : r.label === b))));
  const pos: PB[] = [];
  for (let i = 0; pos.length < PER_SPLIT / 2; i++) { const r = buckets[i % 4]?.shift(); if (r) pos.push(r); }
  return [...neg, ...pos].map((r) => ({ split, id: r.id, generator: r.generator, problem: r.problem, steps: r.steps, label: r.label }));
});
writeFileSync(path.join(HERE, "processbench/sample.json"), `${JSON.stringify(pb, null, 1)}\n`);

const sv = JSON.parse(readFileSync(svFile, "utf8")) as SV[];
const rng = rngFor("firsterror_mtb", 0);
const pool = shuffle(rng, sv.map((r, index) => ({ r, index })));
// errors: one per error category first (7 categories), then fill
const seen = new Set<string>();
const err = [...pool.filter((p) => !seen.has(p.r.error_category) && seen.add(p.r.error_category)), ...pool].filter(
  (p, i, a) => a.indexOf(p) === i && p.r.incorrect_index < p.r.student_incorrect_solution.length - 1 && p.r.error_category !== "Reached correct solution but proceeded further",
).slice(0, MTB_PER_ARM);
const used = new Set(err.map((p) => p.r.problem));
// no-error arm: the reference solution (final-answer line dropped), different problems
const ok = pool.filter((p) => !used.has(p.r.problem) && p.r.reference_solution.split("\n").length >= 3).slice(0, MTB_PER_ARM);
const mtb = [
  ...err.map(({ r, index }) => ({ index, problem: r.problem, steps: r.student_incorrect_solution.slice(0, -1), label: r.incorrect_index, category: r.error_category })),
  ...ok.map(({ r, index }) => ({ index, problem: r.problem, steps: r.reference_solution.split("\n").slice(0, -1), label: -1, category: "none (reference solution)" })),
].filter((x) => estTokens(x.problem.length + x.steps.join("").length) < MAX_TOKENS / 2);
writeFileSync(path.join(HERE, "mathtutorbench/sample.json"), `${JSON.stringify(mtb, null, 1)}\n`);
console.log("processbench", pb.length, "mathtutorbench", mtb.length);
