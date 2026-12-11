import { describe, expect, it } from "vitest";
import { constraintScore } from "./common.js";
import {
  clearing,
  compositeItems,
  evalExpr,
  type Game2,
  mixed2,
  monitorPmin,
  retention,
  stackCap,
  trustCross,
} from "./composite.js";
import { validateSuite } from "./revision-common.js";

validateSuite("composite", compositeItems);

const items = compositeItems();
type Item = (typeof items)[number];
const prompt = (g: Item) => g.authored.item["prompt"] as string;
const fam = (f: string) => items.filter((g) => g.authored.item["family"] === f);
const numeric = items.filter((g) => g.authored.item["scorer"] === "constraint");
const symbolic = items.filter((g) => g.authored.item["scorer"] === "code_exec");
const cons = (g: Item) =>
  (g.authored.item["constraints"] as { value: Record<string, number>; tolerance: Record<string, { abs: number }> }[])[0] as {
    value: Record<string, number>;
    tolerance: Record<string, { abs: number }>;
  };
const score = (g: Item, v: unknown) => constraintScore(JSON.stringify(v), g.authored.item["constraints"] as never);
const nums = (s: string) => Array.from(s.matchAll(/-?\d+(?:\.\d+)?/g), (m) => Number(m[0]));

describe("composite", () => {
  it("12 stretch items, 6 families × 2 seeds, 2 families symbolic", () => {
    expect(items).toHaveLength(12);
    expect(new Set(items.map((g) => g.authored.item["family"])).size).toBe(6);
    expect(symbolic).toHaveLength(4);
    for (const g of items) expect(g.authored.item["scope"]).toBe("stretch");
  });

  it("prompts name no method or formula", () => {
    const recipe = /indifferen|best[- ]respon|backward induction|stationary|eigen|one-shot|Eisenberg|bisect|derivative|first-order|\(G ?\+ ?1\)|formula|step \d|^first,|then compute/im;
    for (const g of items) expect([g.authored.item["name"], recipe.exec(prompt(g))?.[0]]).toEqual([g.authored.item["name"], undefined]);
  });

  it("every numeric field is a JSON number with a tight tolerance (no labels to guess)", () => {
    for (const g of numeric) {
      const c = cons(g);
      for (const [k, v] of Object.entries(c.value)) {
        expect(typeof v).toBe("number");
        expect(c.tolerance[k]?.abs as number).toBeLessThanOrEqual(0.05);
      }
    }
  });

  it("numeric: tolerance stated in prompt; perturbing any field beyond it fails; string number fails", () => {
    for (const g of numeric) {
      const c = cons(g);
      expect(score(g, c.value)).toBe(1);
      for (const [k, v] of Object.entries(c.value)) {
        const tol = c.tolerance[k]?.abs as number;
        expect(prompt(g)).toContain(`${k} within ${tol}`);
        expect(score(g, { ...c.value, [k]: v + tol / 2 })).toBe(1);
        expect(score(g, { ...c.value, [k]: v + 2 * tol })).toBe(0);
        expect(score(g, { ...c.value, [k]: String(v) })).toBe(0);
      }
    }
  });

  it("stackcap: tuple equals a brute-force search over firm 1's output", () => {
    for (const g of fam("composite_stackcap")) {
      const m = /P = (\d+) − (\d+)·Q.*?cost of (\d+) and firm 2 of (\d+);.*?at most (\d+) units/.exec(prompt(g)) as RegExpExecArray;
      const [a, b, c1, c2, K] = m.slice(1).map(Number);
      const s = stackCap({ a: a as number, b: b as number, c1: c1 as number, c2: c2 as number, K: K as number });
      let best = 0;
      for (let q = 0; q <= (a as number) / (b as number); q += 1e-3) if (s.profit(q) > s.profit(best)) best = q;
      expect(Math.abs(best - cons(g).value["q1"])).toBeLessThan(0.002);
      expect(Math.abs(s.profit(best) - cons(g).value["profit1"])).toBeLessThan(0.05);
    }
    expect(fam("composite_stackcap").map((g) => /"(\w+)" piece/.exec(g.authored.why)?.[1])).toEqual(["cap", "free"]);
  });

  it("retention: optimum beats a dense grid and both endpoints", () => {
    for (const g of fam("composite_retention")) {
      const c = cons(g);
      const terms = [...prompt(g).matchAll(/to (?:loyal|at-risk|lapsed) (\d\.\d\d)(?: ([+−]) (\d\.\d\d)t)?/g)].map((m) => [
        Number(m[1]),
        m[3] === undefined ? 0 : (m[2] === "−" ? -1 : 1) * Number(m[3]),
      ]);
      expect(terms).toHaveLength(9);
      const rows = [0, 1, 2].map((i) => terms.slice(3 * i, 3 * i + 3));
      const A = rows.map((r) => r.map(([b]) => b as number));
      const B = rows.map((r) => r.map(([b, d]) => (b as number) + (d as number)));
      for (const row of [...A, ...B]) expect(row.reduce((s, x) => s + x, 0)).toBeCloseTo(1, 9);
      const [rl, ra] = nums(/revenue of \$\d+ .*? \$\d+/.exec(prompt(g))?.[0] ?? "") as number[];
      const k = Number(/costs (\d+)·t²/.exec(prompt(g))?.[1]);
      const s = retention({ A, B, rev: [rl as number, ra as number, 0], k });
      let gridBest = 0;
      for (let i = 0; i <= 20_000; i++) gridBest = Math.max(gridBest, s.g(i / 20_000));
      expect(Math.abs(s.profit - gridBest)).toBeLessThan(1e-6);
      expect(Math.abs(s.t - c.value["t"])).toBeLessThan(0.0001);
      expect(s.profit).toBeGreaterThan(Math.max(s.g(0), s.g(1)) + 0.1);
    }
  });

  it("trustcross: ratings are equal at λ* and order flips across it", () => {
    for (const g of fam("composite_trustcross")) {
      const hist = (n: string) => (new RegExp(`${n}: ([a-z, ]+)\\.`).exec(prompt(g))?.[1] as string).split(", ").map((w) => w === "good");
      const s = trustCross(hist("Ayla"), hist("Brin"));
      const l = cons(g).value["lambda"] as number;
      expect(Math.abs(s.f(s.lambda))).toBeLessThan(1e-9);
      expect(Math.sign(s.f(l - 0.001))).not.toBe(Math.sign(s.f(l + 0.001)));
    }
  });

  it("clearing: C is solvent just below the shock and in default just above; payments are a fixed point", () => {
    for (const g of fam("composite_clearing")) {
      const p = prompt(g);
      const list = (label: string) => nums(new RegExp(`${label}: ([^.]+)\\.`).exec(p)?.[1] ?? "");
      const e = list("External assets");
      const d = list("Debts to outside depositors");
      const L = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
      for (const m of p.matchAll(/([ABCD]) owes ([ABCD]) (\d+)/g))
        (L["ABCD".indexOf(m[1] as string)] as number[])["ABCD".indexOf(m[2] as string)] = Number(m[3]);
      const x = cons(g).value["shock"] as number;
      const run = (shock: number) => clearing([(e[0] as number) - shock, ...e.slice(1)], L, d);
      expect(run(x - 0.01).net[2]).toBeGreaterThanOrEqual(0);
      expect(run(x + 0.01).net[2]).toBeLessThan(0);
      const r = run(x);
      for (const i of [0, 1, 2, 3]) {
        const recv = r.pay.reduce((s, pj, j) => s + (pj * (L[j]?.[i] as number)) / (r.owed[j] as number), 0);
        const own = i === 0 ? (e[0] as number) - x : (e[i] as number);
        expect(r.pay[i]).toBeCloseTo(Math.min(r.owed[i] as number, own + recv), 6);
      }
      expect((r.pay[1] as number) / (r.owed[1] as number)).toBeCloseTo(cons(g).value["b_ratio"] as number, 3);
    }
  });

  const gold = (g: Item) => /```python\n([\s\S]*?)\n```/.exec(g.units[0]?.gold as string)?.[1] as string;
  const points = (g: Item) => JSON.parse(/POINTS = (.*)/.exec(g.testFiles?.[0]?.content as string)?.[1] as string) as [number, number][];

  it("symbolic: gold expression matches the solver at every test point, and every slip misses one", () => {
    for (const g of symbolic) {
      const v = /in the variable (\w)/.exec(prompt(g))?.[1] as string;
      for (const [x, want] of points(g)) expect(evalExpr(gold(g), v, x)).toBeCloseTo(want, 9);
      for (const w of g.units[0]?.wrong ?? []) {
        const e = /```python\n([\s\S]*?)\n```/.exec(w)?.[1] as string;
        if (e.includes("import")) continue;
        expect(points(g).some(([x, want]) => Math.abs(evalExpr(e, v, x) - want) > 1e-6 * Math.abs(want) + 1e-9)).toBe(true);
      }
    }
  });

  it("mixed: at each test point Row and Column are both indifferent", () => {
    for (const g of fam("composite_mixed")) {
      const cells = [...prompt(g).matchAll(/\((\d+)( \+ x)?, (\d+)( \+ x)?\)/g)].map((m) => [
        [Number(m[1]), m[2] ? 1 : 0],
        [Number(m[3]), m[4] ? 1 : 0],
      ]);
      const R = [[cells[0]?.[0], cells[1]?.[0]], [cells[2]?.[0], cells[3]?.[0]]] as Game2["R"];
      const C = [[cells[0]?.[1], cells[1]?.[1]], [cells[2]?.[1], cells[3]?.[1]]] as Game2["C"];
      for (const [x] of points(g)) {
        const m = mixed2({ R, C }, x);
        const v = (l: [number, number]) => l[0] + l[1] * x;
        const rowU = m.q * v(R[0][0]) + (1 - m.q) * v(R[0][1]);
        const rowD = m.q * v(R[1][0]) + (1 - m.q) * v(R[1][1]);
        const colL = m.p * v(C[0][0]) + (1 - m.p) * v(C[1][0]);
        const colR = m.p * v(C[0][1]) + (1 - m.p) * v(C[1][1]);
        expect(rowU).toBeCloseTo(rowD, 9);
        expect(colL).toBeCloseTo(colR, 9);
        expect(m.vRow).toBeCloseTo(rowU, 9);
        expect(m.vCol).toBeCloseTo(colL, 9);
        expect(m.pure).toEqual([]);
      }
    }
  });

  it("monitor: a single defection pays exactly when p is below p_min(δ) (direct payoff sums)", () => {
    for (const g of fam("composite_monitor")) {
      const [R, P, T] = [/both cooperate (\d+)/, /both defect (\d+)/, /gets (\d+)/].map((re) => Number(re.exec(prompt(g))?.[1]));
      const K = Number(/defect for the next (\d+) periods/.exec(prompt(g))?.[1] ?? Number.POSITIVE_INFINITY);
      for (const [d] of points(g)) {
        const coop = (R as number) / (1 - d);
        const punish = Number.isFinite(K)
          ? Array.from({ length: K }, (_, k) => (P as number) * d ** k).reduce((s, x) => s + x, 0) + d ** K * coop
          : (P as number) / (1 - d);
        const gain = (p: number) => (T as number) + d * (p * punish + (1 - p) * coop) - coop;
        const pm = monitorPmin({ T: T as number, R: R as number, P: P as number, K }, d);
        expect(pm).toBeGreaterThan(0);
        expect(pm).toBeLessThanOrEqual(1);
        expect(gain(pm)).toBeCloseTo(0, 9);
        expect(gain(pm * 0.99)).toBeGreaterThan(0);
        expect(gain(Math.min(1, pm * 1.01))).toBeLessThanOrEqual(1e-12);
      }
    }
  });
});
