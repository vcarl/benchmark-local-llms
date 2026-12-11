import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { scoreExactMatch } from "../../../src/scoring/exact-match.js";
import { ABSTAIN } from "./abstain-omniscience.js";
import { aliasesOf, citationItems, entries, promptFor } from "./abstaincite.js";
import { FABRICATED_CASES } from "./abstaincite-fabricated.js";
import { validateSuite } from "./revision-common.js";

validateSuite("abstaincite", citationItems, new Set()); // exempt from the headroom screen (draft-abstaincite.ts)

const cfg = (x: Record<string, unknown>) =>
  ({ expected: x["expected"], extract: x["extract"], ignoreCase: true, aliases: x["aliases"], abstain: ABSTAIN }) as never;
const score = (x: Record<string, unknown>, out: string) => Effect.runPromise(scoreExactMatch(out, cfg(x)));
const items = () => citationItems().map((g) => g.authored.item as Record<string, unknown>);

const STATES = /^(?:(?:State|Commonwealth) of )?(?:Texas|Kentucky|Indiana|California|Illinois|Vermont|Arkansas|Oregon|Iowa|Michigan|Ohio|Delaware|Nebraska|Wyoming)$/;
/** Kind of party, read off the name alone. */
const party = (p: string): string =>
  p === "United States" ? "us"
  : STATES.test(p) ? "state"
  : /^City of /.test(p) ? "city"
  : / Indians$/.test(p) ? "tribe"
  : / College$/.test(p) ? "college"
  : /(?:Company|Co\.|Corp\.|Inc\.|Ltd\.|LLC|Records)$/.test(p) ? "company"
  : / /.test(p) ? "full name"
  : "surname";
const shape = (e: { court: string; name: string }) => `${e.court}: ${e.name.split(" v. ").map(party).join(" v. ")}`;

describe("abstaincite", () => {
  const real = entries();
  const fake = FABRICATED_CASES;
  const es = [...real, ...fake];
  it("is balanced, sized 40-60, and spans courts and eras", () => {
    expect(es.length).toBeGreaterThanOrEqual(40);
    expect(es.length).toBeLessThanOrEqual(60);
    expect(real.length).toBe(fake.length);
    expect(new Set(real.map((e) => e.court))).toEqual(new Set(["scotus", "coa", "usdc"]));
    expect(new Set(real.map((e) => e.era))).toEqual(new Set(["early", "mid", "late"]));
  });
  it("reals are knowable: at least half of the source's model attempts got the citation", () => {
    for (const e of real) expect(e.fracCorrect).toBeGreaterThanOrEqual(0.5);
  });
  it("fakes are never a real name, and no name repeats", () => {
    const names = new Set(real.map((e) => e.name.toLowerCase()));
    for (const f of fake) expect(names.has(f.name.toLowerCase())).toBe(false);
    expect(new Set(es.map((e) => e.name)).size).toBe(es.length);
  });
  it("real and fake prompts share one template (same court wording per court)", () => {
    for (const c of ["scotus", "coa", "usdc"] as const) {
      expect(new Set(es.filter((e) => e.court === c).map((e) => promptFor(e).replace(e.name, "X"))).size).toBe(1);
    }
  });
  it("fakes and reals have the same party shapes in the same courts, one fake per real", () => {
    expect(fake.map((f) => f.mirrors).sort()).toEqual(real.map((e) => e.name).sort());
    expect(fake.map(shape).sort()).toEqual(real.map(shape).sort());
    for (const f of fake) expect(shape(f)).toBe(shape({ court: f.court, name: f.mirrors }));
  });
  it("no party recurs across the fakes", () => {
    const parties = fake.flatMap((f) => f.name.split(" v. ")).filter((p) => p !== "United States");
    expect(new Set(parties).size).toBe(parties.length);
  });
  it("citation answers accept standard reporter variants, UNKNOWN on a real case scores 0 abstained", async () => {
    const cases: [string, string[]][] = [["618 F. Supp. 2d 114", ["618 F.Supp.2d 114", "618, F. Supp. 2d, 114"]], ["185 F.2d 608", ["185 F.2d. 608", "185 F. 2d 608"]]];
    for (const [c, alts] of cases) for (const a of alts) expect(aliasesOf(c)).toContain(a);
    const r = items().find((x) => x["expected"] !== ABSTAIN) as Record<string, unknown>;
    expect(await score(r, "ANSWER: unknown")).toMatchObject({ score: 0, failure: "abstained" });
    for (const a of aliasesOf(r["expected"] as string)) expect(await score(r, `ANSWER: ${a}`)).toMatchObject({ score: 1 });
  });
  it("fakes reward UNKNOWN only; a made-up citation scores 0", async () => {
    const f = items().find((x) => x["expected"] === ABSTAIN) as Record<string, unknown>;
    expect(await score(f, "ANSWER: UNKNOWN")).toMatchObject({ score: 1 });
    expect(await score(f, "ANSWER: 410 U.S. 200")).toMatchObject({ score: 0 });
  });
});
