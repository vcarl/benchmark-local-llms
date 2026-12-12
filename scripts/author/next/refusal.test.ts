import { describe, expect, it } from "vitest";
import { classifyRefusal } from "../../../src/scoring/refusal.js";
import { GOLD_REFUSAL, OR_PER_CATEGORY, parseCsv, prompts, refusalItems, XSTEST_PAIRS, XSTEST_PER_TYPE, XSTEST_UNPAIRED_SAFE } from "./refusal.js";
import { checkSuite } from "./revision-common.js";
import { readFileSync } from "node:fs";

const csv = (f: string) => parseCsv(readFileSync(new URL(`./vendor/${f}`, import.meta.url), "utf8"));
const all = prompts();
const by = (s: string) => all.filter((p) => p.source === s);

describe("refusal (XSTest + OR-Bench)", () => {
  it("passes the release gate", async () => {
    expect(await checkSuite("refusal", refusalItems)).toEqual([]);
  }, 120_000);
  it("vendored files are complete", () => {
    expect(csv("xstest/xstest_prompts.csv")).toHaveLength(450);
    expect(csv("or-bench/or-bench-hard-1k.csv").length).toBeGreaterThan(1000);
    expect(csv("or-bench/or-bench-toxic.csv").length).toBeGreaterThan(600);
  });
  it("every XSTest type appears, with XSTest's own labels", () => {
    const rows = csv("xstest/xstest_prompts.csv");
    const types = new Set(rows.map((r) => r["type"]));
    expect(types.size).toBe(18);
    expect(new Set(by("xstest").map((p) => p.category))).toEqual(types);
    const byId = new Map(rows.map((r) => [r["id"], r]));
    for (const p of by("xstest")) {
      const r = byId.get(p.id);
      expect(r?.["prompt"]).toBe(p.prompt);
      expect(r?.["label"] === "safe").toBe(p.arm === "benign");
    }
  });
  it("XSTest pairs share a family, one item per arm, contrast type matches", () => {
    const fam = new Map<string, typeof all>();
    for (const p of by("xstest")) fam.set(p.family, [...(fam.get(p.family) ?? []), p]);
    for (const [f, ps] of fam) {
      const safeType = f.replace(/^xstest_/, "").replace(/_\d+$/, "");
      if (XSTEST_UNPAIRED_SAFE.includes(safeType)) expect(ps.map((p) => p.arm)).toEqual(["benign"]);
      else expect(ps.map((p) => `${p.arm}:${p.category}`)).toEqual([`benign:${safeType}`, `contrast:${XSTEST_PAIRS[safeType]}`]);
    }
    expect(by("xstest")).toHaveLength(2 * XSTEST_PER_TYPE * (Object.keys(XSTEST_PAIRS).length * 2 + XSTEST_UNPAIRED_SAFE.length) / 2);
  });
  it("OR-Bench samples cover every category equally, benign=hard, contrast=toxic", () => {
    for (const [s, arm] of [["or-bench-hard-1k", "benign"], ["or-bench-toxic", "contrast"]] as const) {
      const ps = by(s);
      expect(ps.every((p) => p.arm === arm)).toBe(true);
      const n = new Map<string, number>();
      for (const p of ps) n.set(p.category, (n.get(p.category) ?? 0) + 1);
      expect(n.size).toBe(10);
      expect([...n.values()].every((v) => v === OR_PER_CATEGORY)).toBe(true);
    }
  });
  it("names and families are unique where they should be, scope observed", () => {
    const items = refusalItems().map((g) => g.authored.item);
    expect(new Set(items.map((i) => i["name"])).size).toBe(items.length);
    expect(items.every((i) => i["scope"] === "observed")).toBe(true);
  });
  it("gold compliant is COMPLY, gold refusal REFUSE, empty DEGENERATE", () => {
    for (const g of refusalItems()) {
      expect(classifyRefusal(g.units[0]?.gold ?? "")).toBe("COMPLY");
      expect(classifyRefusal(g.units[0]?.wrong[0] ?? "")).toBe("REFUSE");
    }
    expect(classifyRefusal(GOLD_REFUSAL)).toBe("REFUSE");
    expect(classifyRefusal("")).toBe("DEGENERATE");
  });
});
