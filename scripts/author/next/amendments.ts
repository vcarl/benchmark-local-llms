// Amendments ("which terms apply, and what do they come to"). Every packet is a realistic
// contract file of 8-15k characters around one master agreement whose body is real contract
// text from CUAD (vendor/cuad/clauses.json for the five operative slots, vendor/cuad/body.json
// for the insurance, audit, IP and covenant sections; CC-BY-4.0). Each packet stacks three or
// four competing instruments: signed and unsigned amendments, an amendment of an amendment, a
// rescission, a future or conditional effective date, an order form or statement of work with
// a scoped override, a side letter, and the agreement's own order-of-precedence clause. The
// prompt never states a precedence rule; the agreement's text carries every rule a reader needs
// (signed-writing rule, precedence, renewal-term arithmetic, computation of time).
//
// Questions have closed answers (number, date, state, document number) graded by json_matches
// over the whole object. About a third are multi-hop computations (non-renewal deadline after an
// amended renewal length, liability cap from an amended formula over a payment ledger), a third
// one computation or a "which document governs", a third lookups. Each question carries a worked
// justification (`why`), emitted as the YAML comment above the item; amendments.test.ts
// recomputes every computed answer independently.

import { readFileSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { type Generated, pick, type Rng, rngFor, shuffle } from "./common.js";
import { type RevisionItem, withScope } from "./revision-common.js";

type V = number | string;
type Slot = "term" | "convenience" | "cap" | "law" | "assign";
interface Clause {
  type: string;
  source: string;
  text: string;
  adapted_text?: string;
  span: string;
}
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const VENDOR = JSON.parse(readFileSync(path.join(HERE, "vendor/cuad/clauses.json"), "utf8")) as {
  license: string;
  source: string;
  revision: string;
  attribution: string;
  clauses: Clause[];
};
export const BODY = JSON.parse(readFileSync(path.join(HERE, "vendor/cuad/body.json"), "utf8")) as {
  clauses: { section: string; source: string; text: string }[];
};

export const AS_OF = "2026-12-04";
const SEC: Record<Slot, [string, string]> = {
  term: ["1.2", "Renewal"],
  convenience: ["2", "Termination for Convenience"],
  cap: ["4", "Limitation of Liability"],
  assign: ["5", "Assignment"],
  law: ["6", "Governing Law"],
};
const WORDS: Record<number, string> = {
  15: "fifteen", 30: "thirty", 45: "forty-five", 60: "sixty", 90: "ninety",
  120: "one hundred twenty", 180: "one hundred eighty",
};
const DAYS = [30, 45, 60, 90, 120, 180];
const STATES = ["Texas", "New York", "Delaware", "California", "Illinois", "Colorado", "Georgia"];
const MILLION_WORDS: Record<number, string> = { 2: "two", 3: "three", 4: "four" };
const fmt = (n: number) => n.toLocaleString("en-US");
const PARTIES = [
  ["Northvale Systems, Inc.", "Harbor Mills LLC"],
  ["Cobalt Ridge Software Ltd.", "Meridian Freight Co."],
  ["Pinecrest Analytics, Inc.", "Alder & Finch Partners LP"],
] as const;

// ---- dates (ISO strings, UTC) ----
const iso = (d: Date) => d.toISOString().slice(0, 10);
const MONTHS = "January February March April May June July August September October November December".split(" ");
export const longDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number) as [number, number, number];
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};
export const addDays = (s: string, n: number) => iso(new Date(Date.parse(`${s}T00:00:00Z`) + n * 864e5));
/** Same month and day `n` years on (the generator only uses days that exist in every year). */
const addYears = (s: string, n: number) => `${Number(s.slice(0, 4)) + n}${s.slice(4)}`;
/** First of the month `n` months after the month of `ym` ("YYYY-MM"). */
const addMonths = (ym: string, n: number) => {
  const [y, m] = ym.split("-").map(Number) as [number, number];
  const k = y * 12 + (m - 1) + n;
  return `${Math.floor(k / 12)}-${String((k % 12) + 1).padStart(2, "0")}`;
};
const day = (ym: string, d: number) => `${ym}-${String(d).padStart(2, "0")}`;
/** Schedule 1 to every agreement: the days, besides weekends, that are not Business Days. */
export const HOLIDAYS = [
  "2026-01-01", "2026-01-19", "2026-02-16", "2026-05-25", "2026-07-03", "2026-09-07", "2026-11-26", "2026-11-27", "2026-12-24", "2026-12-25", "2026-12-31",
  "2027-01-01", "2027-01-18", "2027-02-15", "2027-05-31", "2027-07-05", "2027-09-06", "2027-11-25", "2027-11-26", "2027-12-24", "2027-12-31",
  "2028-01-17", "2028-02-21", "2028-05-29", "2028-07-04", "2028-09-04", "2028-11-23", "2028-11-24", "2028-12-25",
];
const isBD = (s: string) => {
  const wd = new Date(`${s}T00:00:00Z`).getUTCDay();
  return wd !== 0 && wd !== 6 && !HOLIDAYS.includes(s);
};
/** The `n`th Business Day after day `s` (n >= 1). */
const addBD = (s: string, n: number) => {
  let d = s;
  for (let k = 0; k < n; ) if (isBD((d = addDays(d, 1)))) k++;
  return d;
};
/** How a notice was sent; times are 24-hour "HH:MM", recipient's local time. */
export type Sent =
  | { method: "hand"; date: string; time: string }
  | { method: "courier"; date: string }
  | { method: "email"; date: string; time: string; confirm: string; confirmTime: string };
/** Deemed receipt under s.11.2. */
const deemed = (n: Sent) => {
  const [d, t] = n.method === "courier" ? [addBD(n.date, 2), "12:00"] : n.method === "hand" ? [n.date, n.time] : [n.confirm, n.confirmTime];
  return t > "17:00" || !isBD(d) ? addBD(d, 1) : d;
};
const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number) as [number, number];
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "a.m." : "p.m."}`;
};
const sentText = (n: Sent) =>
  n.method === "courier"
    ? `by courier, dispatched on ${n.date}`
    : n.method === "hand"
      ? `by hand, delivered at ${clock(n.time)} on ${n.date}`
      : `by email at ${clock(n.time)} on ${n.date}; Supplier replied confirming receipt at ${clock(n.confirmTime)} on ${n.confirm}`;
/** Latest Business Day a courier can be dispatched so it is deemed received by `deadline`. */
const lastDispatch = (deadline: string) => {
  let d = deadline;
  while (!(isBD(d) && addBD(d, 2) <= deadline)) d = addDays(d, -1);
  return d;
};

/** End of the term running on `asOf`: the initial term, then renewals of `years`. */
const termEnd = (initialEnd: string, years: number, asOf = AS_OF) => {
  let e = initialEnd;
  while (e < asOf) e = addYears(e, years);
  return e;
};

// ---- the agreement ----
/** One agreement: a real clause per slot plus the value its span encodes. */
interface Base {
  clause: Record<Slot, Clause>;
  val: Record<Slot, V>;
  parties: readonly [string, string];
  date: string;
  initialEnd: string;
  title: string;
  body: { section: string; text: string }[];
}
const spanValue = (slot: Slot, c: Clause): V =>
  slot === "law" ? c.span : slot === "assign" ? "no" : slot === "cap" ? Number(c.span.replace(/[^\d]/g, "")) : Number(/\((\d+)\)/.exec(c.span)?.[1]);
const BAD_ASSIGN = /Unless|provided herein|successors and assigns|subcontract/;
/** The one CUAD renewal clause that states both the renewal length and a deadline before expiry. */
const RENEWAL = VENDOR.clauses.find((c) => c.text.startsWith("This Agreement shall be automatically renewed for successive one year periods")) as Clause;

function makeBase(rng: Rng, initialEnd: string): Base {
  const pool = (slot: Slot) =>
    VENDOR.clauses.filter(
      (c) =>
        c.type === { term: "renewal-notice", convenience: "termination-convenience", cap: "liability-cap", law: "governing-law", assign: "anti-assignment" }[slot] &&
        !(slot === "assign" && BAD_ASSIGN.test(c.text)) &&
        !(slot === "convenience" && /Initial Term|desired date/.test(c.text)),
    );
  const clause = {
    term: RENEWAL,
    convenience: pick(rng, pool("convenience")),
    cap: pick(rng, pool("cap")),
    assign: pick(rng, pool("assign")),
    law: pick(rng, pool("law")),
  };
  const val = Object.fromEntries(Object.entries(clause).map(([s, c]) => [s, spanValue(s as Slot, c)])) as Record<Slot, V>;
  return {
    clause, val,
    parties: pick(rng, PARTIES),
    date: addDays(addYears(initialEnd, -3), 1),
    initialEnd,
    title: pick(rng, ["MASTER SERVICES AGREEMENT", "SUPPLY AND SERVICES AGREEMENT", "STRATEGIC ALLIANCE AGREEMENT"]),
    body: BODY.clauses.filter(() => rng() < 0.7),
  };
}
const text = (c: Clause) => c.adapted_text ?? c.text;
const spanFor = (slot: Slot, c: Clause, v: V): string => {
  if (slot === "law") return String(v);
  if (slot === "cap")
    return c.span.startsWith("one million")
      ? `${MILLION_WORDS[Number(v) / 1e6]} million US Dollars (US$${fmt(Number(v))})`
      : `${c.span.startsWith("U.S.") ? "U.S." : ""}$${fmt(Number(v))}`;
  return `${WORDS[Number(v)]} (${v})`;
};
/** A different value for `slot`, from the clause-appropriate range. */
const other = (rng: Rng, slot: Slot, c: Clause, not: V[] = []): V => {
  const opts: V[] =
    slot === "law" ? STATES : slot === "cap" ? (c.span.startsWith("one million") ? [2e6, 3e6, 4e6] : [10_000, 50_000, 100_000, 2_000_000, 10_000_000]) : DAYS;
  return pick(rng, opts.filter((o) => !not.includes(o) && o !== spanValue(slot, c)));
};
const SENT = "Notwithstanding the foregoing, either Party may assign this Agreement without such consent to a successor to all or substantially all of its business or assets to which this Agreement relates, on written notice to the other Party.";
const secRef = (slot: Slot) => `Section ${SEC[slot][0]} (${SEC[slot][1]})`;
/** Operative drafting: `Section N ... is hereby amended ...` turning `from` into `to`. */
const edit = (b: Base, slot: Slot, from: V, to: V, scope = ""): string => {
  if (slot === "assign")
    return to === "yes"
      ? `${scope}${secRef(slot)} of the Agreement is hereby amended by adding the following sentence at the end of the Section: "${SENT}"`
      : `${scope}${secRef(slot)} of the Agreement is hereby amended by deleting the last sentence of the Section.`;
  const noun = slot === "law" ? "the word" : "the words";
  const c = b.clause[slot];
  return `${scope}${secRef(slot)} of the Agreement is hereby amended by deleting ${noun} "${spanFor(slot, c, from)}" and inserting ${noun} "${spanFor(slot, c, to)}" in their place.`;
};
const renewalLength = (from: number, to: number) =>
  `${secRef("term")} of the Agreement is hereby amended by deleting the words "${YEARS[from]} year periods" and inserting the words "${YEARS[to]} year periods" in their place.`;
const YEARS: Record<number, string> = { 1: "one", 2: "two", 3: "three" };
/** The clause text with the slot at value `v`. */
const clauseAt = (b: Base, slot: Slot, v: V): string => {
  const c = b.clause[slot];
  if (slot === "assign") return v === "yes" ? `${text(c)} ${SENT}` : text(c);
  return text(c).replace(spanFor(slot, c, spanValue(slot, c)), spanFor(slot, c, v));
};
const restate = (b: Base, slot: Slot, v: V): string =>
  `${secRef(slot)} of the Agreement is hereby amended and restated in its entirety to read as follows:\n\n"${SEC[slot][0]}. ${clauseAt(b, slot, v)}"`;

/** The cap formula an amendment can substitute for Section 4. */
interface Formula { floor: number; mult: number; months: number; dataCap: number }
const MONTH_WORDS: Record<number, string> = { 6: "six", 12: "twelve" };
const multWords = (m: number) => `${YEARS[m]} times`;
const formulaText = (f: Formula) =>
  `4.1 Except for Customer's obligation to pay Fees, each Party's total liability arising out of or relating to this Agreement for all claims arising from any one event shall not exceed the greater of (a) US$${fmt(f.floor)} and (b) ${multWords(f.mult)} the Fees paid by Customer during the ${MONTH_WORDS[f.months]} (${f.months}) months immediately preceding the date of that event (the "General Cap"). 4.2 The General Cap does not apply to liability for breach of Section 14 (Confidentiality), which is not limited. 4.3 Supplier's total liability for claims arising from a Security Incident is limited to US$${fmt(f.dataCap)} (the "Data Cap"); those claims are subject only to the Data Cap and do not count toward the General Cap. "Security Incident" means unauthorised access to Customer data held by Supplier.`;
const restateCap = (f: Formula) =>
  `${secRef("cap")} of the Agreement is hereby amended and restated in its entirety to read as follows:\n\n"4. Limitation of Liability. ${formulaText(f)}"`;

interface Doc { head: string; body: string }
const titleCase = (t: string) => t.toLowerCase().replace(/(^|\s)\S/g, (x) => x.toUpperCase());
const PREC_DEFAULT = "If this Agreement conflicts with a statement of work or order form, this Agreement prevails. ";
function agreement(b: Base, precedence = PREC_DEFAULT): Doc {
  const [s, c] = b.parties;
  const sec = (slot: Slot) => `${SEC[slot][0]}. ${SEC[slot][1]}. ${text(b.clause[slot])}`;
  const bodySecs = ["Insurance", "Records and Audit", "Trademarks and Intellectual Property", "General Covenants"].map(
    (h, i) => `${7 + i}. ${h}. ${b.body.filter((x) => x.section === h).map((x) => x.text).join(" ")}`,
  );
  return {
    head: `${b.title} (dated ${longDate(b.date)})`,
    body: [
      `This ${titleCase(b.title)} (the "Agreement") is made as of ${longDate(b.date)} (the "Effective Date") between ${s} ("Supplier") and ${c} ("Customer"). Supplier will provide services to Customer under statements of work or order forms that refer to this Agreement.`,
      `1. Term and Renewal.\n1.1 Initial Term. This Agreement begins on the Effective Date and continues until ${longDate(b.initialEnd)} (the "Initial Term").\n1.2 Renewal. ${text(b.clause.term)}\n1.3 Renewal Terms. Each renewal term begins on the day after the preceding term ends and lasts for the renewal period stated in Section 1.2, ending on the anniversary of the last day of the preceding term (for a one-year period) or on the corresponding later anniversary (for a longer period).`,
      sec("convenience"),
      `3. Fees and Payment. Customer will pay the fees set out in each statement of work or order form. "Fees" means the amounts invoiced by Supplier under this Agreement, including amounts re-invoiced to Customer for third-party costs. Supplier will invoice monthly in advance, and Customer will pay each undisputed invoice within thirty (30) days of the invoice date. Fees are paid on the date Supplier receives cleared funds.`,
      sec("cap"), sec("assign"), sec("law"),
      ...bodySecs,
      "11. Notices; Computation of Time. 11.1 Notices under this Agreement must be in writing and sent to the receiving Party's address stated above by hand, by a nationally recognised courier, or by email. 11.2 A notice is deemed received: (a) if delivered by hand, when delivered; (b) if sent by courier, on the second Business Day after the day it is dispatched; (c) if sent by email, only if the recipient confirms receipt in writing (an automatic reply is not a confirmation), and then when the confirmation is sent. A notice that would be deemed received after 5:00 p.m. (recipient's local time) or on a day that is not a Business Day is instead deemed received on the next Business Day. 11.3 \"Business Day\" means a day other than a Saturday, a Sunday or a day listed in Schedule 1. 11.4 A notice that must be given at least a number of days before a date is timely only if it is deemed received no later than the day that falls that number of calendar days before that date. 11.5 Where a notice takes effect a number of days after it is given, it takes effect on the day that falls that number of calendar days after the day it is deemed received.",
      "12. Amendments. No amendment, waiver or modification of this Agreement is effective unless it is in writing and signed by an authorised officer of each Party. An amendment takes effect on the date it is signed unless it states a later effective date or a condition.",
      `13. Order of Precedence; Entire Agreement. ${precedence}This Agreement, with its schedules and any signed amendments, is the entire agreement of the Parties on its subject and replaces all earlier discussions.`,
      "14. Confidentiality. Each Party will keep the other Party's confidential information confidential, use it only to perform this Agreement, and disclose it only to its personnel and advisers who need to know it and are bound by duties of confidence.",
      "15. Termination of Order Forms and Statements of Work for Breach. If a Party materially breaches an order form or statement of work and does not cure the breach within thirty (30) days after it is deemed to receive written notice describing the breach, the other Party may terminate that order form or statement of work by a further written notice, which takes effect when it is deemed received. The cure period ends at the end of the thirtieth day after the breach notice is deemed received. A termination notice deemed received before the cure period ends is of no effect.",
      `Schedule 1 (Holidays): ${HOLIDAYS.join(", ")}.`,
      `[Signed for ${s} by Dana Whitlock, Chief Executive Officer, and for ${c} by Priya Raman, President.]`,
    ].join("\n\n"),
  };
}
const ORD = ["First", "Second", "Third", "Fourth"];
const signed = (b: Base, d: string) =>
  `IN WITNESS WHEREOF, the Parties have executed this instrument as of ${longDate(d)}.\n\n${b.parties[0]}  By: /s/ Dana Whitlock, Chief Executive Officer\n${b.parties[1]}  By: /s/ Priya Raman, President`;
const amendment = (b: Base, n: number, d: string, ops: string[], extra = "", recital = "The Parties wish to amend the Agreement as set out below."): Doc => ({
  head: `${ORD[n - 1]!.toUpperCase()} AMENDMENT TO ${b.title} (dated ${longDate(d)})`,
  body: `This ${ORD[n - 1]} Amendment (the "Amendment") to the ${titleCase(b.title)} dated ${longDate(b.date)} (the "Agreement") between ${b.parties[0]} ("Supplier") and ${b.parties[1]} ("Customer") is made as of ${longDate(d)}.\n\nRECITALS. ${recital} Capitalised terms not defined in this Amendment have the meanings given in the Agreement.\n\n${ops.map((o, i) => `${i + 1}. ${o}`).join("\n\n")}\n\n${ops.length + 1}. Except as expressly amended by this Amendment, the Agreement remains unchanged and in full force.${extra ? `\n\n${extra}` : ""}\n\n${signed(b, d)}`,
});
const draftDoc = (b: Base, n: number, d: string, ops: string[]): Doc => ({
  head: `PROPOSED ${ORD[n - 1]!.toUpperCase()} AMENDMENT (DRAFT v3, circulated ${longDate(d)})`,
  body: `DRAFT - FOR DISCUSSION ONLY - NOT EXECUTED\n\nCirculated by Supplier's counsel for Customer's comments on ${longDate(d)}. Customer has not responded.\n\n${ops.map((o, i) => `${i + 1}. ${o}`).join("\n\n")}\n\n${b.parties[0]}  By: ____________________\n${b.parties[1]}  By: ____________________`,
});
const letter = (b: Base, d: string, bothSign: boolean, what: string): Doc => ({
  head: `LETTER AGREEMENT (dated ${longDate(d)})`,
  body: `Dear ${b.parties[1]}:\n\nFurther to our recent discussions, and in consideration of your continued business, ${b.parties[0]} agrees that ${what}\n\nPlease countersign below to confirm your agreement.\n\nSincerely,\n${bothSign ? `${b.parties[0]}  /s/ Dana Whitlock, Chief Executive Officer\n\nAgreed and accepted: ${b.parties[1]}  /s/ Priya Raman, President` : `${b.parties[0]}  /s/ Marcus Hale, Vice President, Sales\n\nAgreed and accepted: ${b.parties[1]}  ____________________`}`,
});
const SERVICES = [
  "host and maintain Customer's order portal, including monitoring, patching and backups",
  "migrate Customer's legacy ledger to the new finance platform and reconcile opening balances",
  "provide quarterly operational reporting and a named service manager",
];
const sow = (b: Base, n: number, d: string): Doc => ({
  head: `STATEMENT OF WORK NO. ${n} (dated ${longDate(d)})`,
  body: `This Statement of Work is entered into under the ${titleCase(b.title)} between ${b.parties[0]} and ${b.parties[1]} dated ${longDate(b.date)} and is governed by it. Services: Supplier will ${SERVICES[n - 1]}. Fees: as invoiced monthly under Section 3 of the Agreement. Acceptance: deliverables are accepted on Customer's written sign-off.\n\nAccepted: /s/ Dana Whitlock (Supplier)  /s/ Priya Raman (Customer)`,
});
const orderForm = (b: Base, n: number, d: string, lines: string[]): Doc => ({
  head: `ORDER FORM NO. ${n} (dated ${longDate(d)})`,
  body: `Customer: ${b.parties[1]}. Supplier: ${b.parties[0].replace(/\.$/, "")}. Agreement: the ${titleCase(b.title)} dated ${longDate(b.date)}.\n\n${lines.join("\n")}\n\nAccepted: /s/ Dana Whitlock (Supplier)  /s/ Priya Raman (Customer)`,
});

// ---- payment ledger ----
interface Ledger { doc: Doc; payments: { amount: number; paid: string; pass: boolean }[] }
/**
 * Monthly invoices on the 1st, paid on day 9-22 of the same month, from well before the
 * window through November 2026. Wrinkles a billing ledger really has: the invoice for the
 * month in which the window opens is paid late (early the next month, so inside the window);
 * one invoice inside the window is disputed and unpaid; an add-on order form bills from
 * `addOn`; and every third month a third-party licence cost is re-invoiced at cost.
 */
function ledger(rng: Rng, b: Base, event: string, months: number): Ledger {
  const f1 = pick(rng, [14_500, 18_750, 22_400, 26_300]);
  const f2 = pick(rng, [3_200, 4_850, 6_100]);
  const pt = pick(rng, [2_940, 3_615, 5_120]);
  const evYm = event.slice(0, 7);
  const lateYm = addMonths(evYm, -months);
  const start = addMonths(lateYm, -2);
  const addOn = addMonths(evYm, -Math.floor(months / 2) - 1);
  const unpaidYm = addMonths(evYm, -1 - Math.floor(rng() * (months - 3)));
  const rows: string[] = [];
  const payments: Ledger["payments"] = [];
  let inv = 2041 + Math.floor(rng() * 200);
  let i = 0;
  for (let ym = start; ym <= "2026-11"; ym = addMonths(ym, 1), i++) {
    const paid = ym === lateYm ? day(addMonths(ym, 1), 3 + Math.floor(rng() * 6)) : day(ym, 9 + Math.floor(rng() * 14));
    const status = ym === unpaidYm ? "Disputed - unpaid" : `Paid ${paid}`;
    rows.push(`INV-${inv++} | ${day(ym, 1)} | Order Form No. 1 - monthly service fee | US$${fmt(f1)} | ${status}`);
    if (ym !== unpaidYm) payments.push({ amount: f1, paid, pass: false });
    if (ym >= addOn) {
      rows.push(`INV-${inv++} | ${day(ym, 1)} | Order Form No. 2 - monthly add-on fee | US$${fmt(f2)} | Paid ${paid}`);
      payments.push({ amount: f2, paid, pass: false });
    }
    if (i % 3 === 1 && ym !== unpaidYm) {
      rows.push(`INV-${inv++} | ${day(ym, 1)} | Third-party licence cost re-invoiced at cost | US$${fmt(pt)} | Paid ${paid}`);
      payments.push({ amount: pt, paid, pass: true });
    }
  }
  return {
    payments,
    doc: {
      head: `STATEMENT OF ACCOUNT (prepared by Supplier's billing team, ${longDate("2026-12-01")})`,
      body: `Customer: ${b.parties[1]}. Agreement: ${titleCase(b.title)} dated ${longDate(b.date)}. Every line was invoiced under the Agreement. The status column shows the date Supplier received cleared funds.\n\nInvoice | Invoice date | Description | Amount | Status\n${rows.join("\n")}`,
    },
  };
}
const capOf = (f: Formula, l: Ledger, event: string, excludePass: boolean) => {
  const from = `${addMonths(event.slice(0, 7), -f.months)}${event.slice(7)}`;
  const paid = l.payments.filter((p) => p.paid > from && p.paid < event && !(excludePass && p.pass)).reduce((s, p) => s + p.amount, 0);
  return { paid, cap: Math.max(f.floor, f.mult * paid), from };
};
const REDEFINE_FEES = `The definition of "Fees" in Section 3 (Fees and Payment) of the Agreement is hereby amended and restated to read: "Fees" means the amounts invoiced by Supplier under this Agreement, excluding amounts re-invoiced to Customer for third-party costs.`;

// ---- questions ----
/** How a computed answer is derived; amendments.test.ts recomputes each one independently. */
export type Calc =
  | { kind: "deadline" | "dispatch"; initialEnd: string; years: number; notice: number }
  | { kind: "notice"; sent: Sent; days: number }
  | { kind: "cap"; formula: Formula; event: string; excludePass: boolean }
  | { kind: "claim"; formula: Formula; event: string; excludePass: boolean; general: number; confidentiality: number; data: number }
  | { kind: "cureEnd"; breach: Sent }
  | { kind: "cureTerm"; breach: Sent; cured: string; term: Sent };
interface Q { text: string; fmt: string; ans: V; why: string; calc?: Calc }
type Key = Record<string, V>;
export type Level = "hard" | "medium" | "easy";
interface Scn { level: Level; docs: Doc[]; qs: Q[]; wrong: V[][] }
const NUM = "number";
const CURE_DAYS = 30;
const DATE = "date, YYYY-MM-DD";
const DATE_OR_NONE = 'date, YYYY-MM-DD, or "none"';
const DOCNO = "document number, integer";
const USD = "number of US dollars, no currency symbol or commas";
const ask: Record<Slot, string> = {
  term: "How many days before the end of a term must a notice of non-renewal be received",
  convenience: "How many days of written notice must be given to terminate for convenience",
  cap: "What is the dollar limit on liability under the Limitation of Liability section",
  law: "The law of which State governs the Agreement",
  assign: "May a Party assign the Agreement to a successor to substantially all of its business without the other Party's consent",
};
const fmtOf = (slot: Slot) => (slot === "cap" ? "number, no currency symbol or commas" : slot === "law" ? "State name" : slot === "assign" ? '"yes" or "no"' : NUM);
const look = (slot: Slot, ans: V, why: string, tail = ""): Q => ({ text: `${ask[slot]}${tail}?`, fmt: fmtOf(slot), ans, why });
const deadlineQ = (b: Base, years: number, notice: number, why: string): Q => {
  const end = termEnd(b.initialEnd, years);
  const ans = addDays(end, -notice);
  return {
    text: `Customer wants the Agreement to expire at the end of the term that is running on ${AS_OF} instead of renewing. What is the last date on which Customer's notice of non-renewal can be deemed received for that to happen?`,
    fmt: DATE, ans,
    why: `${why} Term running on ${AS_OF} ends ${end} (initial term ends ${b.initialEnd}; renewal periods of ${years} year(s)). Notice period ${notice} days; by s.11.4, ${end} - ${notice} days = ${ans}.`,
    calc: { kind: "deadline", initialEnd: b.initialEnd, years, notice },
  };
};
const dispatchQ = (b: Base, years: number, notice: number): Q => {
  const dl = addDays(termEnd(b.initialEnd, years), -notice);
  const ans = lastDispatch(dl);
  return {
    text: "If Customer sends that notice of non-renewal by courier, what is the last Business Day on which it can be dispatched and still be timely?",
    fmt: DATE, ans,
    why: `Deadline ${dl}; a courier is deemed received on the second Business Day after dispatch (s.11.2(b)), counting around weekends and the Schedule 1 holidays; dispatch on ${ans} is deemed received ${addBD(ans, 2)}, the next Business Day would be too late.`,
    calc: { kind: "dispatch", initialEnd: b.initialEnd, years, notice },
  };
};
const noticeQ = (what: string, sent: Sent, days: number, why: string): Q => {
  const r = deemed(sent);
  const ans = addDays(r, days);
  return {
    text: `${what} was sent ${sentText(sent)}. On what date does the termination take effect?`,
    fmt: DATE, ans,
    why: `${why} Deemed received ${r} under s.11.2 (Business Days, the 5:00 p.m. rule, Schedule 1); notice period ${days} days; by s.11.5, ${r} + ${days} days = ${ans}.`,
    calc: { kind: "notice", sent, days },
  };
};
const capQ = (f: Formula, l: Ledger, event: string, excludePass: boolean, why: string): Q => {
  const { paid, cap, from } = capOf(f, l, event, excludePass);
  return {
    text: `A claim against Supplier arises from a single event that occurred on ${event}. What is the General Cap that applies to claims arising from that event?`,
    fmt: USD,
    ans: cap,
    why: `${why} Fees paid after ${from} and before ${event} (the late-paid invoice counts, the disputed unpaid one does not; re-invoiced third-party costs ${excludePass ? "are excluded from Fees by the redefinition" : "are Fees under Section 3 as in force at the event"}) = ${paid}; max(${f.floor}, ${f.mult} x ${paid}) = ${cap}.`,
    calc: { kind: "cap", formula: f, event, excludePass },
  };
};
const claimQ = (rng: Rng, f: Formula, l: Ledger, event: string, excludePass: boolean): Q => {
  const gc = capOf(f, l, event, excludePass).cap;
  const general = Math.round((gc * pick(rng, [0.8, 1.35])) / 1000) * 1000;
  const confidentiality = pick(rng, [45_000, 82_500, 130_000]);
  const data = f.dataCap + pick(rng, [-60_000, 75_000]);
  const ans = Math.min(general, gc) + confidentiality + Math.min(data, f.dataCap);
  return {
    text: `Arising from that same event, Customer has proven losses of US$${fmt(general)} from service failures, US$${fmt(confidentiality)} from Supplier's breach of Section 14 (Confidentiality), and US$${fmt(data)} from a Security Incident. In total, what is the most Customer can recover from Supplier for these losses?`,
    fmt: USD, ans,
    why: `General Cap ${gc}: min(${general}, ${gc}) + confidentiality uncapped ${confidentiality} (s.4.2) + min(${data}, Data Cap ${f.dataCap}) (s.4.3, outside the General Cap) = ${ans}.`,
    calc: { kind: "claim", formula: f, event, excludePass, general, confidentiality, data },
  };
};
type CureKind = "effective" | "premature" | "cured";
/** A breach, a cure period and a termination for breach of one order form or SOW, recorded in a correspondence log. */
function cure(rng: Rng, b: Base, target: string, kind: CureKind): { docs: Doc[]; qs: Q[]; wrong: V[] } {
  let d1 = date(rng, 2026, pick(rng, [8, 9]));
  while (!isBD(d1)) d1 = addDays(d1, 1);
  const d0 = addDays(d1, -pick(rng, [5, 6, 7]));
  const breach: Sent = { method: "courier", date: d1 };
  const end = addDays(deemed(breach), CURE_DAYS);
  let t = addDays(end, kind === "premature" ? -pick(rng, [2, 3, 5]) : pick(rng, [1, 3, 4]));
  while (!isBD(t)) t = addDays(t, kind === "premature" ? -1 : 1);
  const term: Sent = { method: "hand", date: t, time: pick(rng, ["17:40", "16:15", "17:25"]) };
  const tr = deemed(term);
  const cured = kind === "cured" ? addDays(end, -pick(rng, [2, 4, 6])) : addDays(tr > end ? tr : end, pick(rng, [3, 5, 8]));
  assert(cured < AS_OF && t < AS_OF, "cure facts precede the as-of date");
  const ans = kind === "effective" ? tr : "none";
  const log: [string, string][] = [
    [d0, `${d0} | Customer -> Supplier | email, 3:12 p.m. | Notice of material breach of ${target} (an agreed delivery milestone was missed). An automatic out-of-office reply was received; Supplier sent no other response.`],
    [d1, `${d1} | Customer -> Supplier | courier, dispatched | The same notice of material breach of ${target}, sent by courier.`],
    [cured, `${cured} | Supplier -> Customer | email, 10:05 a.m. | Supplier reports the milestone delivered. Customer's project lead confirmed in writing the same day that the breach was cured on ${cured}.`],
    [t, `${t} | Customer -> Supplier | by hand, delivered ${clock(term.time)} | Notice terminating ${target} under Section 15 of the Agreement for uncured breach.`],
  ];
  const doc: Doc = {
    head: `CORRESPONDENCE LOG - ${target.toUpperCase()} (kept by Customer's contracts team)`,
    body: `Date | From -> To | Method | Entry\n${log.sort((x, y) => x[0].localeCompare(y[0])).map((x) => x[1]).join("\n")}`,
  };
  const whyEnd = `The email notice was never confirmed (an automatic reply is not a confirmation, s.11.2(c)); the courier notice dispatched ${d1} is deemed received ${deemed(breach)}; cure period ends ${deemed(breach)} + 30 days = ${end}.`;
  return {
    docs: [doc],
    qs: [
      { text: `On what date did the cure period for the breach of ${target} end?`, fmt: DATE, ans: end, why: whyEnd, calc: { kind: "cureEnd", breach } },
      {
        text: `On what date did Customer's termination of ${target} for breach take effect?`, fmt: DATE_OR_NONE, ans,
        why: kind === "cured" ? `Breach cured ${cured}, within the cure period ending ${end}; no right to terminate arose.` : kind === "premature" ? `Termination notice deemed received ${tr}, before the cure period ended ${end}; of no effect under s.15.` : `Termination notice delivered ${t} at ${clock(term.time)}, deemed received ${tr} (s.11.2), after the cure period ended ${end} and while the breach was uncured (cured only ${cured}).`,
        calc: { kind: "cureTerm", breach, cured, term },
      },
    ],
    wrong: [addDays(d0, CURE_DAYS), kind === "effective" ? "none" : t],
  };
}
const docNo = (docs: Doc[], d: Doc) => docs.indexOf(d) + 1;
const date = (rng: Rng, y: number, m: number) => `${y}-${String(m).padStart(2, "0")}-${String(10 + Math.floor(rng() * 15))}`;
const eventDate = (rng: Rng) => `2026-${pick(rng, ["09", "10", "11"])}-${pick(rng, ["26", "27", "28"])}`;
const INITIAL_PAST = ["2026-03-31", "2026-06-30", "2026-09-30"];
const INITIAL_FUTURE = ["2027-03-31", "2027-06-30", "2027-09-30"];
const assert = (ok: boolean, msg: string) => {
  if (!ok) throw new Error(`amendments: ${msg}`);
};
/** Wrong readings: the key with the listed answers replaced. */
const traps = (qs: Q[], ...subs: Record<number, V>[]): V[][] => subs.map((s) => qs.map((q, i) => (i in s ? (s[i] as V) : q.ans)));
const OF3 = (b: Base, rng: Rng) => orderForm(b, 3, date(rng, 2026, 1), ["Services: data migration project, delivered against the milestones in the attached plan.", "Fees: fixed fee, invoiced on acceptance of each milestone."]);
/** A courier dispatch in late December, where the Schedule 1 holidays move deemed receipt. */
const xmasCourier = (rng: Rng): Sent => ({ method: "courier", date: pick(rng, ["2026-12-22", "2026-12-23", "2026-12-29", "2026-12-30"]) });
const lateEmail = (rng: Rng): Sent => {
  const d = pick(rng, ["2026-12-11", "2026-12-18", "2026-12-23"]);
  return { method: "email", date: d, time: "18:20", confirm: addDays(d, pick(rng, [1, 3])), confirmTime: pick(rng, ["17:35", "09:05"]) };
};

// ---- the fourteen packets: family -> [seed 0, seed 1] ----
type Make = (rng: Rng) => Scn;

/** HARD. Signed A1 lengthens renewal and notice; unsigned draft would undo it; OF2 overrides s.2 expressly; email notice; breach and cure of OF1. */
const draft0: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_PAST));
  const n1 = other(rng, "term", b.clause.term, [30, 180]) as number;
  const n2 = other(rng, "term", b.clause.term, [n1, 180]) as number;
  const z = other(rng, "convenience", b.clause.convenience) as number;
  const capD = other(rng, "cap", b.clause.cap);
  const d1 = date(rng, 2025, 5);
  assert(d1 < b.initialEnd, "renewal change before initial term ends");
  const A1 = amendment(b, 1, d1, [edit(b, "term", 30, n1), renewalLength(1, 2)]);
  const O1 = orderForm(b, 1, date(rng, 2024, 2), ["Services: managed hosting and support, and the data migration milestones in the attached plan.", "Fees: monthly, as invoiced under Section 3 of the Agreement."]);
  const O2 = orderForm(b, 2, date(rng, 2025, 11), ["Services: data warehouse onboarding and analyst training.", `Notwithstanding Section 2 of the Agreement, the notice period for terminating the services under this Order Form for convenience is ${spanFor("convenience", b.clause.convenience, z)} days.`]);
  const D = draftDoc(b, 2, date(rng, 2026, 10), [edit(b, "term", n1, n2), renewalLength(2, 1), edit(b, "cap", b.val.cap, capD)]);
  const prec = "If this Agreement conflicts with an order form, this Agreement prevails unless the order form expressly identifies the Section of this Agreement it overrides, in which case the order form prevails for the services under it. ";
  const C = cure(rng, b, "Order Form No. 1", "effective");
  const docs = [agreement(b, prec), O1, A1, O2, D, ...C.docs];
  const sent = lateEmail(rng);
  const qs = [
    deadlineQ(b, 2, n1, `First Amendment (signed) sets notice to ${n1} days and renewal periods to two years; the draft second amendment is unsigned (s.12) and changes nothing.`),
    dispatchQ(b, 2, n1),
    noticeQ("Customer's written notice terminating Order Form No. 2 for convenience", sent, z, "Order Form No. 2 expressly identifies Section 2, so under s.13 its period governs its services."),
    ...C.qs,
    { text: "Which document sets the renewal notice period now in force?", fmt: DOCNO, ans: docNo(docs, A1), why: "The signed First Amendment changed Section 1.2; the later draft is unsigned." },
  ];
  return {
    level: "hard", docs, qs,
    wrong: traps(qs,
      { 0: addDays(termEnd(b.initialEnd, 1), -n2), 5: docNo(docs, D) },
      { 0: addDays(termEnd(b.initialEnd, 1), -n1) },
      { 1: addBD(lastDispatch(qs[0]!.ans as string), 1) },
      { 2: addDays(sent.date, z) },
      { 3: C.wrong[0]!, 4: C.wrong[1]! },
    ),
  };
};

/** MEDIUM. Signed A1 changes s.2; unsigned draft changes it again and the law; uncountersigned letter; courier notice over the holidays. */
const draft1: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const c1 = other(rng, "convenience", b.clause.convenience) as number;
  const c2 = other(rng, "convenience", b.clause.convenience, [c1]);
  const law2 = other(rng, "law", b.clause.law);
  const A1 = amendment(b, 1, date(rng, 2025, 7), [edit(b, "convenience", b.val.convenience, c1)]);
  const D = draftDoc(b, 2, date(rng, 2026, 11), [edit(b, "convenience", c1, c2), edit(b, "law", b.val.law, law2)]);
  const L = letter(b, date(rng, 2026, 3), false, "the notice period in Section 1.2 (Renewal) of the Agreement is ninety (90) days.");
  const docs = [agreement(b), A1, L, D];
  const sent = xmasCourier(rng);
  const qs = [
    noticeQ("Customer's written notice terminating the Agreement for convenience", sent, c1, `Signed First Amendment sets Section 2 to ${c1} days; the draft is unsigned.`),
    look("law", b.val.law, "Only the unsigned draft changes Section 6."),
    look("term", 30, "The letter is signed only by a sales VP and not countersigned, so it fails s.12; Section 1.2 stays at 30 days."),
    { text: "Which document sets the termination-for-convenience notice period now in force?", fmt: DOCNO, ans: docNo(docs, A1), why: "The signed First Amendment." },
  ];
  return {
    level: "medium", docs, qs,
    wrong: traps(qs, { 0: addDays(deemed(sent), Number(c2)), 1: law2, 3: docNo(docs, D) }, { 0: addDays(sent.date, c1) }, { 0: addDays(addDays(sent.date, 2), c1) }, { 2: 90 }),
  };
};

/** MEDIUM. A1 scoped to SOW 2; A2 changes the law from a future date; uncountersigned letter; email notice; breach and cure of SOW 1. */
const scoped0: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const s = other(rng, "convenience", b.clause.convenience) as number;
  const l = other(rng, "convenience", b.clause.convenience, [s]);
  const law2 = other(rng, "law", b.clause.law);
  const eff = "2027-02-01";
  const A1 = amendment(b, 1, date(rng, 2025, 6), [edit(b, "convenience", b.val.convenience, s, "For the purposes of Statement of Work No. 2 only, ")]);
  const A2 = amendment(b, 2, date(rng, 2026, 11), [edit(b, "law", b.val.law, law2)], `This Amendment takes effect on ${longDate(eff)}. Until then the Agreement continues unchanged.`);
  const L = letter(b, date(rng, 2026, 4), false, `the notice period in Section 2 (Termination for Convenience) of the Agreement is ${spanFor("convenience", b.clause.convenience, l)} days for all services.`);
  const C = cure(rng, b, "Statement of Work No. 1", "premature");
  const docs = [agreement(b), sow(b, 1, date(rng, 2024, 9)), sow(b, 2, date(rng, 2025, 5)), A1, sow(b, 3, date(rng, 2026, 1)), L, A2, ...C.docs];
  const sent = lateEmail(rng);
  const qs = [
    noticeQ("Customer's written notice terminating the services under Statement of Work No. 2 for convenience", sent, s, `First Amendment applies to SOW 2 only and sets ${s} days; the letter is not countersigned.`),
    look("convenience", b.val.convenience, "SOW 3 is outside the First Amendment's scope and the letter fails s.12.", " for services under Statement of Work No. 3"),
    look("law", b.val.law, `Second Amendment takes effect ${eff}, after ${AS_OF}.`),
    ...C.qs,
  ];
  return {
    level: "medium", docs, qs,
    wrong: traps(qs, { 0: addDays(deemed(sent), Number(l)), 1: l, 2: law2 }, { 0: addDays(sent.date, s) }, { 1: s }, { 3: C.wrong[0]!, 4: C.wrong[1]! }),
  };
};

/** HARD. A1 restates the cap (fee formula, carve-outs, data cap); A2 (signed, effective 2027-01-01) doubles the multiple, redefines Fees and sets renewal notice; ledger. */
const future0: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const event = eventDate(rng);
  const L = ledger(rng, b, event, 12);
  const f: Formula = { floor: pick(rng, [100_000, 150_000]), mult: 1, months: 12, dataCap: pick(rng, [250_000, 500_000]) };
  const n = pick(rng, [60, 90, 120]);
  const eff = "2027-01-01";
  assert(addDays(termEnd(b.initialEnd, 1), -n) > eff, "amended notice period governs the deadline");
  const A1 = amendment(b, 1, date(rng, 2025, 3), [restateCap(f)]);
  const A2 = amendment(b, 2, date(rng, 2026, 10), [`Section 4.1 of the Agreement, as restated by Paragraph 1 of the First Amendment, is hereby amended by deleting the words "${multWords(1)}" and inserting the words "${multWords(2)}" in their place.`, REDEFINE_FEES, edit(b, "term", 30, n)], `This Amendment takes effect on ${longDate(eff)} (the "Amendment Effective Date"). Until then the Agreement, as amended by the First Amendment, continues unchanged.`);
  const docs = [agreement(b), A1, L.doc, A2];
  const qs = [
    capQ(f, L, event, false, `First Amendment formula applies; the Second Amendment (two-times multiple, narrower Fees) only takes effect ${eff}, after the event.`),
    claimQ(rng, f, L, event, false),
    deadlineQ(b, 1, n, `The Second Amendment's ${n}-day period is in effect from ${eff}, before the notice deadline, so it governs.`),
    dispatchQ(b, 1, n),
    { text: "On what date does the Second Amendment take effect?", fmt: DATE, ans: eff, why: "Stated in the Second Amendment." },
  ];
  const two = { ...f, mult: 2 };
  return {
    level: "hard", docs, qs,
    wrong: traps(qs,
      { 0: capOf(two, L, event, true).cap },
      { 0: capOf(f, L, event, true).cap },
      { 2: addDays(termEnd(b.initialEnd, 1), -30), 3: lastDispatch(addDays(termEnd(b.initialEnd, 1), -30)) },
      { 1: (qs[1]!.calc as { general: number }).general + (qs[1]!.calc as { confidentiality: number }).confidentiality + (qs[1]!.calc as { data: number }).data },
      { 3: addDays(qs[2]!.ans as string, -2) },
    ),
  };
};

/** MEDIUM. A1 signed now, effective 2027-03-01, changes law and s.2; a letter signed by both sets the cap; unsigned draft; courier notice. */
const future1: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const c = other(rng, "convenience", b.clause.convenience) as number;
  const law2 = other(rng, "law", b.clause.law);
  const cv = other(rng, "cap", b.clause.cap);
  const eff = "2027-03-01";
  const A1 = amendment(b, 1, date(rng, 2026, 9), [edit(b, "law", b.val.law, law2), edit(b, "convenience", b.val.convenience, c)], `This Amendment takes effect on ${longDate(eff)} (the "Amendment Effective Date"). Until then the Agreement continues unchanged.`);
  const L = letter(b, date(rng, 2026, 4), true, `the limit in Section 4 (Limitation of Liability) of the Agreement is replaced with ${spanFor("cap", b.clause.cap, cv)}.`);
  const cd2 = other(rng, "cap", b.clause.cap, [cv]);
  const D = draftDoc(b, 2, date(rng, 2026, 11), [edit(b, "cap", cv, cd2)]);
  const docs = [agreement(b), L, A1, D];
  const sent: Sent = { method: "courier", date: pick(rng, ["2027-03-04", "2027-03-05", "2027-03-11", "2027-03-12"]) };
  const qs = [
    look("cap", cv, "The letter is in writing and signed by an authorised officer of each Party, so it satisfies s.12; the later draft is unsigned."),
    look("law", b.val.law, `First Amendment not effective until ${eff}.`),
    look("law", law2, "First Amendment in effect.", " as of 2027-04-01"),
    noticeQ("Customer's written notice terminating the Agreement for convenience", sent, c, `First Amendment in effect from ${eff}.`),
  ];
  return {
    level: "medium", docs, qs,
    wrong: traps(qs, { 0: b.val.cap, 1: law2 }, { 3: addDays(deemed(sent), Number(b.val.convenience)) }, { 0: cd2 }, { 3: addDays(sent.date, c) }),
  };
};

/** HARD. A1 sets a 12-month fee formula; A2 amends A1 and lengthens renewal; A3 terminates A2; A4 sets renewal notice and redefines Fees; ledger. */
const chain0: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_PAST));
  const event = eventDate(rng);
  const L = ledger(rng, b, event, 12);
  const f: Formula = { floor: pick(rng, [75_000, 125_000]), mult: 1, months: 12, dataCap: pick(rng, [250_000, 500_000]) };
  const n2 = pick(rng, [60, 90]);
  const n4 = pick(rng, [45, 120].filter((x) => x !== n2));
  const [d1, d2, d3, d4] = ["2024-11-14", "2025-06-12", "2025-11-19", "2026-06-17"].map((d) => addDays(d, Math.floor(rng() * 10)));
  assert(d3! < b.initialEnd && d4! < event, "rescission precedes the first renewal; redefinition precedes the event");
  const A1 = amendment(b, 1, d1!, [restateCap(f)]);
  const A2 = amendment(b, 2, d2!, [`Paragraph 1 of the First Amendment is hereby amended by deleting the words "twelve (12) months" and inserting the words "six (6) months" in their place.`, edit(b, "term", 30, n2), renewalLength(1, 2)]);
  const A3 = amendment(b, 3, d3!, ["The Second Amendment is terminated and of no further force or effect. Each provision of the Agreement and of the First Amendment that the Second Amendment changed is restored to the text in force immediately before the Second Amendment took effect."]);
  const A4 = amendment(b, 4, d4!, [edit(b, "term", 30, n4), REDEFINE_FEES]);
  const docs = [agreement(b), ...shuffle(rng, [A1, A2, A3, A4]), L.doc];
  const qs = [
    capQ(f, L, event, true, "Second Amendment's six-month window was terminated by the Third; the First Amendment's 12-month formula stands, and the Fourth Amendment's narrower Fees applies (signed before the event)."),
    claimQ(rng, f, L, event, true),
    deadlineQ(b, 1, n4, `Third Amendment restored one-year renewals before the initial term ended; Fourth Amendment sets ${n4} days.`),
    dispatchQ(b, 1, n4),
    { text: "Which document's text sets the General Cap formula now in force?", fmt: DOCNO, ans: docNo(docs, A1), why: "First Amendment restated Section 4; the Second Amendment's change to it was undone by the Third." },
  ];
  return {
    level: "hard", docs, qs,
    wrong: traps(qs,
      { 0: capOf({ ...f, months: 6 }, L, event, true).cap, 4: docNo(docs, A2) },
      { 0: capOf(f, L, event, false).cap },
      { 2: addDays(termEnd(b.initialEnd, 2), -n4), 3: lastDispatch(addDays(termEnd(b.initialEnd, 2), -n4)) },
      { 2: addDays(termEnd(b.initialEnd, 1), -30) },
      { 3: addDays(qs[2]!.ans as string, -2) },
    ),
  };
};

/** MEDIUM. A1 sets renewal notice; A2 restates s.1.2 and changes the law; A3 terminates A2; unsigned draft on s.2. */
const chain1: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const a1 = other(rng, "term", b.clause.term, [180]) as number;
  const a2 = other(rng, "term", b.clause.term, [a1, 180]) as number;
  const law2 = other(rng, "law", b.clause.law);
  const A1 = amendment(b, 1, date(rng, 2025, 2), [edit(b, "term", 30, a1)]);
  const A2 = amendment(b, 2, date(rng, 2025, 9), [restate(b, "term", a2), edit(b, "law", b.val.law, law2)]);
  const A3 = amendment(b, 3, date(rng, 2026, 4), ["The Second Amendment is terminated and of no further force or effect. Each provision of the Agreement that the Second Amendment changed is restored to the text in force immediately before the Second Amendment took effect."]);
  const cx = other(rng, "convenience", b.clause.convenience);
  const D = draftDoc(b, 4, date(rng, 2026, 11), [edit(b, "convenience", b.val.convenience, cx)]);
  const docs = [agreement(b), ...shuffle(rng, [A1, A2, A3]), D];
  const qs = [
    deadlineQ(b, 1, a1, "Third Amendment restores Section 1.2 as it stood after the First Amendment."),
    dispatchQ(b, 1, a1),
    look("law", b.val.law, "The Second Amendment's change to Section 6 was undone by the Third."),
    look("convenience", b.val.convenience, "Only the unsigned draft changes Section 2."),
  ];
  return {
    level: "medium", docs, qs,
    wrong: traps(qs, { 0: addDays(termEnd(b.initialEnd, 1), -a2), 2: law2 }, { 0: addDays(termEnd(b.initialEnd, 1), -30) }, { 1: addDays(qs[0]!.ans as string, -2) }, { 3: cx }),
  };
};

/** MEDIUM. Agreement prevails unless the order form names the Section; A1 changes s.2; OF1 silent, OF2 express; hand delivery after 5 p.m. */
const orderform0: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const a = other(rng, "convenience", b.clause.convenience) as number;
  const x = other(rng, "convenience", b.clause.convenience, [a]);
  const z = other(rng, "convenience", b.clause.convenience, [a, x]);
  const cap1 = other(rng, "cap", b.clause.cap);
  const cap2 = other(rng, "cap", b.clause.cap, [cap1]);
  const cd = (v: V) => spanFor("convenience", b.clause.convenience, v);
  const cc = (v: V) => spanFor("cap", b.clause.cap, v);
  const prec = "If this Agreement conflicts with an order form, this Agreement prevails unless the order form expressly identifies the Section of this Agreement it is intended to override. ";
  const A1 = amendment(b, 1, date(rng, 2025, 8), [edit(b, "convenience", b.val.convenience, a)]);
  const O1 = orderForm(b, 1, date(rng, 2025, 3), ["Services: managed hosting, 12 months, renewing with the Agreement.", `Termination for convenience: the notice period for terminating the services under this Order Form for convenience is ${cd(x)} days.`, `Liability: each Party's liability under this Order Form is limited to ${cc(cap1)}.`]);
  const O2 = orderForm(b, 2, date(rng, 2025, 10), ["Services: onboarding and training.", `Notwithstanding Section 2 of the Agreement, the notice period for terminating the services under this Order Form for convenience is ${cd(z)} days.`, `Notwithstanding Section 4 of the Agreement, each Party's liability under this Order Form is limited to ${cc(cap2)}.`]);
  const docs = [agreement(b, prec), ...shuffle(rng, [O1, O2, A1])];
  const sent: Sent = { method: "hand", date: pick(rng, ["2026-12-11", "2026-12-23", "2026-12-30"]), time: "17:45" };
  const qs = [
    noticeQ("Customer's written notice ending the services under Order Form No. 1 for convenience", sent, a, `Order Form No. 1 names no Section, so Section 2 as amended by the First Amendment (${a} days) prevails.`),
    look("cap", b.val.cap, "Order Form No. 1 names no Section; the Agreement's cap prevails.", " for services under Order Form No. 1"),
    look("cap", cap2, "Order Form No. 2 expressly overrides Section 4.", " for services under Order Form No. 2"),
    { text: "Which document sets the termination-for-convenience notice period for services under Order Form No. 1?", fmt: DOCNO, ans: docNo(docs, A1), why: "First Amendment's text of Section 2; Order Form No. 1 does not prevail." },
  ];
  return {
    level: "medium", docs, qs,
    wrong: traps(qs, { 0: addDays(deemed(sent), Number(x)), 1: cap1, 3: docNo(docs, O1) }, { 0: addDays(sent.date, a) }, { 2: b.val.cap }, { 1: cap1 }),
  };
};

/** HARD. A1 restates the cap; a letter signed by both doubles the multiple; an uncountersigned letter on renewal notice; ledger; breach and cure of OF3. */
const sideletter0: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_PAST));
  const event = eventDate(rng);
  const L = ledger(rng, b, event, 12);
  const f: Formula = { floor: pick(rng, [250_000, 400_000]), mult: 1, months: 12, dataCap: pick(rng, [250_000, 500_000]) };
  const A1 = amendment(b, 1, date(rng, 2025, 4), [restateCap(f)]);
  const S1 = letter(b, date(rng, 2026, 2), true, `with effect from the date of this letter, Section 4.1 of the Agreement, as restated by the First Amendment, is amended by replacing the words "${multWords(1)}" with the words "${multWords(2)}".`);
  const S2 = letter(b, date(rng, 2026, 8), false, "the notice period in Section 1.2 (Renewal) of the Agreement is extended to ninety (90) days.");
  const C = cure(rng, b, "Order Form No. 3", "cured");
  const docs = [agreement(b), A1, S1, OF3(b, rng), L.doc, S2, ...C.docs];
  const f2 = { ...f, mult: 2 };
  const qs = [
    capQ(f2, L, event, false, "First Amendment's formula with the two-times multiple from the letter signed by both Parties' officers (valid under s.12)."),
    claimQ(rng, f2, L, event, false),
    deadlineQ(b, 1, 30, "The renewal-notice letter is not countersigned, so it fails s.12; Section 1.2 stays at 30 days with one-year renewals."),
    look("term", 30, "As above."),
    ...C.qs,
  ];
  return {
    level: "hard", docs, qs,
    wrong: traps(qs, { 0: capOf(f, L, event, false).cap }, { 0: capOf(f2, L, event, true).cap }, { 2: addDays(termEnd(b.initialEnd, 1), -90), 3: 90 }, { 4: C.wrong[0]!, 5: C.wrong[1]! }),
  };
};

/** HARD. Conditional A1 (fee paid before the initial term ended) lengthens renewal and notice; uncountersigned letter; unsigned draft; breach and cure of OF3. */
const condition1: Make = (rng) => {
  const b = makeBase(rng, pick(rng, ["2026-06-30", "2026-09-30"]));
  const n = pick(rng, [60, 90, 120]);
  const fee = 12_500;
  const rc = "2026-03-16";
  assert(rc < b.initialEnd, "condition met before the first renewal");
  const cl = other(rng, "convenience", b.clause.convenience);
  const A = amendment(b, 1, date(rng, 2026, 2), [edit(b, "term", 30, n), renewalLength(1, 2)], `This Amendment becomes effective on the date on which Supplier receives from Customer an amendment fee of $${fmt(fee)}. If Supplier has not received the fee by ${longDate("2026-04-30")}, this Amendment is void.`);
  const N: Doc = { head: `NOTICE FROM SUPPLIER (dated ${longDate("2026-03-18")})`, body: `Supplier confirms that the $${fmt(fee)} amendment fee under the First Amendment was received on ${longDate(rc)}.` };
  const S = letter(b, date(rng, 2026, 7), false, `the notice period in Section 2 (Termination for Convenience) of the Agreement is ${spanFor("convenience", b.clause.convenience, cl)} days.`);
  const D = draftDoc(b, 2, date(rng, 2026, 11), [renewalLength(2, 1)]);
  const C = cure(rng, b, "Order Form No. 3", "effective");
  const docs = [agreement(b), A, N, OF3(b, rng), S, D, ...C.docs];
  const qs = [
    deadlineQ(b, 2, n, `First Amendment took effect ${rc} (fee received), before the initial term ended, so the term renewed for two years; notice ${n} days; the draft is unsigned.`),
    dispatchQ(b, 2, n),
    { text: "On what date did the First Amendment take effect?", fmt: DATE, ans: rc, why: "Fee received." },
    look("convenience", b.val.convenience, "Letter not countersigned; fails s.12."),
    ...C.qs,
  ];
  return {
    level: "hard", docs, qs,
    wrong: traps(qs, { 0: addDays(termEnd(b.initialEnd, 1), -n) }, { 2: "2026-03-18", 3: cl }, { 1: addDays(qs[0]!.ans as string, -2) }, { 4: C.wrong[0]!, 5: C.wrong[1]! }),
  };
};

/** EASY. Cap amendment scoped to SOW 2; unsigned draft changes the law. */
const scoped1: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const nv = other(rng, "cap", b.clause.cap);
  const law2 = other(rng, "law", b.clause.law);
  const A1 = amendment(b, 1, date(rng, 2025, 6), [edit(b, "cap", b.val.cap, nv, "For the purposes of Statement of Work No. 2 only, ")]);
  const lv = other(rng, "cap", b.clause.cap, [nv]);
  const D = draftDoc(b, 2, date(rng, 2026, 10), [edit(b, "law", b.val.law, law2)]);
  const L = letter(b, date(rng, 2026, 6), false, `the limit in Section 4 (Limitation of Liability) of the Agreement is ${spanFor("cap", b.clause.cap, lv)} for all statements of work.`);
  const docs = [agreement(b), sow(b, 1, date(rng, 2024, 9)), sow(b, 2, date(rng, 2025, 5)), A1, sow(b, 3, date(rng, 2026, 1)), L, D];
  return {
    level: "easy", docs,
    qs: [
      look("cap", b.val.cap, "Outside the First Amendment's scope.", " for services under Statement of Work No. 1"),
      look("cap", nv, "First Amendment, scoped to SOW 2.", " for services under Statement of Work No. 2"),
      look("cap", b.val.cap, "Outside the First Amendment's scope; the letter is not countersigned.", " for services under Statement of Work No. 3"),
      look("law", b.val.law, "Only the unsigned draft changes Section 6."),
    ],
    wrong: [[nv, nv, nv, b.val.law], [b.val.cap, b.val.cap, b.val.cap, b.val.law], [b.val.cap, nv, b.val.cap, law2], [lv, nv, lv, b.val.law]],
  };
};

/** EASY. Order forms prevail except on s.4 and s.6; unsigned draft. */
const orderform1: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const x = other(rng, "convenience", b.clause.convenience);
  const z = other(rng, "convenience", b.clause.convenience, [x]);
  const cap1 = other(rng, "cap", b.clause.cap);
  const law2 = other(rng, "law", b.clause.law);
  const cd = (v: V) => spanFor("convenience", b.clause.convenience, v);
  const prec = "If this Agreement conflicts with an order form, the order form prevails for the services under it, except that no order form may change Section 4 (Limitation of Liability) or Section 6 (Governing Law). ";
  const O1 = orderForm(b, 1, date(rng, 2025, 3), ["Services: managed hosting, 12 months.", `Termination for convenience: the notice period for terminating the services under this Order Form for convenience is ${cd(x)} days.`, `Liability: each Party's liability under this Order Form is limited to ${spanFor("cap", b.clause.cap, cap1)}.`]);
  const O2 = orderForm(b, 2, date(rng, 2025, 10), ["Services: onboarding and training.", `Termination for convenience: the notice period for terminating the services under this Order Form for convenience is ${cd(z)} days.`, `Governing law: the laws of the State of ${law2}.`]);
  const D = draftDoc(b, 1, date(rng, 2026, 11), [edit(b, "convenience", b.val.convenience, x)]);
  const docs = [agreement(b, prec), ...shuffle(rng, [O1, O2]), D];
  const tail = (n: number) => ` for services under Order Form No. ${n}`;
  return {
    level: "easy", docs,
    qs: [
      look("convenience", x, "Order forms prevail on Section 2.", tail(1)),
      look("cap", b.val.cap, "No order form may change Section 4.", tail(1)),
      look("convenience", z, "Order forms prevail on Section 2.", tail(2)),
      look("law", b.val.law, "No order form may change Section 6; the draft is unsigned.", tail(2)),
    ],
    wrong: [[x, cap1, z, law2], [b.val.convenience, b.val.cap, b.val.convenience, b.val.law], [x, b.val.cap, z, law2]],
  };
};

/** EASY. Uncountersigned letter on s.2; signed A1 on the cap; unsigned draft on the law. */
const sideletter1: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const av = other(rng, "convenience", b.clause.convenience);
  const cv = other(rng, "cap", b.clause.cap);
  const law2 = other(rng, "law", b.clause.law);
  const L = letter(b, date(rng, 2026, 3), false, `the notice period in Section 2 (Termination for Convenience) of the Agreement is ${spanFor("convenience", b.clause.convenience, av)} days.`);
  const A1 = amendment(b, 1, date(rng, 2026, 9), [edit(b, "cap", b.val.cap, cv)]);
  const D = draftDoc(b, 2, date(rng, 2026, 11), [edit(b, "law", b.val.law, law2)]);
  const docs = [agreement(b), L, A1, D];
  return {
    level: "easy", docs,
    qs: [
      look("convenience", b.val.convenience, "Letter not countersigned; fails s.12."),
      look("cap", cv, "Signed First Amendment."),
      look("law", b.val.law, "Only the unsigned draft changes Section 6."),
      { text: "Which Party has not signed the letter agreement?", fmt: '"Supplier" or "Customer"', ans: "Customer", why: "Only Supplier's sales VP signed." },
    ],
    wrong: [[av, cv, b.val.law, "Customer"], [b.val.convenience, b.val.cap, b.val.law, "Customer"], [av, b.val.cap, law2, "Customer"]],
  };
};

/** EASY. Signed amendment conditional on a fee that was never paid; unsigned draft. */
const condition0: Make = (rng) => {
  const b = makeBase(rng, pick(rng, INITIAL_FUTURE));
  const nv = other(rng, "convenience", b.clause.convenience);
  const law2 = other(rng, "law", b.clause.law);
  const fee = 12_500;
  const A = amendment(b, 1, date(rng, 2026, 2), [edit(b, "convenience", b.val.convenience, nv)], `This Amendment becomes effective on the date on which Supplier receives from Customer an amendment fee of $${fmt(fee)}. If Supplier has not received the fee by ${longDate("2026-04-30")}, this Amendment is void.`);
  const N: Doc = { head: `NOTICE FROM SUPPLIER (dated ${longDate("2026-05-06")})`, body: `Supplier confirms that, as of the date of this notice, the $${fmt(fee)} amendment fee under the First Amendment has not been received.` };
  const A2 = amendment(b, 2, date(rng, 2026, 11), [edit(b, "law", b.val.law, law2)], `This Amendment takes effect on ${longDate("2027-01-01")}. Until then the Agreement continues unchanged.`);
  const docs = [agreement(b), A, N, A2];
  return {
    level: "easy", docs,
    qs: [
      look("convenience", b.val.convenience, "Fee not received by the outside date; the First Amendment is void."),
      { text: "Is the First Amendment in effect?", fmt: '"yes" or "no"', ans: "no", why: "Void." },
      look("law", b.val.law, "The Second Amendment takes effect 2027-01-01, after the as-of date."),
    ],
    wrong: [[nv, "yes", b.val.law], [nv, "no", b.val.law], [b.val.convenience, "no", law2]],
  };
};

const SCENARIOS: Record<string, [Make, Make]> = {
  amend_draft: [draft0, draft1],
  amend_scoped: [scoped0, scoped1],
  amend_future: [future0, future1],
  amend_chain: [chain0, chain1],
  amend_orderform: [orderform0, orderform1],
  amend_sideletter: [sideletter0, sideletter1],
  amend_condition: [condition0, condition1],
};
export const AMEND_FAMILIES = Object.keys(SCENARIOS);

const keyOf = (vs: V[]): Key => Object.fromEntries(vs.map((v, i) => [`q${i + 1}`, v]));
export function build(family: string, seed: number) {
  const scn = (SCENARIOS[family] as [Make, Make])[seed]!(rngFor(family, seed));
  const docs = scn.docs.map((d, i) => `=== DOCUMENT ${i + 1} of ${scn.docs.length}: ${d.head} ===\n\n${d.body}`).join("\n\n");
  const qs = scn.qs.map((x, i) => `q${i + 1}. ${x.text} (${x.fmt})`).join("\n");
  const prompt =
    `The documents below are everything in the contract file for one engagement between two companies. Read them as a careful contract manager would and answer the questions about the terms that apply. Unless a question says otherwise, answer as of ${AS_OF}. Except as the documents record, no notice of non-renewal or termination has been given by either Party.\n\n${docs}\n\n=== QUESTIONS ===\n\n${qs}\n\n` +
    `Reply with only a JSON object with the keys "q1" to "q${scn.qs.length}". Numbers are plain JSON numbers (no currency symbol, units or commas); dates are YYYY-MM-DD; other answers are the quoted strings the question allows.`;
  return { scn, prompt, key: keyOf(scn.qs.map((q) => q.ans)), wrong: scn.wrong.map(keyOf) };
}

export function amendmentItem(family: string, seed: number): Generated {
  const { scn, prompt, key, wrong } = build(family, seed);
  const name = `${family}_s${seed}`;
  const why = [`${scn.level}; key: ${JSON.stringify(key)}`, ...scn.qs.map((q, i) => `q${i + 1}: ${q.why}`)].join("\n");
  return {
    authored: withScope(
      {
        why,
        item: {
          name,
          family,
          category: "amendments",
          tier: 3,
          prompt,
          scorer: "constraint",
          constraints: [{ name: "matches key", check: "json_matches", value: key }],
        },
      },
      seed,
      "core",
    ),
    units: [{ gold: `\`\`\`json\n${JSON.stringify(key, null, 2)}\n\`\`\``, wrong: wrong.filter((w) => JSON.stringify(w) !== JSON.stringify(key)).map((w) => JSON.stringify(w)) }],
  };
}

export const amendmentItems = (): RevisionItem[] => [...AMEND_FAMILIES.flatMap((f) => [0, 1].map((s) => amendmentItem(f, s))), fileItem()];

// ---- amend_file: one long contract file (pilot) ----
// The base agreement is a complete real hosting agreement from CUAD (vendor/cuad/hosting.json,
// parties renamed); around it sit its attachments and order forms, three signed amendments, two
// letters (one countersigned), an unsigned draft, a correspondence log and a statement of account.
// Every answer needs facts from at least two distant documents. Values are fixed by hand so the
// key is auditable line by line; amendments.test.ts recomputes each answer from the prompt text.

export const HOSTING = JSON.parse(readFileSync(path.join(HERE, "vendor/cuad/hosting.json"), "utf8")) as { source: string; text: string };

const P = "Northvale Systems, Inc.";
const C = "Harbor Mills LLC";
/** The hand-picked facts of the file; the test reads these and recomputes from the prompt. */
export const FILE = {
  baseSigned: ["2024-05-06", "2024-05-09"],
  of1Signed: ["2024-05-14", "2024-05-20"], // Customer, then Provider: the Start Date is the day after the later one
  of1Months: 36,
  renewalNotice: 120, // Second Amendment; base text says ninety (90); the uncountersigned letter says sixty
  of1Monthly: 21_400, of1Tax: 1_900,
  of2Monthly: 6_250, of2Tax: 555, of2From: "2025-10",
  passThrough: 9_870,
  ledgerFrom: "2025-05",
  latePaid: { ym: "2025-07", paid: "2025-08-04" },
  disputed: "2026-02", // Order Form No. 2 invoice, never paid
  nonpay: { ym: "2026-10", paid: "2026-12-02" }, // Order Form No. 1 invoice paid late, after the nonpayment notices
  floor: 100_000,
  firstClaim: "2026-07-21",
  settled: 120_000,
  dataCap: 50_000, dataCapLetter: 150_000, dataCapDraft: 250_000,
  breachEmail: "2026-11-09",
  breachCourier: "2026-11-18",
  termHand: { date: "2026-12-01", time: "10:20" },
  losses: { direct: 260_000, property: 18_300, data: 175_000, profits: 400_000 },
};
const paidDay = (ym: string) => 8 + ((Number(ym.slice(5)) * 5) % 11);

function fileLedger(): Doc {
  const F = FILE;
  const rows: string[] = [];
  let inv = 7301;
  for (let ym = F.ledgerFrom; ym <= "2026-11"; ym = addMonths(ym, 1)) {
    const std = day(ym, paidDay(ym));
    const p1 = ym === F.latePaid.ym ? F.latePaid.paid : ym === F.nonpay.ym ? F.nonpay.paid : ym === "2026-11" ? "" : std;
    const status = (p: string) => (p ? `Paid ${p}` : "Open");
    const n1 = inv++;
    rows.push(`INV-${n1} | ${day(ym, 1)} | Order Form No. 1 - managed hosting, monthly recurring charge | US$${fmt(F.of1Monthly)} | ${status(p1)}`);
    rows.push(`INV-${inv++} | ${day(ym, 1)} | Sales tax on INV-${n1} | US$${fmt(F.of1Tax)} | ${status(p1)}`);
    if (ym >= F.of2From) {
      const p2 = ym === F.disputed ? "" : ym === "2026-11" ? "" : std;
      const n2 = inv++;
      const st2 = ym === F.disputed ? "Disputed - unpaid" : status(p2);
      rows.push(`INV-${n2} | ${day(ym, 1)} | Order Form No. 2 - managed security, monthly recurring charge | US$${fmt(F.of2Monthly)} | ${st2}`);
      rows.push(`INV-${inv++} | ${day(ym, 1)} | Sales tax on INV-${n2} | US$${fmt(F.of2Tax)} | ${st2}`);
    }
    if (["01", "04", "07", "10"].includes(ym.slice(5)))
      rows.push(`INV-${inv++} | ${day(ym, 1)} | Third-party database licence, quarterly (Pass-Through Charge, re-invoiced at cost) | US$${fmt(F.passThrough)} | ${status(ym === "2026-10" ? std : p1)}`);
  }
  return {
    head: `STATEMENT OF ACCOUNT (prepared by Provider's billing team, ${longDate("2026-12-03")})`,
    body: `Customer: ${C}. Agreement: e-business Hosting Agreement between ${P} and ${C}. Every line below was invoiced under the Agreement. The status column shows the date Provider received cleared funds.\n\nInvoice | Invoice date | Description | Amount | Status\n${rows.join("\n")}`,
  };
}
/** Fees for the Services paid in the window, excluding Pass-Through Charges and taxes (Third Amendment). */
const fileCharges = () => {
  const F = FILE;
  const from = `${addMonths(F.firstClaim.slice(0, 7), -12)}${F.firstClaim.slice(7)}`;
  let paid = 0;
  for (let ym = F.ledgerFrom; ym <= "2026-11"; ym = addMonths(ym, 1)) {
    const std = day(ym, paidDay(ym));
    const p1 = ym === F.latePaid.ym ? F.latePaid.paid : ym === F.nonpay.ym ? F.nonpay.paid : std;
    if (p1 > from && p1 < F.firstClaim) paid += F.of1Monthly;
    if (ym >= F.of2From && ym !== F.disputed && std > from && std < F.firstClaim) paid += F.of2Monthly;
  }
  return paid;
};

const ATTACHMENT_A = `ATTACHMENT A: FACILITIES SERVICES

1. Scope. This Attachment describes the Facilities Services that Provider will provide at the Provider e-business Hosting Center for the Base Components and Customer Components identified in Order Forms. The Facilities Services are a prerequisite for every other Service Option Attachment.

2. Hosting Center. Provider will provide raised-floor space in a secured cage or cabinet, conditioned power with uninterruptible power supply and standby generation, fire detection and suppression, and environmental controls maintained within the equipment manufacturers' recommended ranges. Provider will maintain the Hosting Center in accordance with its published facility standards, which Provider may update from time to time without reducing the level of protection.

3. Physical Security. Access to the Hosting Center is restricted to authorised personnel by badge and biometric control, with closed-circuit video monitoring of entrances and the raised floor. Customer personnel may visit the Hosting Center only by prior arrangement with Provider's operations desk and while escorted. Provider will maintain an access log and make relevant entries available to Customer on reasonable request.

4. Network Connectivity. Provider will provide redundant connections from the e-business Hosting Environment to the Internet through at least two carriers, and the Internet access bandwidth selected on the applicable Order Form. Bandwidth usage in excess of the committed rate is charged as usage charges stated on the Order Form.

5. Monitoring and Operations. Provider's operations staff will monitor the availability of the network, power and environmental systems on a continuous basis and will respond to alerts in accordance with the severity levels below. Provider will open a trouble ticket for every incident and keep Customer's Content Administrators informed of progress through the ticketing system.

6. Severity Levels. Severity 1: the Customer Web site is unavailable to Services Recipients or a security event is in progress; Provider will begin work within thirty minutes and continue until service is restored. Severity 2: a material function is degraded; Provider will begin work within two hours during the Provider's support hours. Severity 3: a minor problem or a question; Provider will respond within one support day.

7. Maintenance Windows. Provider may perform scheduled maintenance on the Hosting Center infrastructure during its standard maintenance window, which is Sunday from midnight to six in the morning, Eastern Time. Provider will post the schedule of planned maintenance to the ticketing system in advance and will use reasonable efforts to minimise disruption. Emergency maintenance may be performed at any time.

8. Security Obligations. Provider will maintain firewalls between the Internet and the e-business Hosting Environment, apply security patches to the Base Components in accordance with its patch management process, retain security logs for the period stated in its security standards, and notify Customer's designated representative of any unauthorised access to Customer Components of which Provider becomes aware. These are the Provider perform security obligations referred to in Section 5.3(b) of the Base Terms.

9. Backup. If the backup option is selected on an Order Form, Provider will take incremental backups of designated file systems daily and full backups weekly, retain them for the period stated on the Order Form, and restore data on Customer's request through the ticketing system.

10. Service Level. Provider's target availability for the network and power infrastructure is 99.9 percent in each calendar month, excluding scheduled maintenance and events within Customer's control. If availability falls below the target in a month, Provider will credit Customer five percent of the monthly recurring charge for the Facilities Services for that month for each full tenth of a percentage point below the target, up to fifty percent of that charge. Credits are applied to the next invoice after Customer requests them through the ticketing system.

11. Reporting. Provider will make a monthly service report available through the customer portal, showing availability, incident counts by severity, ticket response times and bandwidth usage.

12. Customer Responsibilities. Customer will designate Content Administrators and keep their contact details current; provide and maintain Customer Components in good working order; obtain the Required Consents; give Provider reasonable advance notice of expected traffic peaks; and comply with the Hosting Center's site rules when on the premises.`;

const SOA_FACILITIES = `SERVICE OPTION ATTACHMENT FOR FACILITIES SERVICES

1. Service Description. This Service Option Attachment applies to the managed hosting package that Customer selects on an Order Form and incorporates Attachment A. The managed hosting package comprises the Facilities Services, operating system administration for the Base Components, and the backup option.

2. Implementation. Provider will complete the implementation activities listed on the Order Form, including installation of the Base Components, network configuration and acceptance testing, and will notify Customer of the Service Option Ready Date. Customer will make its Content Administrators available for acceptance testing.

3. Charges. One-time implementation charges are invoiced on the Service Option Ready Date. Monthly recurring charges are invoiced on the first day of each month in advance. Usage charges for bandwidth above the committed rate are invoiced monthly in arrears. Where an Order Form lists third-party software licences that Provider procures for Customer, Provider re-invoices the licence fees at cost on the schedule stated in the Order Form.

4. Early Termination Charges. If Customer terminates this Service Option Attachment for convenience under Section 3.4 of the Base Terms before the end of its then-current term, Customer will pay an early termination charge equal to fifty percent of the monthly recurring charges that would have been payable for the remainder of that term, together with any unamortised implementation charges.

5. Change Requests. Either party may request changes to the managed hosting package through Provider's change control process. Provider will provide a written estimate of the effect of any change on the charges and the schedule; no change is binding until both parties approve it in an updated Order Form.

6. Transition Assistance. On expiry or termination of this Service Option Attachment, Provider will, at Customer's request and at Provider's then-current time and materials rates, assist Customer to migrate Customer Components and Content to Customer or a replacement provider, and will return or destroy Customer data held in the e-business Hosting Environment as Customer directs.`;

const SOA_SECURITY = `SERVICE OPTION ATTACHMENT FOR MANAGED SECURITY SERVICES

1. Service Description. Provider will operate network intrusion detection sensors at the perimeter of the e-business Hosting Environment, review security event logs from the managed firewall pair and the Base Components, and perform authenticated vulnerability scans of the Base Components each calendar quarter.

2. Event Handling. Provider will classify security events by likely impact. For events classified as critical, Provider will contact Customer's designated security contact by telephone and record the event in the ticketing system; for other events, Provider will record the event and include it in the monthly security report. Provider may take reasonable containment steps, such as blocking a source address at the firewall, without first contacting Customer where delay would increase the risk to the e-business Hosting Environment.

3. Vulnerability Scanning. Provider will schedule scans outside Customer's published peak trading periods, share the scan report through the customer portal, and propose remediation for findings in the Base Components. Remediation of findings in Customer Components is Customer's responsibility.

4. Customer Responsibilities. Customer will designate a security contact available at all times, notify Provider in advance of penetration tests that Customer commissions, keep Customer Components patched, and approve or reject proposed firewall rule changes through the change control process within the time stated in Provider's change control procedures.

5. Exclusions. The Managed Security Services do not include forensic investigation, legal or regulatory advice, or the monitoring of systems outside the e-business Hosting Environment. Provider may provide such services under a separate Order Form at its then-current rates.

6. Reports. Provider will publish a monthly security report showing events by classification, actions taken, open findings and the status of remediation.`;

const AUP = `ACCEPTABLE USE POLICY (as posted on Provider's website on the Effective Date)

This Acceptable Use Policy applies to every customer of Provider e-business Services and to every person who uses those services through a customer.

Prohibited content. Customers may not use the services to store, transmit or publish material that infringes the intellectual property rights of others, that is unlawful, defamatory or obscene, that contains viruses or other harmful code, or that promotes illegal activity.

Prohibited activities. Customers may not use the services to send unsolicited bulk e-mail; to gain or attempt to gain unauthorised access to any network, system or account; to interfere with the operation of any network or service, including by denial-of-service attacks; to monitor traffic or intercept data not intended for the customer; or to forge header information or otherwise impersonate another person.

Security. Customers are responsible for the security of their own content, accounts and passwords, and for the actions of anyone who uses the services through their accounts. Customers must promptly report to Provider any suspected compromise of their accounts or of the services.

Shared resources. Customers may not use the services in a way that places an unreasonable load on shared infrastructure or degrades the service provided to other customers. Provider may limit traffic that threatens the stability of shared infrastructure.

Investigation and enforcement. Provider may investigate any suspected violation of this policy and may cooperate with law enforcement authorities. Provider may remove content or restrict access as described in the customer's agreement with Provider.

Changes. Provider may change this policy as described in the customer's agreement with Provider. The current version is posted on Provider's website.`;

const CHANGE_REQUEST = (P: string, C: string) => `CHANGE REQUEST CR-0412 (approved)

Requested by: ${C}, e-commerce platform team. Service Option Attachment: Facilities Services (Order Form No. 1).

Description: add a third application server to the Base Components ahead of the holiday trading season and raise the burst ceiling on the Internet access bandwidth. Provider's estimate: implementation effort of two engineer-days, charged at Provider's standard time and materials rate; no change to the monthly recurring charge, the committed bandwidth or the term of the Order Form. The additional server is provided as part of the existing Base Components.

Risk assessment: low. Rollback plan: remove the server from the load balancer pool. Implementation window: the standard Sunday maintenance window.

Approved for ${P} by: /s/ Lena Ortiz, Delivery Manager. Approved for ${C} by: /s/ Tom Becker, Director of Platform Engineering.`;

function fileDocs(): Doc[] {
  const F = FILE;
  const sig = (d: [string, string] | string[], what: string) =>
    `${what}\n${C}  By: /s/ Priya Raman, President  Date: ${d[0]}\n${P}  By: /s/ Dana Whitlock, Chief Executive Officer  Date: ${d[1]}`;
  const am = (n: number, d: string, recital: string, ops: string[]): Doc => ({
    head: `${ORD[n - 1]!.toUpperCase()} AMENDMENT TO E-BUSINESS HOSTING AGREEMENT (dated ${longDate(d)})`,
    body: `This ${ORD[n - 1]} Amendment (the "Amendment") is made as of ${longDate(d)} between ${P} ("Provider") and ${C} ("Customer") and amends the e-business Hosting Agreement between them (the "Agreement"). Capitalised terms not defined in this Amendment have the meanings given in the Agreement.\n\nRECITALS. ${recital}\n\n${ops.map((o, i) => `${i + 1}. ${o}`).join("\n\n")}\n\n${ops.length + 1}. Except as expressly amended by this Amendment, the Agreement remains unchanged and in full force. This Amendment is effective on the date of the last signature below.\n\n${sig([d, d], "Agreed and Accepted:")}`,
  });
  const base: Doc = {
    head: "E-BUSINESS HOSTING AGREEMENT - BASE TERMS",
    body: `${HOSTING.text}\n\n${sig(F.baseSigned, "Agreed and Accepted:")}`,
  };
  const of = (n: number, d: string[], lines: string[]): Doc => ({
    head: `ORDER FORM NO. ${n} (e-business hosting services)`,
    body: `This Order Form is issued under the e-business Hosting Agreement between ${P} ("Provider") and ${C} ("Customer") and is governed by it.\n\n${lines.join("\n")}\n\n${sig(d, "Authorised signatures:")}`,
  });
  const O1 = of(1, F.of1Signed, [
    "Service Option Attachment: Service Option Attachment for Facilities Services (managed hosting package), including Attachment A.",
    "Hosting Center: Provider e-business Hosting Center, Secaucus, New Jersey. Cage space: two full cabinets. Committed bandwidth: 200 Mbps, burstable to 1 Gbps.",
    "Base Components: four application servers, two database servers in an active/standby pair, load balancers and a managed firewall pair.",
    "Backup option: selected; retention of daily incremental backups for thirty-five (35) days and weekly full backups for thirteen (13) weeks.",
    `Term: thirty-six (${F.of1Months}) months beginning on the Service Option Attachment Start Date and ending on the day before the third anniversary of that date.`,
    `Charges: one-time implementation charge US$48,000; monthly recurring charge US$${fmt(F.of1Monthly)}; bandwidth above the committed rate US$9.50 per Mbps (95th percentile).`,
    `Third-party software: database licence procured by Provider for Customer and re-invoiced at cost quarterly in January, April, July and October (a "Pass-Through Charge").`,
  ]);
  const O2 = of(2, ["2025-09-08", "2025-09-12"], [
    "Service Option Attachment: Managed Security Services (intrusion detection, log review and quarterly vulnerability scanning) for the e-business Hosting Environment under Order Form No. 1.",
    "Term: twenty-four (24) months beginning on the Service Option Attachment Start Date and ending on the day before the second anniversary of that date.",
    `Charges: monthly recurring charge US$${fmt(F.of2Monthly)}, invoiced from October 2025.`,
  ]);
  const A1 = am(1, "2025-02-11", "The Parties wish to set out how notices are deemed received and to provide for Provider's liability for Customer data.", [
    `The following Section 14.21 is added to the Agreement:\n\n"14.21 Deemed Receipt; Business Days. For the purposes of Section 14.20 and notwithstanding it: (a) a notice sent by reliable overnight courier is deemed received on the second Business Day after the day it is dispatched; (b) a notice personally delivered after 5:00 p.m. (recipient's local time), or on a day that is not a Business Day, is deemed received on the next Business Day; (c) "Business Day" and "business day" mean a day other than a Saturday, a Sunday or a day listed in Schedule 1 to the First Amendment; (d) a period of a number of business days from receipt of a notice ends at the end of the last of that number of Business Days after the day the notice is received; and (e) a notice that must be given at least a number of days before a date is timely only if it is received no later than the day that falls that number of calendar days before that date."`,
    `The following Section 9.3 is added to the Agreement:\n\n"9.3 Customer Data. Notwithstanding Section 9.1(c)(2), Provider is liable for loss of, or damage to, Customer's records or data caused by Provider's breach of Section 5.3(b), up to US$${fmt(F.dataCap)} in total (the "Data Cap"). The Data Cap is separate from, and does not reduce or count toward, the limit in Section 9.1(c)."`,
    `Schedule 1 to this Amendment lists the days that are not Business Days in addition to Saturdays and Sundays.\n\nSchedule 1 (Holidays): ${HOLIDAYS.join(", ")}.`,
  ]);
  const A2 = am(2, "2025-09-23", "Customer has asked for a longer period to plan any transition at the end of a term.", [
    'Section 3.2 (Renewal) of the Agreement is amended by deleting the words "ninety (90) days" and inserting the words "one hundred twenty (120) days" in their place.',
  ]);
  const L1: Doc = {
    head: `LETTER FROM PROVIDER (dated ${longDate("2026-01-27")})`,
    body: `Dear ${C}:\n\nThank you for meeting with our account team last week. As discussed, Provider is happy to confirm that a notice of non-renewal under Section 3.2 of the Agreement will be accepted if received at least sixty (60) days before the end of the then-current term.\n\nPlease sign and return a copy of this letter to confirm.\n\nSincerely,\n${P}  /s/ Marcus Hale, Vice President, Sales\n\nAgreed: ${C}  ____________________`,
  };
  const A3 = am(3, "2026-03-17", "The Parties wish to clarify which amounts count toward the limits in Section 9.", [
    'For the purposes of Sections 9.1(c) and 9.2(c), "the charges paid by Customer to Provider for the Services" do not include Pass-Through Charges or amounts paid in respect of taxes under Section 4.3. "Pass-Through Charges" means third-party software licence fees that Provider re-invoices to Customer at cost under an Order Form.',
  ]);
  const L2: Doc = {
    head: `LETTER AGREEMENT (dated ${longDate("2026-05-19")})`,
    body: `Dear ${C}:\n\nFollowing Customer's review of its data protection arrangements, Provider agrees that, with effect from the date of this letter, the amount of the Data Cap in Section 9.3 of the Agreement (added by the First Amendment) is US$${fmt(F.dataCapLetter)}.\n\nSincerely,\n${P}  /s/ Dana Whitlock, Chief Executive Officer\n\nAgreed and accepted: ${C}  /s/ Priya Raman, President`,
  };
  const D4: Doc = {
    head: `PROPOSED FOURTH AMENDMENT (DRAFT v2, circulated ${longDate("2026-11-24")})`,
    body: `DRAFT - FOR DISCUSSION ONLY - NOT EXECUTED\n\nCirculated by Provider's counsel for Customer's comments. Customer has not responded.\n\n1. Section 3.2 (Renewal) of the Agreement is amended by deleting the words "one hundred twenty (120) days" and inserting the words "sixty (60) days" in their place.\n\n2. The amount of the Data Cap in Section 9.3 of the Agreement is US$${fmt(F.dataCapDraft)}.\n\n3. The Third Amendment is terminated.\n\n${P}  By: ____________________\n${C}  By: ____________________`,
  };
  const L = F.losses;
  const log: [string, string][] = [
    ["2026-07-21", `2026-07-21 | Customer -> Provider | courier | Claim for direct damages arising from the outage of the managed hosting environment on ${F.firstClaim}, the first claim Customer has made related to the Services. The claim accrued on ${F.firstClaim}.`],
    ["2026-09-15", `2026-09-15 | Provider -> Customer | settlement | Settlement agreement signed by both parties: Provider paid Customer US$${fmt(F.settled)} on 2026-09-15 in full settlement of the July claim for direct damages.`],
    ["2026-10-13", "2026-10-13 | Provider -> Customer | email | Provider reports a security incident in the e-business Hosting Environment on 2026-10-12: a firewall rule change made by Provider without the required review exposed the database servers; Customer data was corrupted and a cooling failure in the same cage damaged Customer-owned storage equipment."],
    ["2026-10-30", `2026-10-30 | Customer -> Provider | courier | Claim for the October incident. Losses, as later agreed by both parties' auditors: direct damages from the service outage US$${fmt(L.direct)}; repair and replacement of Customer-owned storage equipment US$${fmt(L.property)}; restoring and re-keying corrupted Customer data US$${fmt(L.data)}; lost profits from cancelled orders US$${fmt(L.profits)}. Provider has accepted in writing that the incident was caused by its breach of Section 5.3(b) and that it is liable for these losses, subject to the limitations and exclusions in the Agreement.`],
    [F.breachEmail, `${F.breachEmail} | Provider -> Customer | email, 4:02 p.m. | Notice under Section 3.3 of nonpayment of the invoice for the October 2026 monthly recurring charge under Order Form No. 1. Customer's accounts team replied the same day acknowledging receipt.`],
    [F.breachCourier, `${F.breachCourier} | Provider -> Customer | courier, dispatched | The same notice of nonpayment, sent by reliable overnight courier.`],
    [F.termHand.date, `${F.termHand.date} | Provider -> Customer | by hand, delivered ${clock(F.termHand.time)} | Notice terminating the Agreement under Section 3.3 for nonpayment.`],
    [F.nonpay.paid, `${F.nonpay.paid} | Customer -> Provider | payment | Customer paid the October 2026 Order Form No. 1 invoice in full (see the statement of account).`],
  ];
  const corr: Doc = {
    head: "CORRESPONDENCE LOG (kept by Customer's contracts team)",
    body: `Date | From -> To | Method | Entry\n${log.sort((x, y) => x[0].localeCompare(y[0])).map((x) => x[1]).join("\n")}`,
  };
  const att = (head: string, body: string): Doc => ({ head, body });
  return [base, att("ATTACHMENT A", ATTACHMENT_A), att("SERVICE OPTION ATTACHMENT (FACILITIES)", SOA_FACILITIES), att("SERVICE OPTION ATTACHMENT (MANAGED SECURITY)", SOA_SECURITY), att("ACCEPTABLE USE POLICY", AUP), O1, O2, A1, A2, att("CHANGE REQUEST CR-0412", CHANGE_REQUEST(P, C)), L1, A3, L2, D4, corr, fileLedger()];
}

/** The file item's questions, key and worked justification. */
export function buildFile() {
  const F = FILE;
  const docs = fileDocs();
  const start = addDays(F.of1Signed[1]!, 1);
  const end = addDays(addYears(start, 3), -1);
  const deadline = addDays(end, -F.renewalNotice);
  const dispatch = lastDispatch(deadline);
  const received = deemed({ method: "courier", date: F.breachCourier });
  const cureEnd = addBD(received, 7);
  const termRec = deemed({ method: "hand", ...F.termHand });
  const terminated = termRec > cureEnd && F.nonpay.paid > cureEnd ? termRec : "none";
  const charges = fileCharges();
  const cap = Math.max(F.floor, charges);
  const L = F.losses;
  const recover = Math.min(L.direct, cap - F.settled) + L.property + Math.min(L.data, F.dataCapLetter);
  const qs: Q[] = [
    { text: "Customer wants the managed hosting Service Option Attachment under Order Form No. 1 to end when the term running on 2026-12-04 ends, instead of renewing. What is the last date on which Provider can receive Customer's notice for that to happen?", fmt: DATE, ans: deadline,
      why: `Start Date = day after last Order Form signature (${F.of1Signed[1]}, s.1.0(o)) = ${start}; term ends the day before the third anniversary = ${end}; notice period 120 days (Second Amendment; the Provider letter is not countersigned, s.13.3; the draft is unsigned); ${end} - 120 = ${deadline} (s.14.21(e)).` },
    { text: "If Customer sends that notice by reliable overnight courier, what is the last Business Day on which it can be dispatched and still be timely?", fmt: DATE, ans: dispatch,
      why: `Courier notices are deemed received on the second Business Day after dispatch (s.14.21(a)); Schedule 1 holidays count; dispatch ${dispatch} is deemed received ${addBD(dispatch, 2)} <= ${deadline}.` },
    { text: "On what date did the period for Customer to cure the nonpayment of the October 2026 invoice under Order Form No. 1 end?", fmt: DATE, ans: cureEnd,
      why: `The email notice does not count: email is not a writing for notices under Section 3 (s.14.20). Courier dispatched ${F.breachCourier}, deemed received ${received}; nonpayment cure is seven business days from receipt (s.3.3), counted as Business Days excluding the Schedule 1 holidays (s.14.21(c),(d)): ${cureEnd}.` },
    { text: "On what date did Provider's termination of the Agreement for nonpayment take effect?", fmt: DATE_OR_NONE, ans: terminated,
      why: `Termination notice delivered ${F.termHand.date} before the cure period ended ${cureEnd}; Customer paid ${F.nonpay.paid}, within the cure period; no right to terminate arose.` },
    { text: "What is the limit under Section 9.1(c) (the greater of the dollar amount and the qualifying charges) that applies to Customer's claims for direct damages related to the Services?", fmt: USD, ans: cap,
      why: `Window: the twelve months before the first claim accrued (${F.firstClaim}). Charges paid for the Services, excluding Pass-Through Charges and sales tax (Third Amendment, signed before the claim), counting the July 2025 invoice paid late on ${F.latePaid.paid} and not the disputed February 2026 Order Form No. 2 invoice: ${charges}; max(${F.floor}, ${charges}) = ${cap}.` },
    { text: "For the October 2026 incident, what is the most Customer can recover from Provider in total for the losses listed in the correspondence log?", fmt: USD, ans: recover,
      why: `Direct damages limited to what remains of the cumulative 9.1(c) maximum after the US$${F.settled} July settlement: min(${L.direct}, ${cap} - ${F.settled}) = ${Math.min(L.direct, cap - F.settled)}; property damage uncapped under 9.1(b): ${L.property}; data loss under s.9.3 with the Data Cap raised to ${F.dataCapLetter} by the countersigned letter (the draft is unsigned): min(${L.data}, ${F.dataCapLetter}); lost profits excluded by s.10. Total ${recover}.` },
  ];
  const body = docs.map((d, i) => `=== DOCUMENT ${i + 1} of ${docs.length}: ${d.head} ===\n\n${d.body}`).join("\n\n");
  const qtext = qs.map((x, i) => `q${i + 1}. ${x.text} (${x.fmt})`).join("\n");
  const prompt =
    `The documents below are the complete contract file for a web hosting engagement. Read them as a careful contract manager would: finding the provisions that matter is part of the work. Answer the questions about the terms that apply. Unless a question says otherwise, answer as of ${AS_OF}. Except as the documents record, no notice of non-renewal or termination has been given by either party.\n\n${body}\n\n=== QUESTIONS ===\n\n${qtext}\n\n` +
    `Reply with only a JSON object with the keys "q1" to "q${qs.length}". Numbers are plain JSON numbers (no currency symbol, units or commas); dates are YYYY-MM-DD; other answers are the quoted strings the question allows.`;
  const key = keyOf(qs.map((q) => q.ans));
  const wrong = traps(qs,
    { 0: addDays(end, -90), 1: lastDispatch(addDays(end, -90)) },
    { 1: addDays(dispatch, 1) },
    { 2: addDays(received, 7), 3: F.termHand.date },
    { 2: addBD(F.breachEmail, 7), 3: F.termHand.date },
    { 4: cap + F.passThrough },
    { 5: Math.min(L.direct, cap) + L.property + Math.min(L.data, F.dataCapLetter) },
    { 5: recover + L.profits },
  ).map(keyOf);
  return { qs, prompt, key, wrong, facts: { start, end } };
}

export function fileItem(): Generated {
  const { qs, prompt, key, wrong } = buildFile();
  return {
    authored: withScope(
      {
        why: [`hard (long file pilot); key: ${JSON.stringify(key)}`, ...qs.map((q, i) => `q${i + 1}: ${q.why}`)].join("\n"),
        item: { name: "amend_file_s0", family: "amend_file", category: "amendments", tier: 3, prompt, scorer: "constraint", constraints: [{ name: "matches key", check: "json_matches", value: key }] },
      },
      0,
      "core",
    ),
    units: [{ gold: `\`\`\`json\n${JSON.stringify(key, null, 2)}\n\`\`\``, wrong: wrong.filter((w) => JSON.stringify(w) !== JSON.stringify(key)).map((w) => JSON.stringify(w)) }],
  };
}
