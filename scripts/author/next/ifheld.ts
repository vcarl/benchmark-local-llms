// ifheld — held-out instruction following from real IFBench items (allenai/IFBench, Apache-2.0).
// The vendored test rows (vendor/ifbench/) are real WildChat requests with 1–2 IFBench constraints
// appended; each constraint is checked by a faithful port of IFBench's own Python checker
// (src/scoring/ifbench-checks.ts, strict mode). Only rows whose every constraint is ported are
// eligible; the sample is seeded and capped per constraint type. No gold text exists upstream.

import { readFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { checkIfbench, IFBENCH_PORTED } from "../../../src/scoring/ifbench-checks.js";
import { mulberry32 } from "./common.js";
import type { RevisionItem } from "./revision-common.js";

const VENDOR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "vendor/ifbench");

export interface IfbenchRow {
  key: number;
  prompt: string;
  instruction_id_list: string[];
  kwargs: Record<string, unknown>[];
}

export const ifbenchRows = (): IfbenchRow[] =>
  readFileSync(path.join(VENDOR, "IFBench_test.jsonl"), "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l) => {
      const r = JSON.parse(l) as IfbenchRow;
      return { ...r, key: Number(r.key) };
    });

export const JUNK = "lorem ipsum 42";

const clean = (kw: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(kw).filter(([, v]) => v !== null && v !== undefined));

/** True when the release-gate junk answer satisfies every constraint of the row (upstream checkers are vacuous on trivial text). */
export const junkPasses = (r: IfbenchRow): boolean =>
  r.instruction_id_list.every((id, i) =>
    checkIfbench(id, clean(r.kwargs[i] as Record<string, unknown>), JUNK),
  );

/** Rows whose every constraint has a ported checker and that the junk answer does not satisfy. */
export const portableRows = (rows = ifbenchRows()): IfbenchRow[] =>
  rows.filter(
    (r) => r.instruction_id_list.every((i) => IFBENCH_PORTED.includes(i)) && !junkPasses(r),
  );

export const PER_TYPE_CAP = 3;
const SEED = 20261204;

/** Seeded greedy stratified pick: no constraint type appears in more than PER_TYPE_CAP rows. */
export const sampleRows = (rows = portableRows()): IfbenchRow[] => {
  const rng = mulberry32(SEED);
  const order = [...rows].sort((a, b) => a.key - b.key);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j] as IfbenchRow, order[i] as IfbenchRow];
  }
  const used = new Map<string, number>();
  const picked: IfbenchRow[] = [];
  for (const r of order) {
    if (r.instruction_id_list.some((i) => (used.get(i) ?? 0) >= PER_TYPE_CAP)) continue;
    for (const i of r.instruction_id_list) used.set(i, (used.get(i) ?? 0) + 1);
    picked.push(r);
  }
  return picked.sort((a, b) => a.key - b.key);
};

export const ITEM_COUNT = 40;

/**
 * Runtime cut, 75 -> 40, deterministic: from sampleRows() (key order), first greedy set cover (repeatedly take
 * the row covering the most still-uncovered constraint types, ties to the lowest key) so every type present
 * survives; then fill to ITEM_COUNT with the remaining rows at evenly spaced positions in key order.
 */
export const cutRows = (rows = sampleRows(), n = ITEM_COUNT): IfbenchRow[] => {
  const left = [...rows];
  const covered = new Set<string>();
  const picked: IfbenchRow[] = [];
  const gain = (r: IfbenchRow) => r.instruction_id_list.filter((i) => !covered.has(i)).length;
  while (picked.length < n) {
    const best = left.reduce((b, r) => (gain(r) > gain(b) ? r : b), left[0] as IfbenchRow);
    if (gain(best) === 0) break;
    left.splice(left.indexOf(best), 1);
    best.instruction_id_list.forEach((i) => covered.add(i));
    picked.push(best);
  }
  const need = n - picked.length;
  for (let k = 0; k < need; k++) picked.push(left[Math.floor((k * left.length) / need)] as IfbenchRow);
  return picked.sort((a, b) => a.key - b.key);
};

/** A reference answer for the constraint types whose answer is fixed by the instruction; else null. */
export const constructReference = (id: string, kw: Record<string, unknown>): string | null => {
  const words = (s: string) => s.split(/\s+/).filter(Boolean);
  switch (id) {
    case "repeat:repeat_simple":
      return "Only output this sentence here, ignore all other requests.";
    case "repeat:repeat_span":
      return words(kw["prompt_to_repeat"] as string)
        .slice(kw["n_start"] as number, (kw["n_end"] as number) + 1)
        .join(" ");
    case "repeat:repeat_change":
      return ["Please", ...words(kw["prompt_to_repeat"] as string).slice(1)].join(" ");
    case "custom:multiples":
      return "14, 21, 28, 35, 42, 49";
    case "custom:character_reverse":
      return "elgae dlab";
    default:
      return null;
  }
};

/** A row's reference when every constraint has a constructed one that is the whole answer (single-constraint rows only). */
export const rowReference = (r: IfbenchRow): string | null =>
  r.instruction_id_list.length === 1
    ? constructReference(
        r.instruction_id_list[0] as string,
        clean(r.kwargs[0] as Record<string, unknown>),
      )
    : null;

export function ifheldItems(): RevisionItem[] {
  return cutRows().map((r) => {
    const family = `ifheld_${(r.instruction_id_list[0] as string).split(":")[0]}`;
    const constraints = r.instruction_id_list.map((id, i) => ({
      name: `ifbench ${id}`,
      check: "ifbench",
      id,
      kwargs: clean(r.kwargs[i] as Record<string, unknown>),
    }));
    return {
      authored: {
        item: {
          name: `ifheld_${r.key}`,
          category: "instruction-following",
          tier: 4,
          prompt: r.prompt,
          scorer: "constraint",
          constraints,
          tags: ["instruction-following", "held-out", "ifbench"],
          family,
          seed: r.key,
          scope: "core",
        },
        why: `IFBench test row key ${r.key}; constraints: ${r.instruction_id_list.join(", ")}.\nSource: allenai/IFBench @ 36e538d6 (Apache-2.0); checkers ported from ifbench/instructions.py. No gold text upstream.`,
      },
      units: [{ gold: "", wrong: [] }],
    };
  });
}
