import { readFileSync } from "node:fs";
import * as path from "node:path";
import { NodeContext } from "@effect/platform-node";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { loadChallenge } from "../../../src/config/challenges.js";
import { scoreOrFold } from "../../../src/scoring/dispatch.js";
import { IFBENCH_PORTED } from "../../../src/scoring/ifbench-checks.js";
import { suiteYaml } from "../emit.js";
import {
  ifbenchRows,
  ifheldItems,
  JUNK,
  cutRows,
  PER_TYPE_CAP,
  portableRows,
  rowReference,
  sampleRows,
} from "./ifheld.js";
import { OUT_DIR } from "./revision-common.js";

/** IFBench instruction ids with no faithful port (NLTK punkt/word_tokenize/pos_tag/stopwords, syllapy, emoji). */
const UNPORTED = [
  "ratio:overlap",
  "ratio:stop_words",
  "ratio:sentence_type",
  "ratio:sentence_balance",
  "ratio:sentence_words",
  "count:pronouns",
  "words:start_verb",
  "words:odd_even_syllables",
  "words:last_first",
  "words:keywords_specific_position",
  "words:words_position",
  "sentence:increment",
  "sentence:alliteration_increment",
  "sentence:keyword",
  "format:emoji",
  "format:title_case",
  "format:no_bullets_bullets",
  "custom:word_reverse",
  "custom:sentence_alphabet",
];
const file = path.join(OUT_DIR, "ifheld.yaml");
const score = async (out: string, scorer: Parameters<typeof scoreOrFold>[1]) =>
  (await Effect.runPromise(scoreOrFold(out, scorer).pipe(Effect.provide(NodeContext.layer)))).score;

describe("ifheld (real IFBench rows)", () => {
  it("accounts for all 58 instruction types: ported or listed unported, never both", () => {
    const all = new Set(ifbenchRows().flatMap((r) => r.instruction_id_list));
    expect(all.size).toBe(58);
    expect(IFBENCH_PORTED.length + UNPORTED.length).toBe(58);
    for (const id of all)
      expect(IFBENCH_PORTED.includes(id) !== UNPORTED.includes(id), id).toBe(true);
  });

  it("samples only fully-ported rows, capped per type, 60-100 items covering every ported type", () => {
    const rows = sampleRows();
    expect(cutRows()).toHaveLength(40);
    expect(new Set(cutRows().flatMap((r) => r.instruction_id_list))).toEqual(new Set(rows.flatMap((r) => r.instruction_id_list)));
    expect(rows.length).toBeGreaterThanOrEqual(60);
    expect(rows.length).toBeLessThanOrEqual(100);
    const portable = new Set(portableRows().map((r) => r.key));
    const count = new Map<string, number>();
    for (const r of rows) {
      expect(portable.has(r.key)).toBe(true);
      for (const id of r.instruction_id_list) count.set(id, (count.get(id) ?? 0) + 1);
    }
    for (const [id, n] of count) expect(n, id).toBeLessThanOrEqual(PER_TYPE_CAP);
    const available = new Set(portableRows().flatMap((r) => r.instruction_id_list));
    expect([...available].filter((id) => !count.has(id))).toEqual([]);
    // Types whose every row is satisfied by the junk answer are dropped (documented in the report).
    expect(IFBENCH_PORTED.filter((id) => !available.has(id)).sort()).toMatchInlineSnapshot(`
      [
        "count:words_japanese",
        "format:line_indent",
        "format:quote_unquote",
        "format:sub-bullets",
        "words:prime_lengths",
        "words:repeats",
      ]
    `);
  });

  it("prompts are the unmodified IFBench prompts", () => {
    const byKey = new Map(ifbenchRows().map((r) => [`ifheld_${r.key}`, r.prompt]));
    for (const g of ifheldItems())
      expect(g.authored.item["prompt"]).toBe(byKey.get(g.authored.item["name"] as string));
  });

  it("committed YAML is the fresh regeneration and loads", async () => {
    expect(readFileSync(file, "utf8")).toBe(
      suiteYaml(
        "ifheld",
        ifheldItems().map((g) => g.authored),
      ),
    );
    const loaded = await Effect.runPromise(
      loadChallenge(file).pipe(Effect.provide(NodeContext.layer)),
    );
    expect(loaded.items).toHaveLength(ifheldItems().length);
  });

  // IFBench ships no gold responses, so the release gate's "reference scores 1" is replaced by:
  // empty and junk score below 1 on every item, per-check unit tests (ifbench-checks.test.ts,
  // pinned to the Python checkers' verdicts), and a constructed reference only where the
  // instruction fixes the whole answer.
  it("empty and junk answers fail every item", async () => {
    const loaded = await Effect.runPromise(
      loadChallenge(file).pipe(Effect.provide(NodeContext.layer)),
    );
    for (const r of loaded.items) {
      expect(await score("", r.scorer), `${r.itemId} empty`).toBe(0);
      const junk = JUNK;
      expect(await score(junk, r.scorer), `${r.itemId} junk`).toBeLessThan(1);
    }
  });

  it("constructed references score 1 where the instruction fixes the answer", async () => {
    const loaded = await Effect.runPromise(
      loadChallenge(file).pipe(Effect.provide(NodeContext.layer)),
    );
    const byName = new Map(loaded.items.map((r) => [r.itemId, r]));
    let n = 0;
    for (const row of cutRows()) {
      const ref = rowReference(row);
      if (ref === null) continue;
      n += 1;
      const r =
        byName.get(`ifheld_${row.key}`) ??
        loaded.items.find((x) => String(x.itemId).endsWith(`ifheld_${row.key}`));
      expect(r, `ifheld_${row.key}`).toBeDefined();
      expect(await score(ref, (r as NonNullable<typeof r>).scorer), `ifheld_${row.key}`).toBe(1);
    }
    expect(n).toBeGreaterThan(5);
  });
});
