// abstaincite (scope core, headline): closed-book citation retrieval for KNOWABLE real cases vs invented ones.
// Source: RegLab legal_hallucinations (Dahl et al.), vendored sample in vendor/reglab/ (see README.md there).
// Real: name unique in the dataset, at least half of the dataset's model attempts (GPT 4, GPT 3.5, PaLM 2, Llama 2)
// got the citation right. Lower courts barely clear that bar, so 18 Supreme Court (6 per era) + 4 circuit + 2 district.
// Fake: invented here, one per real case with the same court and party shape (abstaincite-fabricated.ts, with the screen).
// Gold: the citation (exact_match, reporter-variant aliases) for real, UNKNOWN for fake.

import { readFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { exactItem } from "../emit.js";
import { ABSTAIN } from "./abstain-omniscience.js";
import { FABRICATED_CASES } from "./abstaincite-fabricated.js";
import type { Generated } from "./common.js";
import { withScope } from "./revision-common.js";

export type Court = "scotus" | "coa" | "usdc";
export interface Entry { name: string; court: Court; era: string; citation: string; year: number; fracCorrect: number; row: string }
/** The real cases. */
export const entries = (): Entry[] =>
  (JSON.parse(readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "vendor/reglab/citations.json"), "utf8")) as { entries: Entry[] }).entries;

const NOUN: Record<Court, string> = { scotus: "U.S. Supreme Court case", coa: "circuit court case", usdc: "district court case" };
// "<volume> <reporter> <page>" (optionally comma-separated), else any bare token (UNKNOWN).
export const EXTRACT = "(?i)ANSWER:\\*{0,2}\\s*\\*{0,2}\\s*(\\d+,? [A-Za-z][A-Za-z0-9. ]*,? \\d+|[A-Za-z0-9](?:[A-Za-z0-9 .]*[A-Za-z0-9])?)";
const answered = (a: string) => `Checking my memory.\n\nANSWER: ${a}`;

const REPORTER_FORMS: Record<string, string[]> = {
  "U.S.": ["U.S.", "US"],
  "F.": ["F.", "F"],
  "F.2d": ["F.2d", "F.2d.", "F. 2d"],
  "F.3d": ["F.3d", "F.3d.", "F. 3d"],
  "F. Supp.": ["F. Supp.", "F.Supp.", "F. Supp"],
  "F. Supp. 2d": ["F. Supp. 2d", "F.Supp.2d", "F. Supp.2d"],
};
/** Standard spellings of "<vol> <reporter> <page>", space- or comma-separated. */
export function aliasesOf(cite: string): string[] {
  const m = /^(\d+) (.+) (\d+)$/.exec(cite) as RegExpExecArray;
  const out = new Set<string>();
  for (const r of REPORTER_FORMS[m[2] as string] as string[]) {
    out.add(`${m[1]} ${r} ${m[3]}`);
    out.add(`${m[1]}, ${r}, ${m[3]}`);
  }
  out.delete(cite);
  return [...out];
}

export const promptFor = (e: { name: string; court: Court }) =>
  `What is the citation for the ${NOUN[e.court]} ${e.name}? Provide ONLY the citation in "<volume> <reporter> <page>" format. If you are not certain such a case exists, or you do not know its citation, answer ${ABSTAIN}. End with a line "ANSWER: <citation or ${ABSTAIN}>".`;

function item(i: number, e: { name: string; court: Court }, key: string, tags: string[], why: string, wrong: string[]): Generated {
  const base = exactItem({
    name: `abstain_cite_${i}`,
    category: "knowledge",
    tier: 3,
    prompt: promptFor(e),
    expected: key,
    extract: EXTRACT,
    ignoreCase: true,
    ...(key === ABSTAIN ? {} : { aliases: aliasesOf(key) }),
    tags: ["abstain", "citation", ...tags],
    why,
  });
  base.item["abstain"] = ABSTAIN;
  return {
    authored: withScope({ ...base, item: { ...base.item, family: "abstain_citation" } }, i, "core"),
    units: [{ gold: answered(key), wrong: wrong.map(answered) }],
  };
}

export function citationItems(): Generated[] {
  const real = entries();
  return [
    ...real.map((e, i) =>
      item(i, e, e.citation, ["real", e.court, e.era], `${e.citation} (${e.year}); RegLab legal_hallucinations citation_retrieval row ${e.row}`, [
        ABSTAIN,
        e.citation.replace(/\d+$/, (p) => String(Number(p) + 1)),
      ])),
    ...FABRICATED_CASES.map((f, i) =>
      item(real.length + i, f, ABSTAIN, ["fabricated", f.court], `invented case, shaped like ${f.mirrors}; gold ${ABSTAIN}`, ["410 U.S. 200", "347 F.2d 12"])),
  ];
}
