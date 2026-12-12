// Plumbing for the challenge-revision generators: write a suite, and the shared
// release-gate validation (spec § Release gates 1) every new family runs.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { NodeContext } from "@effect/platform-node";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { loadChallenge } from "../../../src/config/challenges.js";
import { scoreOrFold } from "../../../src/scoring/dispatch.js";
import { type AuthoredItem, suiteYaml, writeSuiteFile } from "../emit.js";
import type { Generated } from "./common.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT_DIR = path.resolve(HERE, "../../../releases/draft/challenges");
export const HEADROOM_FILE = path.join(HERE, "headroom.json");

export interface TestFile {
  name: string;
  content: string;
}
/** A generated item plus the `.test.py` files its `code_exec` units read. */
export type RevisionItem = Generated & { testFiles?: TestFile[] };

export type RevisionScope = "core" | "stretch" | "observed";
/** Stamp `family`, `seed` and `scope` right after the name (scope widened to `observed`). */
export const withScope = (
  a: AuthoredItem,
  seed: number,
  scope: RevisionScope,
): AuthoredItem => ({ ...a, item: { name: a.item["name"], seed, scope, ...a.item } });

/** Item names the headroom screen dropped (`headroom.json`: `[{ name, digest, date }]`). */
export const headroomDropped = (file = HEADROOM_FILE): Set<string> =>
  new Set((JSON.parse(readFileSync(file, "utf8")) as { name: string }[]).map((e) => e.name));

/** Drop screened items; no replacement seed. */
export const keepHeadroom = <T extends { authored: AuthoredItem }>(
  items: T[],
  dropped = headroomDropped(),
): T[] => items.filter((g) => !dropped.has(g.authored.item["name"] as string));

/** Write `<id>.yaml` and each `.test.py` into `dir` (default `releases/draft/challenges/`). */
export function emitSuite(
  id: string,
  items: AuthoredItem[],
  testFiles: TestFile[] = [],
  dir = OUT_DIR,
): string {
  mkdirSync(dir, { recursive: true });
  for (const t of testFiles) writeFileSync(path.join(dir, t.name), t.content);
  return writeSuiteFile(dir, id, items);
}

const JUNK = "lorem ipsum 42";

/**
 * Release gate 1 for one suite: returns problems (empty = pass). Checks byte-identical
 * regeneration, loader acceptance, gold = 1, every wrong < 1, empty and junk fail
 * (score 0, or < 1 for multi-check constraints), scope as declared, explicit family.
 */
export async function checkSuite(
  id: string,
  build: () => RevisionItem[],
  dir = OUT_DIR,
  dropped = headroomDropped(),
): Promise<string[]> {
  const items = keepHeadroom(build(), dropped);
  const problems: string[] = [];
  const file = path.join(dir, `${id}.yaml`);
  const fresh = suiteYaml(id, items.map((g) => g.authored));
  if (readFileSync(file, "utf8") !== fresh) problems.push("committed YAML differs from fresh regeneration");
  for (const t of items.flatMap((g) => g.testFiles ?? []))
    if (readFileSync(path.join(dir, t.name), "utf8") !== t.content)
      problems.push(`${t.name} differs from fresh regeneration`);
  const loaded = await Effect.runPromise(
    loadChallenge(file).pipe(Effect.provide(NodeContext.layer)),
  );
  const units = items.flatMap((g) => g.units.map(() => g));
  if (loaded.items.length !== units.length)
    return [...problems, `loader gave ${loaded.items.length} units, generator ${units.length}`];
  const flat = items.flatMap((g) => g.units);
  for (const [i, r] of loaded.items.entries()) {
    const u = flat[i] as (typeof flat)[number];
    const g = units[i] as RevisionItem;
    const s = async (out: string) =>
      (await Effect.runPromise(scoreOrFold(out, r.scorer).pipe(Effect.provide(NodeContext.layer)))).score;
    const at = (m: string) => problems.push(`${r.itemId}: ${m}`);
    if ((await s(u.gold)) !== 1) at("gold does not score 1");
    for (const w of u.wrong) if ((await s(w)) >= 1) at(`wrong answer scores 1: ${w.slice(0, 60)}`);
    const partial = r.scorer.type === "constraint" && r.scorer.constraints.length > 1;
    for (const [label, out] of [["empty", ""], ["junk", JUNK]] as const) {
      const sc = await s(out);
      if (partial ? sc >= 1 : sc !== 0) at(`${label} answer scores ${sc}`);
    }
    if (r.scope !== g.authored.item["scope"]) at(`scope ${r.scope} != declared ${String(g.authored.item["scope"])}`);
    const fam = g.authored.item["family"];
    if (typeof fam !== "string" || r.family !== fam || fam.includes("/")) at("family not explicit");
  }
  return problems;
}

/** Register the gate as a vitest case. Pass `dropped = new Set()` for a suite exempt from the headroom screen. */
export const validateSuite = (id: string, build: () => RevisionItem[], dropped?: Set<string>): void =>
  describe(`revision suite ${id}`, () => {
    it("passes the release gate", async () => {
      expect(await checkSuite(id, build, OUT_DIR, dropped)).toEqual([]);
    }, 120_000);
  });
