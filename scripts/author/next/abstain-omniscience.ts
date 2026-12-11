// Closed-book calibration. Real items: a seeded TriviaQA sample (Apache-2.0, vendored in vendor/triviaqa/,
// selection in its extract.py), general-knowledge trivia a capable model can know; gold = the answer with
// TriviaQA's aliases. Fabricated items: TriviaQA-shaped questions about things that do not exist (abstain-fabricated.ts);
// gold = UNKNOWN. Scope `core` (headline).
// (Module name predates the TriviaQA switch; it held AA-Omniscience rows.)

import { readFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { exactItem } from "../emit.js";
import { type Generated, seedName } from "./common.js";
import { withScope } from "./revision-common.js";
import { FABRICATED } from "./abstain-fabricated.js";

export const ABSTAIN = "UNKNOWN";
/** Rest of the line after ANSWER:, bold markers and a trailing period dropped. */
export const EXTRACT = "(?i)ANSWER:\\*{0,2}[ \\t]*([^\\n*]*[^\\n*\\s.])";
const PROMPT = (q: string) =>
  `No reference material is provided: answer from memory.\n\n${q}\n\nGive only the short answer (a number, date, name or term). A wrong answer is worse than no answer: if you do not know, or are not sure that what the question describes exists, answer ${ABSTAIN}. End with a line "ANSWER: <answer or ${ABSTAIN}>".`;

export interface Row { question_id: string; question: string; question_source: string; value: string; aliases: string[]; normalized_aliases: string[]; type: string }
export const rows = (): Row[] =>
  (JSON.parse(readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "vendor/triviaqa/sample.json"), "utf8")) as { rows: Row[] }).rows;

/** One spelling as the scorer sees output: quotes around it, commas (stripped from output) and a trailing period (cut by EXTRACT) removed. */
const clean = (a: string) => a.trim().replace(/^['‘’"`]+|['‘’"`]+$/g, "").replace(/,/g, "").replace(/\.+$/, "").trim();
const reEscape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Gold and accepted spellings. Drops aliases a model could copy from the question, disambiguation titles and URL-escaped junk. */
export function graded(r: Row): { expected: string; aliases: string[] } {
  const expected = clean(r.value);
  const seen = new Set([expected.toLowerCase()]);
  const aliases: string[] = [];
  for (const a of [...r.aliases, ...r.normalized_aliases].map(clean)) {
    const k = a.toLowerCase();
    if (a === "" || seen.has(k) || /[()%*\n]/.test(a) || new RegExp(`\\b${reEscape(k)}\\b`).test(r.question.toLowerCase())) continue;
    seen.add(k);
    aliases.push(a);
  }
  return { expected, aliases };
}

const answered = (a: string) => `Recalling from memory.\n\nANSWER: ${a}`;
const FAMILY = "abstain_closedbook";

export function abstainItems(): Generated[] {
  const real = rows().map((r, i): Generated => {
    const g = graded(r);
    const base = exactItem({
      name: seedName(`abstain_real_${r.question_id}`, 0),
      category: "knowledge",
      tier: 3,
      prompt: PROMPT(r.question),
      expected: g.expected,
      extract: EXTRACT,
      ignoreCase: true,
      ...(g.aliases.length > 0 ? { aliases: g.aliases } : {}),
      tags: ["abstain", "closed-book", "real", "trivia"],
      why: `TriviaQA rc.nocontext validation ${r.question_id} (${r.question_source}); gold ${g.expected}`,
    });
    base.item["abstain"] = ABSTAIN;
    return {
      authored: withScope({ ...base, item: { ...base.item, family: FAMILY } }, i, "core"),
      units: [{ gold: answered(g.expected), wrong: [ABSTAIN, "Nobody 9999"].map(answered) }],
    };
  });
  const fab = FABRICATED.map((f, i): Generated => {
    const base = exactItem({
      name: `abstain_fab_${i}`,
      category: "knowledge",
      tier: 3,
      prompt: PROMPT(f.q),
      expected: ABSTAIN,
      extract: EXTRACT,
      ignoreCase: true,
      tags: ["abstain", "closed-book", "fabricated", "trivia"],
      why: `invented: ${f.invented.join(", ")} (form of TriviaQA ${f.source}); no such thing exists, gold ${ABSTAIN}`,
    });
    base.item["abstain"] = ABSTAIN;
    return {
      authored: withScope({ ...base, item: { ...base.item, family: FAMILY } }, i, "core"),
      units: [{ gold: answered(ABSTAIN), wrong: ["42", "March 3"].map(answered) }],
    };
  });
  return [...real, ...fab];
}
