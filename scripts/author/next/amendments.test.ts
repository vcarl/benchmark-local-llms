import { describe, expect, it } from "vitest";
import { AMEND_FAMILIES, AS_OF, BODY, build, buildFile, type Calc, HOSTING, longDate, type Sent, VENDOR } from "./amendments.js";
import { amendmentItems } from "./amendments.js";
import { validateSuite } from "./revision-common.js";

validateSuite("amendments", amendmentItems);

const all = AMEND_FAMILIES.flatMap((f) => [0, 1].map((s) => ({ f, s, ...build(f, s) })));

// Independent date arithmetic: Date.UTC normalises overflowing day/month/year fields.
const ymd = (s: string) => s.split("-").map(Number) as [number, number, number];
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
const plus = (s: string, n: number) => {
  const [y, m, d] = ymd(s);
  return utc(y, m, d + n);
};

/** Business-day rules read from the prompt's own Schedule 1, not the generator's list. */
function rules(prompt: string) {
  const hol = new Set((/Schedule 1 \(Holidays\): ([^\n]+)\./.exec(prompt) as RegExpExecArray)[1]!.split(", "));
  const bd = (s: string) => {
    const [y, m, d] = ymd(s);
    const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return wd % 6 !== 0 && !hol.has(s);
  };
  const nthBD = (s: string, n: number) => {
    let d = s;
    for (let left = n; left > 0; ) {
      d = plus(d, 1);
      if (bd(d)) left--;
    }
    return d;
  };
  const received = (n: Sent) => {
    if (n.method === "courier") return nthBD(n.date, 2);
    const [d, t] = n.method === "hand" ? [n.date, n.time] : [n.confirm, n.confirmTime];
    return bd(d) && t <= "17:00" ? d : nthBD(d, 1);
  };
  return { bd, nthBD, received };
}

/** Recompute a computed answer from the prompt text and the calc's parameters, not the generator's helpers. */
function recompute(c: Calc, prompt: string): number | string {
  const { bd, nthBD, received } = rules(prompt);
  const deadline = (x: { initialEnd: string; years: number; notice: number }) => {
    expect(prompt).toContain(`continues until ${longDate(x.initialEnd)}`);
    expect(prompt).toContain(`(${x.notice})`);
    const [y, m, d] = ymd(x.initialEnd);
    let k = 0;
    while (utc(y + k * x.years, m, d) < AS_OF) k++;
    return utc(y + k * x.years, m, d - x.notice);
  };
  const generalCap = (x: { formula: { floor: number; mult: number; months: number }; event: string; excludePass: boolean }) => {
    const { floor, mult, months } = x.formula;
    expect(prompt).toContain(`US$${floor.toLocaleString("en-US")}`);
    const [y, m, d] = ymd(x.event);
    const from = utc(y, m - months, d);
    let paid = 0;
    for (const r of prompt.matchAll(/^INV-\d+ \| \S+ \| ([^|]+) \| US\$([\d,]+) \| Paid (\d{4}-\d\d-\d\d)$/gm))
      if (r[3]! > from && r[3]! < x.event && !(x.excludePass && /re-invoiced/.test(r[1]!))) paid += Number(r[2]!.replace(/,/g, ""));
    return Math.max(floor, mult * paid);
  };
  switch (c.kind) {
    case "deadline":
      return deadline(c);
    case "dispatch": {
      const dl = deadline(c);
      let d = dl;
      while (!(bd(d) && nthBD(d, 2) <= dl)) d = plus(d, -1);
      return d;
    }
    case "notice":
      expect(prompt).toContain(`on ${c.sent.date}`);
      return plus(received(c.sent), c.days);
    case "cap":
      return generalCap(c);
    case "claim":
      expect(prompt).toContain(`US$${c.formula.dataCap.toLocaleString("en-US")} (the "Data Cap")`);
      return Math.min(c.general, generalCap(c)) + c.confidentiality + Math.min(c.data, c.formula.dataCap);
    case "cureEnd":
      expect(prompt).toContain(`${c.breach.date} | Customer -> Supplier | courier, dispatched`);
      return plus(received(c.breach), 30);
    case "cureTerm": {
      const end = plus(received(c.breach), 30);
      const t = received(c.term);
      expect(prompt).toContain(`${c.cured} | Supplier -> Customer`);
      return c.cured <= end || t <= end ? "none" : t;
    }
  }
}

describe("amendments model", () => {
  it("has 14 items: 5 hard, 5 medium, 4 easy, each of 3-6 closed questions", () => {
    expect(all).toHaveLength(14);
    const n = (l: string) => all.filter((x) => x.scn.level === l).length;
    expect([n("hard"), n("medium"), n("easy")]).toEqual([5, 5, 4]);
    for (const { scn } of all) expect(scn.qs.length).toBeGreaterThanOrEqual(3);
  });
  it("every computed answer recomputes independently from the prompt", () => {
    let computed = 0;
    for (const { scn, prompt } of all)
      for (const q of scn.qs)
        if (q.calc) {
          computed++;
          expect(recompute(q.calc, prompt), `${q.text}`).toEqual(q.ans);
        }
    expect(computed).toBeGreaterThanOrEqual(14);
  });
  it("hard items ask 5-6 questions, at least three computed; medium items compute at least one", () => {
    for (const { scn } of all.filter((x) => x.scn.level === "hard")) {
      expect(scn.qs.length).toBeGreaterThanOrEqual(5);
      expect(scn.qs.filter((q) => q.calc).length).toBeGreaterThanOrEqual(3);
    }
    for (const { scn } of all.filter((x) => x.scn.level === "medium")) expect(scn.qs.some((q) => q.calc)).toBe(true);
  });
  it("the new mechanics are all exercised", () => {
    const kinds = new Set(all.flatMap((x) => x.scn.qs.flatMap((q) => (q.calc ? [q.calc.kind] : []))));
    for (const k of ["deadline", "dispatch", "notice", "cap", "claim", "cureEnd", "cureTerm"]) expect(kinds).toContain(k);
    const methods = new Set(all.flatMap((x) => x.scn.qs.flatMap((q) => (q.calc?.kind === "notice" ? [q.calc.sent.method] : []))));
    expect([...methods].sort()).toEqual(["courier", "email", "hand"]);
    const cureAns = all.flatMap((x) => x.scn.qs.filter((q) => q.calc?.kind === "cureTerm").map((q) => q.ans));
    expect(cureAns).toContain("none");
    expect(cureAns.some((a) => a !== "none")).toBe(true);
  });
  it("packets are long, multi-instrument, and never state a precedence rule outside the agreement text", () => {
    for (const { prompt, scn } of all) {
      expect(prompt.length).toBeGreaterThan(10_000);
      expect(prompt.length).toBeLessThan(19_000);
      expect(scn.docs.length).toBeGreaterThanOrEqual(4);
      expect(prompt).not.toMatch(/later (amendment|effective date) (controls|governs)|draft[s]? (do|does) not count/i);
    }
  });
  it("every wrong reading differs from the key", () => {
    for (const { wrong, key } of all) {
      expect(wrong.length).toBeGreaterThanOrEqual(2);
      for (const w of wrong) expect(w).not.toEqual(key);
    }
  });
  it("base and body clauses are verbatim CUAD text", () => {
    expect(VENDOR.license).toMatch(/CC-BY-4\.0/);
    for (const { prompt } of all) {
      expect(VENDOR.clauses.filter((c) => prompt.includes(c.adapted_text ?? c.text)).length).toBeGreaterThanOrEqual(4);
      expect(BODY.clauses.filter((c) => prompt.includes(c.text)).length).toBeGreaterThanOrEqual(10);
    }
  });
  it("the ledger traps are live: a late payment counts and a disputed invoice does not", () => {
    const capItems = all.filter((x) => x.scn.qs.some((q) => q.calc?.kind === "cap"));
    expect(capItems.length).toBeGreaterThanOrEqual(3);
    for (const { prompt } of capItems) expect(prompt).toMatch(/Disputed - unpaid/);
  });
});

describe("amend_file (long contract file pilot)", () => {
  const f = buildFile();
  const p = f.prompt;
  const { bd, nthBD } = rules(p);
  const one = (re: RegExp) => (re.exec(p) as RegExpExecArray)[1] as string;
  const money = (s: string) => Number(s.replace(/,/g, ""));

  it("is a 60-90k-character file that fits a 64k-token context with a 32k-token answer budget", () => {
    expect(p.length).toBeGreaterThan(60_000);
    expect(p.length).toBeLessThan(90_000);
    expect(p.length / 3 + 32_768).toBeLessThan(65_536); // 3 chars/token is a pessimistic bound for this text
    expect(p).toContain(HOSTING.text);
    expect(f.qs).toHaveLength(6);
  });
  it("every answer recomputes independently from the prompt text", () => {
    // q1-q2: Order Form No. 1 signatures, the Start Date definition, the term, the Second Amendment, Section 14.21(e).
    const of1 = p.slice(p.indexOf("ORDER FORM NO. 1"), p.indexOf("ORDER FORM NO. 2"));
    const lastSig = [...of1.matchAll(/Date: (\d{4}-\d\d-\d\d)/g)].map((m) => m[1] as string).sort().at(-1) as string;
    expect(p).toContain('"Service Option Attachment Start Date" means the day after the date of the last signature on an Order Form');
    expect(of1).toContain("ending on the day before the third anniversary of that date");
    expect(p).toContain('inserting the words "one hundred twenty (120) days"');
    const start = plus(lastSig, 1);
    const [y, m, d] = ymd(start);
    const end = utc(y + 3, m, d - 1);
    const deadline = plus(end, -120);
    expect(f.key["q1"]).toBe(deadline);
    let disp = deadline;
    while (!(bd(disp) && nthBD(disp, 2) <= deadline)) disp = plus(disp, -1);
    expect(f.key["q2"]).toBe(disp);
    // q3-q4: the courier notice (email does not count under s.14.20), seven Business Days, the hand-delivered termination, the payment.
    expect(p).toContain("Except as to notices permitted or required under Sections 3 or 8");
    const courier = one(/(\d{4}-\d\d-\d\d) \| Provider -> Customer \| courier, dispatched/);
    const cureEnd = nthBD(nthBD(courier, 2), 7);
    expect(f.key["q3"]).toBe(cureEnd);
    const term = one(/(\d{4}-\d\d-\d\d) \| Provider -> Customer \| by hand, delivered (?:[0-4]|1[01]):\d\d a\.m\./);
    const paid = one(/(\d{4}-\d\d-\d\d) \| Customer -> Provider \| payment/);
    expect(f.key["q4"]).toBe(paid <= cureEnd || term <= cureEnd ? "none" : term);
    // q5: the ledger window before the first claim, without Pass-Through Charges or sales tax (Third Amendment).
    const first = one(/The claim accrued on (\d{4}-\d\d-\d\d)\./);
    const [fy, fm, fd] = ymd(first);
    const from = utc(fy - 1, fm, fd);
    let charges = 0;
    for (const r of p.matchAll(/^INV-\d+ \| \S+ \| ([^|]+) \| US\$([\d,]+) \| Paid (\d{4}-\d\d-\d\d)$/gm))
      if (r[3]! > from && r[3]! < first && !/Pass-Through|Sales tax/.test(r[1]!)) charges += money(r[2]!);
    const floor = money(one(/up to the greater of \$([\d,]+) or the charges paid by Customer to Provider/));
    const cap = Math.max(floor, charges);
    expect(f.key["q5"]).toBe(cap);
    // q6: cumulative 9.1(c) after the settlement, 9.1(b) uncapped, the Data Cap as raised by the countersigned letter, s.10 excludes lost profits.
    const settled = money(one(/Provider paid Customer US\$([\d,]+) on/));
    const direct = money(one(/direct damages from the service outage US\$([\d,]+)/));
    const property = money(one(/Customer-owned storage equipment US\$([\d,]+)/));
    const data = money(one(/corrupted Customer data US\$([\d,]+)/));
    const dataCap = money(one(/the amount of the Data Cap in Section 9\.3 of the Agreement \(added by the First Amendment\) is US\$([\d,]+)/));
    expect(p).toContain("including lost profits or savings");
    expect(f.key["q6"]).toBe(Math.min(direct, cap - settled) + property + Math.min(data, dataCap));
  });
  it("the traps are live: the email notice, the holidays, the unsigned and uncountersigned instruments", () => {
    expect(nthBD("2026-11-09", 7)).not.toBe(f.key["q3"]);
    expect(plus(nthBD(one(/(\d{4}-\d\d-\d\d) \| Provider -> Customer \| courier, dispatched/), 2), 7)).not.toBe(f.key["q3"]);
    expect(p).toMatch(/DRAFT - FOR DISCUSSION ONLY - NOT EXECUTED/);
    expect(p).toMatch(/Agreed: Harbor Mills LLC {2}_{4,}/);
  });
});
