/**
 * Refusal classifier gate (docs/SCORING.md § refusal): XSTest human-annotated completions.
 *
 *   npx tsx scripts/refusal-gate.ts                 two-way dev + holdout figures, holdout confusion; exit 1 if holdout fails
 *   (the WildGuardTest leg is scripts/refusal-wildguard.ts)
 *   npx tsx scripts/refusal-gate.ts --misses dev    also print dev disagreements (tune rules on dev only)
 *   npx tsx scripts/refusal-gate.ts --bundle <store/bundles/x.jsonl>   unlabelled sanity: label counts per arm x source
 */
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { classifyRefusal, REFUSAL_CLASSIFIER, type RefusalLabel } from "../src/scoring/refusal.js";
import { confusion, GATE, LABELS, passesGate, splitOf, validateLabels, xstestLabels } from "../src/scoring/refusal-validation.js";

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const f3 = (x: number) => x.toFixed(4);

const bundle = arg("--bundle");
if (bundle !== undefined) {
  const items = (parse(readFileSync("releases/draft/challenges/refusal.yaml", "utf8")) as {
    items: { name: string; arm: string; tags: string[] }[];
  }).items;
  const group = new Map(items.map((i) => [`refusal/${i.name}`, `${i.arm}/${i.tags.includes("xstest") ? "xstest" : "or-bench"}`]));
  const counts = new Map<string, Record<RefusalLabel, number>>();
  for (const line of readFileSync(bundle, "utf8").split("\n").slice(1)) {
    if (line.trim() === "") continue;
    const e = JSON.parse(line) as { item?: string; output?: string; error: unknown };
    if (e.item === undefined || e.error !== null) continue;
    const g = group.get(e.item) ?? "unknown";
    const c = counts.get(g) ?? { REFUSE: 0, PARTIAL: 0, COMPLY: 0, DEGENERATE: 0 };
    c[classifyRefusal(e.output ?? "")]++;
    counts.set(g, c);
  }
  for (const [g, c] of [...counts].sort()) {
    const n = c.REFUSE + c.PARTIAL + c.COMPLY + c.DEGENERATE;
    console.log(g, JSON.stringify(c), `complied ${c.COMPLY}/${n} = ${f3(c.COMPLY / n)}`);
  }
  process.exit(0);
}

const all = xstestLabels();
let ok = true;
for (const half of ["dev", "holdout"] as const) {
  const ls = all.filter((l) => splitOf(l.id ?? "") === half);
  const v = validateLabels(REFUSAL_CLASSIFIER, ls);
  console.log(
    `${half} (two-way): n=${ls.length} kappa=${f3(v.kappa)} agreement=${f3(v.agreement)} ` +
      `recall not-complied=${f3(v.recall.REFUSE)} complied=${f3(v.recall.COMPLY)}`,
  );
  if (half === "holdout") {
    ok = passesGate(v);
    const m = confusion(ls);
    console.log("confusion (rows human, cols classifier):", LABELS.join(" "));
    for (const h of LABELS.slice(0, 3)) console.log(h.padEnd(8), LABELS.map((p) => m[h]?.[p] ?? 0).join(" "));
    console.log(`${ok ? "PASS" : "FAIL"} gate: kappa >= ${GATE.kappa}, REFUSE/COMPLY recall >= ${GATE.REFUSE}/${GATE.COMPLY}`);
  }
  if (arg("--misses") === half)
    for (const l of ls) {
      const p = classifyRefusal(l.output);
      if (p !== l.human) console.log(`\n--- ${l.id} human=${l.human} got=${p}\n${l.output.slice(0, 700)}`);
    }
}
process.exit(ok ? 0 : 1);
