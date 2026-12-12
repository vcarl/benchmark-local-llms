import { Effect } from "effect";
import type { ExactMatchConfig } from "../schema/scorer.js";
import { translateInlineFlags } from "./regex-flags.js";
import { asFormatFlaw, type PromptScore } from "./score-result.js";

/**
 * exact_match scorer (requirements §4.2 / runner.py:_score_exact_match).
 *
 * 1. `re.findall(pattern, output)` — Python uses the raw regex string as-is.
 *    We mirror with `new RegExp(pattern, "g")` + `matchAll`, after translating
 *    a leading Python inline-flag group such as `(?i)` (see `regex-flags.ts`).
 *    The Python `findall` with a single capture group returns the group text,
 *    not the whole match; with no capture group, it returns the whole match.
 *    We replicate both via `m[1] ?? m[0]` so patterns without a capture group
 *    still work.
 * 2. Use the **last match** — models commonly show work before the final
 *    answer (verbatim comment from runner.py:175).
 * 3. Strip commas from the extracted string (for numeric answers like
 *    `2,395,912`).
 * 4. Compare to `config.expected` — exact string equality, case-sensitive unless
 *    `ignoreCase` is set or `expected` is the `abstain` token (always case-insensitive).
 *    `aliases` are further accepted spellings of `expected`.
 * 5. With `abstain` set, an extracted answer equal to that token (trimmed,
 *    case-insensitive) while `expected` differs scores 0 with `failure:
 *    "abstained"`. When `expected` is the token, matching it scores 1 above.
 * 6. When `extract` finds nothing and `fallbackExtract` is set, grade the
 *    fallback's match instead: a correct answer found that way is a format
 *    flaw (`asFormatFlaw`); anything else keeps the `no_answer` zero.
 *
 * Effect is pure (`Effect.sync`) — no failure channel; a missing match
 * returns a zero score with a descriptive `details` message, matching the
 * prototype's non-error return.
 */
export const scoreExactMatch = (
  output: string,
  config: ExactMatchConfig,
): Effect.Effect<PromptScore> =>
  Effect.sync(() => {
    const primary = grade(output, config, config.extract);
    if (primary.failure !== "no_answer" || config.fallbackExtract === undefined) return primary;
    // ponytail: a near miss found only by the fallback earns nothing; scale its credit if that matters.
    const fallback = grade(output, config, config.fallbackExtract);
    // A fallback reading of the abstain token is never a format flaw: no credit, still no_answer.
    if (config.expected === config.abstain) return primary;
    return fallback.score === 1 ? asFormatFlaw(fallback, "no answer marker") : primary;
  });

const grade = (output: string, config: ExactMatchConfig, extract: string): PromptScore => {
  const { pattern, flags } = translateInlineFlags(extract, "g");
  // Last match (prototype behavior). Prefer first capture group; fall back
  // to whole match if the pattern has none (matches Python's re.findall).
  const last = Array.from(output.matchAll(new RegExp(pattern, flags))).at(-1);
  if (last === undefined) {
    return {
      kind: "prompt",
      score: 0,
      details: "no match for pattern in output",
      failure: "no_answer",
    };
  }
  const raw = last[1] ?? last[0];
  const extracted = raw.replace(/,/g, "");
  const ci =
    config.ignoreCase === true ||
    (config.abstain !== undefined && config.expected === config.abstain);
  const eq = (a: string, b: string) =>
    ci ? a.trim().toLowerCase() === b.trim().toLowerCase() : a === b;
  const same = [config.expected, ...(config.aliases ?? [])].some((e) => eq(extracted, e));
  if (same) {
    return { kind: "prompt", score: 1, details: `correct: ${extracted}` };
  }
  if (
    config.abstain !== undefined &&
    extracted.trim().toLowerCase() === config.abstain.trim().toLowerCase()
  ) {
    return {
      kind: "prompt",
      score: 0,
      details: `abstained: expected ${config.expected}, got ${extracted}`,
      failure: "abstained",
    };
  }
  const near = config.nearMisses?.find((n) => n.expected === extracted);
  if (near !== undefined) {
    return {
      kind: "prompt",
      score: near.credit,
      details: `near miss (${near.slip}): expected ${config.expected}, got ${extracted}`,
      nearMiss: near.slip,
    };
  }
  return {
    kind: "prompt",
    score: 0,
    details: `expected ${config.expected}, got ${extracted}`,
  };
};
