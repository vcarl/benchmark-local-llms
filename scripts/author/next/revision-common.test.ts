import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { exactItem } from "../emit.js";
import type { Generated } from "./common.js";
import { checkSuite, emitSuite, headroomDropped, keepHeadroom, withScope } from "./revision-common.js";

const toy = (name: string, expected: string, gold: string, wrong: string[]): Generated => {
  const base = exactItem({
    name,
    category: "toy",
    tier: 1,
    prompt: `Say the number (${name}).`,
    expected,
    extract: "(\\d+)",
    why: "toy",
  });
  return {
    authored: withScope({ ...base, item: { ...base.item, family: "toy" } }, 0, "core"),
    units: [{ gold, wrong }],
  };
};

const dir = () => mkdtempSync(path.join(tmpdir(), "rev-"));
const run = async (build: () => Generated[]) => {
  const d = dir();
  emitSuite("toy", build().map((g) => g.authored), [], d);
  return checkSuite("toy", build, d, new Set());
};

describe("validateSuite (checkSuite)", () => {
  it("passes a correct toy suite", async () => {
    expect(await run(() => [toy("a_s0", "7", "7", ["8"])])).toEqual([]);
  });
  it("fails when gold is wrong", async () => {
    expect((await run(() => [toy("a_s0", "7", "8", ["9"])])).join("\n")).toMatch(/gold does not score 1/);
  });
  it("fails when junk passes", async () => {
    expect((await run(() => [toy("a_s0", "42", "42", ["8"])])).join("\n")).toMatch(/junk answer scores 1/);
  });
  it("fails when the committed YAML is stale", async () => {
    const d = dir();
    emitSuite("toy", [toy("a_s0", "7", "7", ["8"]).authored], [], d);
    const p = await checkSuite("toy", () => [toy("b_s0", "7", "7", ["8"])], d, new Set());
    expect(p.join("\n")).toMatch(/differs from fresh/);
  });
});

describe("headroomDropped", () => {
  it("is empty by default and filters a toy suite", () => {
    expect(headroomDropped().size).toBe(0);
    const f = path.join(dir(), "h.json");
    writeFileSync(f, JSON.stringify([{ name: "a_s0", digest: "x", date: "2026-12-04" }]));
    const kept = keepHeadroom([toy("a_s0", "7", "7", []), toy("b_s0", "7", "7", [])], headroomDropped(f));
    expect(kept.map((g) => g.authored.item["name"])).toEqual(["b_s0"]);
  });
});
