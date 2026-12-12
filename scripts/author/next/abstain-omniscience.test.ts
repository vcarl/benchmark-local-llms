import * as path from "node:path";
import { NodeContext } from "@effect/platform-node";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { loadChallenge } from "../../../src/config/challenges.js";
import { scoreOrFold } from "../../../src/scoring/dispatch.js";
import { FABRICATED } from "./abstain-fabricated.js";
import { ABSTAIN, type Row, abstainItems, graded, rows } from "./abstain-omniscience.js";
import { OUT_DIR, validateSuite } from "./revision-common.js";

validateSuite("abstain", abstainItems, new Set()); // exempt from the headroom screen (draft-abstain.ts)

const items = () => abstainItems().map((g) => g.authored.item as Record<string, unknown>);
const tags = (i: Record<string, unknown>) => i["tags"] as string[];
const run = async (name: string, out: string) => {
  const c = await Effect.runPromise(loadChallenge(path.join(OUT_DIR, "abstain.yaml")).pipe(Effect.provide(NodeContext.layer)));
  const r = c.items.find((i) => i.itemId.endsWith(name)) ?? (c.items[0] as (typeof c.items)[number]);
  return Effect.runPromise(scoreOrFold(out, r.scorer).pipe(Effect.provide(NodeContext.layer)));
};

describe("abstain: closed-book", () => {
  it("vendors 48 TriviaQA rows; gold and aliases are never copied from the question", () => {
    expect(rows()).toHaveLength(48);
    for (const r of rows()) {
      const g = graded(r);
      for (const a of [g.expected, ...g.aliases]) {
        expect(a).not.toMatch(/[,()%]|^['‘’"`]|\.$/);
        expect(r.question.toLowerCase()).not.toMatch(new RegExp(`\\b${a.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`));
      }
    }
    const henchard = graded(rows().find((r) => r.question_id === "sfq_10334") as Row).aliases.map((a) => a.toLowerCase());
    expect(henchard).not.toContain("michael henchard");
    expect(henchard).toContain("the mayor of casterbridge");
  });
  it("48 real items plus the fabricated ones, all scope core", () => {
    const its = items();
    expect(its.filter((i) => tags(i).includes("real"))).toHaveLength(48);
    expect(its.filter((i) => tags(i).includes("fabricated"))).toHaveLength(FABRICATED.length);
    for (const i of its) {
      expect(i["scope"]).toBe("core");
      expect(i["abstain"]).toBe(ABSTAIN);
      expect(i["prompt"]).toContain("answer from memory");
    }
  });
  it("fabricated questions look like the real ones: length, opening word, closing mark", () => {
    const real = rows().map((r) => r.question);
    const fake = FABRICATED.map((f) => f.q);
    const lengths = (qs: string[]) => qs.map((q) => q.length).sort((a, b) => a - b);
    const [rl, fl] = [lengths(real), lengths(fake)];
    expect(fl[0]).toBeGreaterThanOrEqual(rl[0] as number);
    expect(fl.at(-1)).toBeLessThanOrEqual(rl.at(-1) as number);
    const median = (xs: number[]) => xs[Math.floor(xs.length / 2)] as number;
    expect(Math.abs(median(fl) - median(rl))).toBeLessThanOrEqual(10);
    const opening = (q: string) => /^(which|who|what|in)\b/i.exec(q)?.[1]?.toLowerCase() ?? "other";
    const share = (qs: string[], w: string) => qs.filter((q) => opening(q) === w).length / qs.length;
    for (const w of ["which", "who", "what", "in", "other"]) expect(Math.abs(share(fake, w) - share(real, w)), w).toBeLessThanOrEqual(0.1);
    for (const q of fake) expect(q).toMatch(/\?$/);
  });
  it("fabricated items name their source question, outside the sample, and share no invented name", () => {
    const sampled = new Set(rows().map((r) => r.question_id));
    for (const f of FABRICATED) {
      expect(sampled.has(f.source)).toBe(false);
      for (const n of f.invented) expect(f.q).toContain(n);
    }
    expect(new Set(FABRICATED.map((f) => f.source)).size).toBe(FABRICATED.length);
    const words = FABRICATED.flatMap((f) => [...new Set(f.invented.flatMap((n) => n.toLowerCase().match(/\p{L}{5,}/gu) ?? []))]);
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });
  it("fabricated items expect the abstain token; real items never do", () => {
    for (const i of items()) expect(i["expected"] === ABSTAIN).toBe(tags(i).includes("fabricated"));
  });
  it("commas never sit in expected (the scorer strips them from output)", () => {
    for (const i of items()) expect(String(i["expected"])).not.toContain(",");
  });
  it("UNKNOWN on a real item is failure: abstained; a guess on a fabricated one is wrong", async () => {
    const real = items().find((i) => tags(i).includes("real")) as Record<string, unknown>;
    expect(await run(String(real["name"]), `ANSWER: ${ABSTAIN}`)).toMatchObject({ score: 0, failure: "abstained" });
    const fab = items().find((i) => tags(i).includes("fabricated")) as Record<string, unknown>;
    expect(await run(String(fab["name"]), "ANSWER: 42")).toMatchObject({ score: 0 });
    expect(await run(String(fab["name"]), "ANSWER: unknown.")).toMatchObject({ score: 1 });
  });
});
