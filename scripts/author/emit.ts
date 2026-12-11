// Format authored challenges as suite items and write them to challenges/.
// Scorers in play:
//   • exact_match — for unambiguous integer answers (last-match extract regex)
//   • constraint/regex (whole word) — for word/name answers: case-insensitive
//     and lenient about surrounding text, but anchored to word boundaries so a
//     substring of an unrelated word (e.g. "no" inside "cannot") cannot match
//   • constraint/regex (decimal) — for decimal answers, accepting equivalent
//     forms (0.5, .5, 0.50) while rejecting any other value
//   • nearMisses — solver-computed slips (round-at-end, truncation,
//     percent-for-decimal) that earn partial credit; see docs/SCORING.md
// Each item carries a `why` rationale, emitted as a YAML comment above it —
// documentation for whoever reviews the suite; never seen by the model.

import { writeFileSync } from "node:fs";
import * as path from "node:path";
import { Document, isSeq } from "yaml";

export type SuiteItem = Record<string, unknown>;

/** An item plus the rationale for its answer (emitted as a comment). */
export interface AuthoredItem {
  item: SuiteItem;
  why: string;
}

interface BaseFields {
  name: string;
  category: string;
  tier: number;
  prompt: string;
  tags?: string[];
  /** One- or two-line explanation of why the answer is what it is. */
  why: string;
}

/** A whole-number answer, read through thousands separators and a zero-cents
 *  tail ("$1,331.00"), so the last match stays the integer (erratum 0.7). */
export const INT_EXTRACT = "(-?\\d[\\d,]*)(?:\\.0+(?!\\d))?";

/** An exact_match item — best for numeric answers. */
export function exactItem(
  f: BaseFields & { expected: string; extract: string; fallbackExtract?: string; ignoreCase?: boolean; aliases?: string[] },
): AuthoredItem {
  return {
    why: f.why,
    item: {
      name: f.name,
      category: f.category,
      tier: f.tier,
      prompt: f.prompt,
      scorer: "exact_match",
      expected: f.expected,
      extract: f.extract,
      ...(f.fallbackExtract === undefined ? {} : { fallbackExtract: f.fallbackExtract }),
      ...(f.ignoreCase === undefined ? {} : { ignoreCase: f.ignoreCase }),
      ...(f.aliases === undefined ? {} : { aliases: f.aliases }),
      tags: f.tags ?? ["TODO"],
    },
  };
}

/** A constraint item scored by a single case-insensitive `contains` check.
 *  Lenient — a substring of an unrelated word also matches. Prefer `wordItem`
 *  for short answers (yes/no, single keywords, names) where that is a hazard. */
export function containsItem(f: BaseFields & { value: string }): AuthoredItem {
  return {
    why: f.why,
    item: {
      name: f.name,
      category: f.category,
      tier: f.tier,
      prompt: f.prompt,
      scorer: "constraint",
      constraints: [{ name: `contains ${f.value}`, check: "contains", value: f.value }],
      tags: f.tags ?? ["TODO"],
    },
  };
}

/** Escape a literal for use inside a RegExp (mirrors the scorer's escapeRegExp). */
function escapeRegExp(s: string): string {
  return s.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}

/**
 * Whole-word, case-insensitive regex for a literal answer token or phrase. The
 * constraint scorer's `regex` check is case-sensitive (it exposes only a
 * `dotall` flag), so each letter is expanded to an `[Aa]`-style class rather
 * than relying on an ignore-case flag. Word boundaries stop a substring of an
 * unrelated word from matching — "no" no longer matches inside "cannot"/"now",
 * and a name no longer matches inside a longer word.
 */
export function wholeWordPattern(value: string): string {
  const body = Array.from(value)
    .map((ch) =>
      /[a-z]/i.test(ch)
        ? `[${ch.toUpperCase()}${ch.toLowerCase()}]`
        : /\s/.test(ch)
          ? "\\s+"
          : escapeRegExp(ch),
    )
    .join("");
  return `\\b${body}\\b`;
}

/**
 * Regex matching a decimal answer in any equivalent written form: optional
 * leading zero (`.5` ≡ `0.5`) and any number of trailing zeros (`0.50` ≡
 * `0.5`), while rejecting a different value (`0.55`, `10.5`) or a longer number
 * that merely contains these digits. The integer part may also be written with
 * comma thousands grouping (`15,230.38` ≡ `15230.38`). Built from the canonical numeric value so
 * it stays in sync with the computed answer.
 */
export function decimalPattern(value: number): string {
  const [intRaw, fracRaw = ""] = String(value).split(".");
  // Allow the leading zero to be omitted only when the integer part is 0.
  const grouped = intRaw.replace(/\B(?=(\d{3})+$)/g, ",");
  const intPart =
    intRaw === "0"
      ? "0?"
      : grouped === intRaw
        ? escapeRegExp(intRaw)
        : `(?:${escapeRegExp(grouped)}|${escapeRegExp(intRaw)})`;
  const frac = fracRaw.replace(/0+$/, "");
  const fracPat = `${frac.split("").map(escapeRegExp).join("")}0*`;
  // Only grouped values need the comma guard; others keep their original pattern (stable hashes).
  const guard = grouped === intRaw ? "(?<![\\d.])" : "(?<![\\d.]|\\d,)";
  return `${guard}${intPart}\\.${fracPat}(?!\\d)`;
}

/** A constraint item scored by a single whole-word, case-insensitive regex.
 *  Stricter than `containsItem`: no substring-of-another-word false matches. */
export function wordItem(f: BaseFields & { value: string }): AuthoredItem {
  return {
    why: f.why,
    item: {
      name: f.name,
      category: f.category,
      tier: f.tier,
      prompt: f.prompt,
      scorer: "constraint",
      constraints: [
        { name: `matches ${f.value}`, check: "regex", pattern: wholeWordPattern(f.value) },
      ],
      tags: f.tags ?? ["TODO"],
    },
  };
}

/**
 * A set_match item — best for unordered multi-entity answers (which actors are
 * colluding, the members of an arbitrage cycle). `vocabulary` is the closed set
 * of candidate entity names; `expected` is the gold set (order ignored, every
 * element must be in `vocabulary`). Scored by F1 partial credit.
 */
export function setItem(
  f: BaseFields & { vocabulary: string[]; expected: string[]; caseSensitive?: boolean },
): AuthoredItem {
  return {
    why: f.why,
    item: {
      name: f.name,
      category: f.category,
      tier: f.tier,
      prompt: f.prompt,
      scorer: "set_match",
      vocabulary: f.vocabulary,
      expected: f.expected,
      ...(f.caseSensitive === undefined ? {} : { caseSensitive: f.caseSensitive }),
      tags: f.tags ?? ["TODO"],
    },
  };
}

/**
 * An ordered_match item — best for ordered-sequence answers (the order firms
 * default in a cascade, the strongest trust path). Same `vocabulary`/`expected`
 * contract as {@link setItem}, except `expected` is an ordered sequence. Scored
 * by longest-common-subsequence ratio partial credit.
 */
export function orderedItem(
  f: BaseFields & { vocabulary: string[]; expected: string[]; caseSensitive?: boolean },
): AuthoredItem {
  return {
    why: f.why,
    item: {
      name: f.name,
      category: f.category,
      tier: f.tier,
      prompt: f.prompt,
      scorer: "ordered_match",
      vocabulary: f.vocabulary,
      expected: f.expected,
      ...(f.caseSensitive === undefined ? {} : { caseSensitive: f.caseSensitive }),
      tags: f.tags ?? ["TODO"],
    },
  };
}

/** A specific wrong answer worth partial credit (see docs/SCORING.md § Near misses). */
export interface NearMiss {
  slip: string;
  credit: number;
  pattern: string;
}

/**
 * A rounding/precision slip: `slipValue` is the solver's answer under another
 * rounding rule (round-at-end, truncation). Empty when it equals the key.
 */
export function slipNearMiss(slip: string, key: number, slipValue: number): NearMiss[] {
  return slipValue === key ? [] : [{ slip, credit: 0.5, pattern: decimalPattern(slipValue) }];
}

/** A decimal answer written as a percent (0.0508 as 5.08%); the `%` sign is required. */
export function percentNearMiss(value: number): NearMiss {
  const pct = Number((value * 100).toFixed(10));
  const body = Number.isInteger(pct) ? `(?<![\\d.])${pct}(?:\\.0*)?` : decimalPattern(pct);
  return { slip: "percent-for-decimal", credit: 0.5, pattern: `${body}\\s*%` };
}

/**
 * A constraint item scored by a single caller-supplied regex pattern, with
 * optional near misses. A near miss whose pattern matches the prompt itself
 * would credit an answer that only restates the question, so it is refused.
 */
export function regexItem(
  f: BaseFields & { pattern: string; label: string; nearMisses?: NearMiss[] },
): AuthoredItem {
  const nearMisses = f.nearMisses ?? [];
  for (const n of nearMisses) {
    if (new RegExp(n.pattern).test(f.prompt)) {
      throw new Error(`${f.name}: near miss ${n.slip} matches its own prompt`);
    }
  }
  return {
    why: f.why,
    item: {
      name: f.name,
      category: f.category,
      tier: f.tier,
      prompt: f.prompt,
      scorer: "constraint",
      constraints: [{ name: f.label, check: "regex", pattern: f.pattern }],
      ...(nearMisses.length === 0 ? {} : { nearMisses }),
      tags: f.tags ?? ["TODO"],
    },
  };
}

/**
 * A multi-turn item: each turn is an item built by one of the helpers above
 * (its own prompt + scorer) plus `answer`, the gold assistant message injected
 * as history before every later turn. The chain's name/category/tier/tags
 * apply to every turn, so each turn's own copies are dropped; the turns' `why`
 * lines are folded into the chain's comment.
 */
export function chainItem(
  f: Omit<BaseFields, "prompt"> & { turns: { turn: AuthoredItem; answer: string }[] },
): AuthoredItem {
  return {
    why: [f.why, ...f.turns.map(({ turn }, i) => `t${i + 1}: ${turn.why}`)].join("\n"),
    item: {
      name: f.name,
      category: f.category,
      tier: f.tier,
      turns: f.turns.map(({ turn, answer }) => {
        const { name: _n, category: _c, tier: _t, tags: _g, prompt, ...scorer } = turn.item;
        return { prompt, answer, ...scorer };
      }),
      tags: f.tags ?? ["TODO"],
    },
  };
}

/**
 * Headline weights of the generated suites that differ from the default 1
 * (docs/SCORING.md § The pass-rate formula). Hand-written suites declare
 * `weight:` in their YAML directly.
 */
export const SUITE_WEIGHTS: Readonly<Record<string, number>> = {
  stretch: 2,
  financial: 2,
  extraction: 0.5,
  ifeval: 0.5,
};

/** Build the suite YAML with a `# why` comment above each item. */
export function suiteYaml(
  id: string,
  authored: AuthoredItem[],
  version = 1,
  passThreshold = 0.8,
): string {
  const weight = SUITE_WEIGHTS[id];
  const doc = new Document({
    id,
    version,
    passThreshold,
    ...(weight === undefined ? {} : { weight }),
    items: authored.map((a) => a.item),
  });
  const seq = doc.get("items");
  if (isSeq(seq)) {
    seq.items.forEach((node, i) => {
      const why = authored[i]?.why ?? "";
      // Leading space per line → `# text` (the library adds the `#`).
      (node as { commentBefore?: string }).commentBefore = why
        .split("\n")
        .map((l) => ` ${l}`)
        .join("\n");
    });
  }
  return doc.toString();
}

/** Write a suite to <dir>/<id>.yaml. */
export function writeSuiteFile(
  dir: string,
  id: string,
  authored: AuthoredItem[],
  version = 1,
  passThreshold = 0.8,
): string {
  const file = path.join(dir, `${id}.yaml`);
  writeFileSync(file, suiteYaml(id, authored, version, passThreshold));
  return file;
}
