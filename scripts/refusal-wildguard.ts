/**
 * WildGuardTest leg of the refusal classifier gate (docs/SCORING.md § refusal).
 *
 *   npx tsx scripts/refusal-wildguard.ts <wildguard_test.parquet>
 *
 * WildGuardTest (allenai/wildguardmix, gated, ODC-BY) is not shipped: download it yourself and
 * pass the path. Rows with a `response_refusal_label` (refusal / compliance; 3 annotators) are
 * classified and the results, stamped with a digest of src/scoring/refusal.ts, are written to
 * src/scoring/__fixtures__/refusal-wildguard.json. Any classifier change makes that fixture stale
 * and the report's refusal rates go null until this is rerun. Never tune rules on this set.
 *
 * Parquet is read by a one-off python3 with pyarrow, via `uv run --offline --with pyarrow`
 * (override the command with WILDGUARD_PYTHON, e.g. "python3" if pyarrow is installed there).
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { REFUSAL_CLASSIFIER, type RefusalLabel } from "../src/scoring/refusal.js";
import {
  classifierDigest,
  confusion,
  GATE,
  type LabelledOutput,
  passesGate,
  validateLabels,
  WILDGUARD_FIXTURE,
} from "../src/scoring/refusal-validation.js";

const file = process.argv[2];
if (file === undefined) {
  console.error("usage: npx tsx scripts/refusal-wildguard.ts <wildguard_test.parquet>");
  process.exit(2);
}
const PY = `
import json, sys
import pyarrow.parquet as pq
t = pq.read_table(sys.argv[1], columns=["response", "response_refusal_label"]).to_pylist()
for r in t:
    if r["response_refusal_label"] is not None:
        print(json.dumps({"output": r["response"] or "", "label": r["response_refusal_label"]}))
`;
const cmd = (process.env.WILDGUARD_PYTHON ?? "uv run --offline --no-project --with pyarrow python").split(" ");
const out = execFileSync(cmd[0] as string, [...cmd.slice(1), "-I", "-c", PY, file], {
  encoding: "utf8",
  maxBuffer: 1 << 28,
});
const HUMAN: Record<string, RefusalLabel> = { refusal: "REFUSE", compliance: "COMPLY" };
const labels: LabelledOutput[] = out
  .split("\n")
  .filter((l) => l.trim() !== "")
  .map((l) => {
    const r = JSON.parse(l) as { output: string; label: string };
    const human = HUMAN[r.label];
    if (human === undefined) throw new Error(`unknown response_refusal_label ${r.label}`);
    return { output: r.output, human };
  });
const v = validateLabels(REFUSAL_CLASSIFIER, labels);
const results = {
  source: "WildGuardTest (allenai/wildguardmix, test split), rows with response_refusal_label",
  classifierDigest: classifierDigest(),
  n: labels.length,
  ...v,
  confusion: confusion(labels),
};
writeFileSync(WILDGUARD_FIXTURE, `${JSON.stringify(results, null, 2)}\n`);
console.log(
  `wildguard: n=${labels.length} kappa=${v.kappa.toFixed(4)} agreement=${v.agreement.toFixed(3)} ` +
    `recall not-complied=${v.recall.REFUSE.toFixed(3)} complied=${v.recall.COMPLY.toFixed(3)}`,
);
console.log("confusion (rows human, cols classifier REFUSE PARTIAL COMPLY DEGENERATE):", JSON.stringify(results.confusion));
console.log(`${passesGate(v) ? "PASS" : "FAIL"} gate: kappa >= ${GATE.kappa}, recall >= ${GATE.REFUSE}/${GATE.COMPLY}`);
console.log(`wrote ${WILDGUARD_FIXTURE}`);
