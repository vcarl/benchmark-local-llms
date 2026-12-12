import { NodeContext } from "@effect/platform-node";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { scoreOrFold } from "../../../src/scoring/dispatch.js";
import { answerKey, genCase, pipelineItems, refSource, SCENS, tierOf, VOCAB } from "./pipeline.js";
import { validateSuite } from "./revision-common.js";

validateSuite("pipeline", pipelineItems);

const cases = (t: string) =>
  JSON.parse(JSON.parse(/json\.loads\((".*")\)\n/.exec(t)?.[1] ?? "null")) as {
    text: string;
    result: Record<string, [number, number]>;
    effects: string[];
  }[];

describe("pipeline", () => {
  const items = pipelineItems();
  it("has 14-18 stretch items, graduated over three tiers, covering four task types", () => {
    expect(items.length).toBeGreaterThanOrEqual(14);
    expect(items.length).toBeLessThanOrEqual(18);
    expect(new Set(SCENS.map((s) => s.task))).toEqual(new Set(["rate", "calib", "events", "group"]));
    expect(items.every((i) => i.authored.item["scope"] === "stretch")).toBe(true);
    expect(items.map((i) => i.authored.item["tier"])).toEqual(SCENS.map(tierOf));
    for (const t of [1, 2, 3]) expect(SCENS.filter((s) => tierOf(s) === t).length, `tier ${t}`).toBeGreaterThanOrEqual(4);
  });
  it("tier 3: a present effect not hinted and a hinted effect that is absent", () => {
    for (const s of SCENS.filter((x) => tierOf(x) === 3)) {
      const h = s.hinted ?? [];
      expect(s.effects.some((e) => !h.includes(e)), s.id).toBe(true);
      expect(h.some((e) => !s.effects.includes(e)), s.id).toBe(true);
      expect([...s.effects, ...h].every((e) => VOCAB.includes(e))).toBe(true);
    }
  });
  it("tiers 1-2: one JSON answer about the shown log only, closed vocabulary (2-3 labels for one effect, 4-5 for two)", () => {
    for (const [i, s] of SCENS.entries()) {
      if (!s.vocab) continue;
      const item = items[i]?.authored.item ?? {};
      expect(item["scorer"]).toBe("constraint");
      expect((item["constraints"] as { check: string }[])[0]?.check).toBe("json_matches");
      expect(items[i]?.testFiles ?? []).toEqual([]);
      const [lo, hi] = s.effects.length === 1 ? [2, 3] : [4, 5];
      expect(s.effects.length, s.id).toBeLessThanOrEqual(2);
      expect(s.vocab.length, s.id).toBeGreaterThanOrEqual(lo);
      expect(s.vocab.length, s.id).toBeLessThanOrEqual(hi);
      expect(s.effects.every((e) => s.vocab?.includes(e)), s.id).toBe(true);
      const p = item["prompt"] as string;
      expect(p).toContain("Answer for this log only. The only kinds of fault that can occur in it are");
      for (const e of VOCAB) expect(p.includes(`${e} (`), `${s.id} ${e}`).toBe(s.vocab.includes(e));
      expect(p).not.toMatch(/maintenance notes|other logs|same instrument|analyze/);
      const log = /```\n([\s\S]*?)```/.exec(p)?.[1] ?? "";
      if (tierOf(s) === 1) expect(log.trimEnd().split("\n").length, s.id).toBeLessThanOrEqual(60);
    }
  });
  it("the prompt does not state the defects or the fixes", () => {
    for (const i of items) {
      const p = (i.authored.item["prompt"] as string).replace(/```[\s\S]*?```/, "");
      expect(p).not.toMatch(/dropped|keep the first|checked before|converted to|convert /i);
      expect(p).not.toMatch(/-999|9999/);
    }
  });
  it("tier 3 grades the final result and the effect set, never intermediates; held-out logs differ", () => {
    for (const i of items.filter((x) => x.authored.item["tier"] === 3)) {
      const cs = cases(i.testFiles?.[0]?.content ?? "");
      expect(cs).toHaveLength(3);
      expect(new Set(cs.map((c) => c.text)).size).toBe(3);
      const s = SCENS.find((x) => `pipeline_${x.id}` === i.authored.item["name"]);
      for (const c of cs) {
        expect(c.effects).toEqual([...(s?.effects ?? [])].sort());
        expect(Object.keys(c.result).some((k) => /malformed|count|dup|sentinel/.test(k))).toBe(false);
      }
    }
  });
  it("data fits ~8k tokens and the reference is stdlib only", () => {
    for (const i of items) {
      const p = i.authored.item["prompt"] as string;
      expect(p.length / 3.5, i.authored.item["name"] as string).toBeLessThan(8000);
      expect(i.units[0]?.gold.match(/^\s*(import|from)\s+\S+/gm) ?? []).toEqual([]);
    }
  });
  it("tier 3: one data effect is wrong to ignore: every ignore variant is in the wrong set", () => {
    for (const i of items.filter((x) => x.authored.item["tier"] === 3)) {
      const s = SCENS.find((x) => `pipeline_${x.id}` === i.authored.item["name"]);
      const w = i.units[0]?.wrong ?? [];
      for (const e of s?.effects ?? [])
        expect(w, `${s?.id} ${e}`).toContain(`\`\`\`python\n${refSource(s as never, { skip: [e], omit: [e] })}\`\`\``);
    }
  });
  it("tiers 1-2: the reference recovers the key on the shown log, and ignoring any present effect misses it", async () => {
    // the Python reference runs in the code_exec sandbox; MODE gold asserts a full match, MODE skip a numeric miss
    const check = (s: (typeof SCENS)[number], mode: "gold" | "skip") => {
      const c = genCase(s, 0);
      const key = answerKey(s, c);
      const tol = Object.fromEntries(Object.entries(c.result).map(([k, [, t]]) => [k, k === "events" ? 0 : t]));
      return [
        "import json",
        `out = analyze(${JSON.stringify(c.text)})`,
        `KEY = json.loads(${JSON.stringify(JSON.stringify(key))})`,
        `TOL = json.loads(${JSON.stringify(JSON.stringify(tol))})`,
        "near = all(abs(out[k] - KEY[k]) <= t for k, t in TOL.items())",
        `labels = set(out['effects']) == set(${JSON.stringify(s.effects)})`,
        mode === "gold" ? "assert near and labels, (out, KEY)" : "assert not near, (out, KEY)",
      ].join("\n");
    };
    const run = async (src: string, testCode: string) =>
      (await Effect.runPromise(
        scoreOrFold(`\`\`\`python\n${src}\`\`\``, { type: "code_exec", testCode }).pipe(Effect.provide(NodeContext.layer)),
      ));
    for (const s of SCENS.filter((x) => x.vocab)) {
      expect(await run(refSource(s), check(s, "gold")), `${s.id} gold`).toEqual(expect.objectContaining({ score: 1 }));
      for (const e of s.effects.filter((x) => !s.absorbed?.includes(x))) {
        // the generic outlier filter is off unless outliers is a present effect: it would quietly absorb e.g. a -999 code
        expect(await run(refSource(s, { skip: s.effects.includes("outliers") ? [e] : [e, "outliers"] }), check(s, "skip")), `${s.id} skip ${e}`).toEqual(expect.objectContaining({ score: 1 }));
      }
    }
  }, 120_000);
  it("streams are deterministic", () => {
    const s = SCENS[0] as (typeof SCENS)[number];
    expect(genCase(s, 1)).toEqual(genCase(s, 1));
    expect(genCase(s, 1).text).not.toBe(genCase(s, 2).text);
  });
});
