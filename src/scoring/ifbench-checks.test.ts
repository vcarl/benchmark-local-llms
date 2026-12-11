import { readFileSync } from "node:fs";
import path from "node:path";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { evaluateConstraint } from "./constraint-checks.js";
import { checkIfbench, IFBENCH_PORTED, pyCsv } from "./ifbench-checks.js";

interface Case {
  id: string;
  kwargs: Record<string, unknown>;
  value: string;
  exp: boolean;
}
const { cases } = JSON.parse(
  readFileSync(path.join(import.meta.dirname, "__fixtures__", "ifbench-oracle.json"), "utf8"),
) as { cases: Case[] };

describe("ifbench port vs recorded Python verdicts", () => {
  it("covers every ported instruction with a pass and a fail", () => {
    for (const id of IFBENCH_PORTED) {
      const seen = new Set(cases.filter((c) => c.id === id).map((c) => c.exp));
      expect(seen.has(false), id).toBe(true);
      expect(seen.has(true), id).toBe(true);
    }
  });
  it.each(cases.map((c, i) => [i, c.id, c] as const))("case %i %s", (_i, _id, c) => {
    expect(checkIfbench(c.id, c.kwargs, c.value)).toBe(c.exp);
  });
  it("runs through the constraint scorer and fails blank output", () => {
    const def = { check: "ifbench", name: "n", id: "format:no_whitespace", kwargs: {} } as const;
    expect(Effect.runSync(evaluateConstraint("abc", def))).toBe(true);
    expect(Effect.runSync(evaluateConstraint("a b", def))).toBe(false);
    expect(Effect.runSync(evaluateConstraint("   ", def))).toBe(false);
  });
  it("fails closed on an unported id or a missing kwarg", () => {
    expect(checkIfbench("ratio:overlap", {}, "x")).toBe(false);
    expect(checkIfbench("count:numbers", {}, "1")).toBe(false);
  });
  it("pyCsv matches Python csv.reader on quoting, blank lines and doubled quotes", () => {
    expect(pyCsv('a,"b,c",d\n\n"x ""y""",z')).toEqual([["a", "b,c", "d"], [], ['x "y"', "z"]]);
    expect(pyCsv("a\tb\n", "\t")).toEqual([["a", "b"]]);
  });
});
