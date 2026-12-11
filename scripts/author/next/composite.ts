// Composite stretch (CritPt-style). Each item gives a model and asks for a quantity
// whose derivation is the work: an optimum over a family, a threshold where the
// behaviour changes, or an expression in a parameter. The prompt names no method
// and no formula. Numeric answers: json_matches, every field within an absolute
// tolerance the prompt states, all or nothing. Symbolic answers: code_exec in
// submission mode; the test parses the submitted Python expression (whitelisted
// AST, stdlib only: the sandbox image python:3.9-slim has no SymPy) and evaluates
// it at parameter points against the solver, relative tolerance 1e-6.

import type { AuthoredItem } from "../emit.js";
import { int, numbersIn, type Rng, redraw, rngFor, seedName } from "./common.js";
import { type RevisionItem, withScope } from "./revision-common.js";
import { trustDecay } from "./stretch-solvers.js";

const r = (x: number, dp: number) => Number(x.toFixed(dp));
const fx = (x: number) => String(Number(x.toFixed(12)));

/** Golden-section maximum of a unimodal `f` on [lo, hi]. */
function goldenMax(f: (t: number) => number, lo: number, hi: number): number {
  const g = (Math.sqrt(5) - 1) / 2;
  let [a, b] = [lo, hi];
  for (let i = 0; i < 200 && b - a > 1e-13; i++) {
    const c = b - g * (b - a);
    const d = a + g * (b - a);
    if (f(c) >= f(d)) b = d;
    else a = c;
  }
  return (a + b) / 2;
}

/** Smallest x in [lo, hi] where `bad(x)` holds, given bad is monotone (false then true). */
function bisect(bad: (x: number) => boolean, lo: number, hi: number): number {
  for (let i = 0; i < 200 && hi - lo > 1e-12; i++) {
    const m = (lo + hi) / 2;
    if (bad(m)) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
}

// ── Solvers ────────────────────────────────────────────────────────────────

/**
 * Stackelberg with a capacity-limited follower. P = a − bQ, costs c1 (leader), c2.
 * Follower's best reply q2(q1) = clamp((a − c2 − b·q1)/(2b), 0, K). The leader's
 * profit is concave on each of the three pieces (capacity binds / interior /
 * follower out), so the optimum is the best of the three clamped vertices.
 * Regime: "cap" (inside the binding piece), "kink" (at the capacity kink; never
 * optimal, the kink is convex), "limit" (exactly the output that keeps the
 * follower out), else "free"/"deter".
 */
export function stackCap(p: { a: number; b: number; c1: number; c2: number; K: number }) {
  const { a, b, c1, c2, K } = p;
  const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
  const follower = (q1: number) => clamp((a - c2 - b * q1) / (2 * b), 0, K);
  const profit = (q1: number) => (a - b * (q1 + follower(q1)) - c1) * q1;
  const k1 = Math.max(0, (a - c2 - 2 * b * K) / b);
  const k2 = (a - c2) / b;
  const cands = [
    { regime: "cap", q1: clamp((a - b * K - c1) / (2 * b), 0, k1) },
    { regime: "free", q1: clamp((a + c2 - 2 * c1) / (2 * b), k1, k2) },
    { regime: "deter", q1: Math.max((a - c1) / (2 * b), k2) },
  ];
  const best = cands.reduce((x, y) => (profit(y.q1) > profit(x.q1) + 1e-9 ? y : x));
  // Region 1's own vertex when it is strictly inside that piece (a rival local maximum).
  const v1 = (a - b * K - c1) / (2 * b);
  const capLocal = v1 > 0 && v1 < k1 ? v1 : null;
  const regime = k1 > 0 && Math.abs(best.q1 - k1) < 1e-9 ? "kink" : Math.abs(best.q1 - k2) < 1e-9 ? "limit" : best.regime;
  const free = (a - 2 * c1 + c2) / (2 * b);
  return { q1: best.q1, q2: follower(best.q1), profit1: profit(best.q1), regime, profit, free, freeProfit: profit(free), capLocal };
}

/** Solve A·x = y (Gaussian elimination, partial pivoting). */
function solve(A: number[][], y: number[]): number[] {
  const n = y.length;
  const M = A.map((row, i) => [...row, y[i] as number]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(M[i]?.[c] as number) > Math.abs(M[piv]?.[c] as number)) piv = i;
    [M[c], M[piv]] = [M[piv] as number[], M[c] as number[]];
    const row = M[c] as number[];
    for (let i = 0; i < n; i++) {
      if (i === c) continue;
      const other = M[i] as number[];
      const f = (other[c] as number) / (row[c] as number);
      for (let j = c; j <= n; j++) other[j] = (other[j] as number) - f * (row[j] as number);
    }
  }
  return M.map((row, i) => (row[n] as number) / (row[i] as number));
}

/** Stationary distribution of an ergodic row-stochastic matrix. */
export function stationary(P: number[][]): number[] {
  const n = P.length;
  const A = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === n - 1 ? 1 : (P[j]?.[i] as number) - (i === j ? 1 : 0))),
  );
  return solve(A, Array.from({ length: n }, (_, i) => (i === n - 1 ? 1 : 0)));
}

/**
 * Retention: transitions (1 − t)·A + t·B (row-stochastic for t in [0, 1]),
 * revenue per state, promotion cost k·t² per customer-month. Long-run average
 * profit g(t) = π(t)·rev − k·t²; the optimum is the grid maximum refined by
 * golden section (the generator screens for a single interior local maximum).
 */
export function retention(p: { A: number[][]; B: number[][]; rev: number[]; k: number }) {
  const P = (t: number) => p.A.map((row, i) => row.map((v, j) => (1 - t) * v + t * (p.B[i]?.[j] as number)));
  const g = (t: number) => stationary(P(t)).reduce((s, x, i) => s + x * (p.rev[i] as number), 0) - p.k * t * t;
  const N = 2000;
  const grid = Array.from({ length: N + 1 }, (_, i) => g(i / N));
  let peaks = 0;
  for (let i = 1; i < N; i++) if ((grid[i] as number) > (grid[i - 1] as number) && (grid[i] as number) >= (grid[i + 1] as number)) peaks++;
  const i0 = grid.indexOf(Math.max(...grid));
  const t = goldenMax(g, Math.max(0, (i0 - 1) / N), Math.min(1, (i0 + 1) / N));
  return { t, profit: g(t), g, peaks };
}

/** Trust crossover: the λ in (0, 1) where two decayed-Beta ratings are equal. */
export function trustCross(h1: boolean[], h2: boolean[]) {
  const f = (l: number) => trustDecay(h1, l).decayed - trustDecay(h2, l).decayed;
  const grid = Array.from({ length: 998 }, (_, i) => 0.002 + i * 0.001);
  const flips = grid.filter((l, i) => i > 0 && Math.sign(f(l)) !== Math.sign(f(grid[i - 1] as number))).length;
  const first = Math.sign(f(0.002));
  const lambda = bisect((l) => Math.sign(f(l)) !== first, 0.002, 0.999);
  return { lambda, rating: trustDecay(h1, lambda).decayed, flips, f };
}

/**
 * Eisenberg–Noe clearing: bank i owes L[i][j] to bank j and d[i] to outside
 * creditors; pays min(owed, external assets + receipts) pro rata. Greatest
 * clearing vector by monotone iteration from full payment. `net` = resources − owed.
 */
export function clearing(e: number[], L: number[][], d: number[]) {
  const n = e.length;
  const owed = L.map((row, i) => row.reduce((s, x) => s + x, 0) + (d[i] as number));
  const pay = [...owed];
  const receipts = () =>
    Array.from({ length: n }, (_, j) => pay.reduce((s, pi, i) => s + (pi * (L[i]?.[j] as number)) / (owed[i] as number), 0));
  for (let it = 0; it < 100_000; it++) {
    const rec = receipts();
    let delta = 0;
    for (let i = 0; i < n; i++) {
      const v = Math.min(owed[i] as number, Math.max(0, (e[i] as number) + (rec[i] as number)));
      delta = Math.max(delta, Math.abs(v - (pay[i] as number)));
      pay[i] = v;
    }
    if (delta < 1e-14) break;
  }
  const rec = receipts();
  return { pay, owed, net: e.map((x, i) => x + (rec[i] as number) - (owed[i] as number)) };
}

/** The slip: a bank that cannot pay in full pays nothing (no pro-rata recovery). */
export function zeroRecovery(e: number[], L: number[][], d: number[]) {
  const n = e.length;
  const owed = L.map((row, i) => row.reduce((s, x) => s + x, 0) + (d[i] as number));
  const ok = Array<boolean>(n).fill(true);
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < n; i++) {
      const res = (e[i] as number) + ok.reduce((s, o, j) => s + (o ? (L[j]?.[i] as number) : 0), 0);
      if (ok[i] && res < (owed[i] as number) - 1e-12) {
        ok[i] = false;
        changed = true;
      }
    }
  }
  return ok;
}

/** C's default threshold in A's asset shock, and B's payment ratio there. */
export function clearingThreshold(e: number[], L: number[][], d: number[]) {
  const shocked = (x: number) => [(e[0] as number) - x, ...e.slice(1)];
  const cDefaults = (x: number) => (clearing(shocked(x), L, d).net[2] as number) < 0;
  const x = bisect(cDefaults, 0, e[0] as number);
  const at = clearing(shocked(x), L, d);
  const naive = bisect((y) => !(zeroRecovery(shocked(y), L, d)[2] as boolean), 0, e[0] as number);
  return {
    shock: x,
    bRatio: (at.pay[1] as number) / (at.owed[1] as number),
    cAtMax: cDefaults(e[0] as number),
    naive,
  };
}

/** 2×2 game, row payoffs R, column payoffs C (entries are [const, coefficient of x]). */
type Lin = [number, number];
export interface Game2 {
  R: [[Lin, Lin], [Lin, Lin]];
  C: [[Lin, Lin], [Lin, Lin]];
}
const at = (l: Lin, x: number) => l[0] + l[1] * x;
/** Mixed equilibrium at x: p = P(Row plays Up), q = P(Column plays Left), values. */
export function mixed2(g: Game2, x: number) {
  const [[r11, r12], [r21, r22]] = g.R.map((row) => row.map((l) => at(l, x))) as [[number, number], [number, number]];
  const [[c11, c12], [c21, c22]] = g.C.map((row) => row.map((l) => at(l, x))) as [[number, number], [number, number]];
  const dr = r11 - r12 - r21 + r22;
  const dc = c11 - c21 - c12 + c22;
  const q = (r22 - r12) / dr;
  const p = (c22 - c21) / dc;
  const pure: string[] = [];
  const R = [[r11, r12], [r21, r22]];
  const C = [[c11, c12], [c21, c22]];
  for (const i of [0, 1])
    for (const j of [0, 1])
      if ((R[i]?.[j] as number) >= (R[1 - i]?.[j] as number) && (C[i]?.[j] as number) >= (C[i]?.[1 - j] as number)) pure.push(`${i}${j}`);
  return { p, q, vRow: (r11 * r22 - r12 * r21) / dr, vCol: (c11 * c22 - c12 * c21) / dc, pure };
}

/**
 * Imperfect public monitoring: a defection raises a public signal with
 * probability p; after a signal both defect for K periods (K = ∞: forever), then
 * cooperate again. One-shot deviation: T − R ≤ p·(R − P)·Σ_{k=1..K} δ^k, so
 * p_min(δ) = (T − R)(1 − δ) / ((R − P)·δ·(1 − δ^K)), δ^∞ = 0.
 */
export const monitorPmin = (g: { T: number; R: number; P: number; K: number }, d: number) =>
  ((g.T - g.R) * (1 - d)) / ((g.R - g.P) * d * (1 - (Number.isFinite(g.K) ? d ** g.K : 0)));

// ── Item builders ──────────────────────────────────────────────────────────

interface Field {
  key: string;
  value: number;
  tol: number;
}

/** Screen: fields pairwise distinct, none a whole number, each further than its tolerance from every prompt number. */
function screenOk(prompt: string, fields: Field[]): boolean {
  const nums = numbersIn(prompt).map(Number);
  if (new Set(fields.map((f) => f.value)).size !== fields.length) return false;
  if (fields.some((f) => Number.isInteger(f.value))) return false; // a whole number is a cheaper guess

  return fields.every((f) => nums.every((n) => Math.abs(n - f.value) > f.tol));
}

const meta = (name: string, family: string, prompt: string) => ({
  name,
  family,
  category: "composite",
  tier: 5,
  prompt,
  tags: ["composite", family],
});

/** JSON-tuple item. `slips` are whole wrong tuples (solver-computed mistakes). */
function numericItem(family: string, seed: number, scenario: string, fields: Field[], why: string, slips: Record<string, number>[] = []): RevisionItem | null {
  const tols = fields.map((f) => `${f.key} within ${f.tol}`).join("; ");
  const prompt = `${scenario}\n\nAnswer with one JSON object with exactly these keys: ${fields.map((f) => `"${f.key}"`).join(", ")}. Give every value as a JSON number, not a string. A value is accepted when it is within the stated tolerance of the exact result (${tols}). ${fields.length > 1 ? "All fields must be right." : ""}`.trimEnd();
  if (!screenOk(prompt, fields)) return null;
  const value = Object.fromEntries(fields.map((f) => [f.key, f.value]));
  const tolerance = Object.fromEntries(fields.map((f) => [f.key, { abs: f.tol }]));
  for (const s of slips) if (fields.every((f) => Math.abs((s[f.key] as number) - f.value) <= f.tol)) return null;
  const wrong = [
    ...fields.map((f) => JSON.stringify({ ...value, [f.key]: f.value + 3 * f.tol })),
    JSON.stringify({ ...value, [(fields[0] as Field).key]: String((fields[0] as Field).value) }),
    ...slips.map((s) => JSON.stringify(Object.fromEntries(fields.map((f) => [f.key, r(s[f.key] as number, 6)])))),
  ];
  const authored: AuthoredItem = withScope(
    { why, item: { ...meta(seedName(family, seed), family, prompt), scorer: "constraint", constraints: [{ name: "matches tuple", check: "json_matches", value, tolerance }] } },
    seed,
    "stretch",
  );
  return { authored, units: [{ gold: `\`\`\`json\n${JSON.stringify(value, null, 2)}\n\`\`\``, wrong }] };
}

/** Python test for a submitted expression in `v`, checked at `points` (rel 1e-6). */
export const exprTest = (v: string, points: [number, number][]): string =>
  [
    "import ast",
    "import math",
    "",
    `VAR = ${JSON.stringify(v)}`,
    `POINTS = ${JSON.stringify(points)}`,
    "FUNCS = {'sqrt': math.sqrt, 'exp': math.exp, 'log': math.log}",
    "OK = (ast.Expression, ast.BinOp, ast.UnaryOp, ast.Add, ast.Sub, ast.Mult, ast.Div, ast.Pow,",
    "      ast.USub, ast.UAdd, ast.Constant, ast.Name, ast.Load, ast.Call)",
    "",
    "mod = ast.parse(SUBMISSION.strip())",
    "assert len(mod.body) == 1, 'expected one expression'",
    "stmt = mod.body[0]",
    "if isinstance(stmt, ast.Assign) and len(stmt.targets) == 1:",
    "    node = stmt.value",
    "else:",
    "    assert isinstance(stmt, ast.Expr), 'expected an expression'",
    "    node = stmt.value",
    "tree = ast.Expression(node)",
    "for n in ast.walk(tree):",
    "    assert isinstance(n, OK), 'disallowed syntax: %s' % type(n).__name__",
    "    if isinstance(n, ast.Constant):",
    "        assert type(n.value) in (int, float), 'non-numeric constant'",
    "    if isinstance(n, ast.Name):",
    "        assert n.id == VAR or n.id in FUNCS, 'unknown name: %s' % n.id",
    "    if isinstance(n, ast.Call):",
    "        assert isinstance(n.func, ast.Name) and not n.keywords, 'disallowed call'",
    "code = compile(tree, '<answer>', 'eval')",
    "for x, want in POINTS:",
    "    got = float(eval(code, {'__builtins__': {}}, dict(FUNCS, **{VAR: x})))",
    "    assert abs(got - want) <= 1e-6 * abs(want) + 1e-9, 'at %s=%r: %r != %r' % (VAR, x, got, want)",
    "",
  ].join("\n");

/** Expression item: code_exec submission; gold and slips are JS/Python-common expression strings. */
function exprItem(family: string, seed: number, scenario: string, v: string, range: [number, number], fn: (x: number) => number, gold: string, slips: string[], why: string): RevisionItem {
  const [lo, hi] = range;
  const xs = [0.07, 0.29, 0.5, 0.71, 0.93].map((u) => r(lo + u * (hi - lo), 6));
  const points: [number, number][] = xs.map((x) => [x, fn(x)]);
  const name = seedName(family, seed);
  const prompt = `${scenario}\n\nReply with only a \`\`\`python fenced block containing one Python expression in the variable ${v}, built from numbers, ${v}, + - * / ** and parentheses (sqrt, exp and log may be called). It is graded by evaluating it at several values of ${v} between ${lo} and ${hi} and comparing with the exact answer to a relative tolerance of 1e-6.`;
  const block = (e: string) => `\`\`\`python\n${e}\n\`\`\``;
  const authored: AuthoredItem = withScope(
    { why, item: { ...meta(name, family, prompt), scorer: "code_exec", submission: "python", testFile: `${name}.test.py` } },
    seed,
    "stretch",
  );
  return {
    authored,
    units: [{ gold: block(gold), wrong: [...slips.map(block), block(fx(fn((lo + hi) / 2))), block(`import os\n${gold}`)] }],
    testFiles: [{ name: `${name}.test.py`, content: exprTest(v, points) }],
  };
}

/** Evaluate a Python-compatible arithmetic expression in JS (tests and slip screens). */
export const evalExpr = (expr: string, v: string, x: number): number =>
  (new Function(v, `return (${expr});`) as (x: number) => number)(x);

// ── Families ───────────────────────────────────────────────────────────────

// Seed 1: textbook optimum wins, but the capacity piece has a rival local maximum within 10%.
const STACK_REGIME = ["cap", "free", "limit"] as const;

function stackItem(seed: number): RevisionItem {
  const family = "composite_stackcap";
  const rng = rngFor(family, seed);
  const want = STACK_REGIME[seed] as string;
  return redraw(
    family,
    () => {
      const a = int(rng, 100, 240);
      const p = { a, b: int(rng, 1, 3), c1: int(rng, 5, 40), c2: int(rng, 5, 60), K: int(rng, 4, 40) };
      const s = stackCap(p);
      if (s.regime !== want || s.q1 <= 0 || s.profit1 <= 0) return null;
      // Textbook Stackelberg follower output: positive for cap/free (so capacity matters), negative
      // for limit (so the formula must be abandoned for the exit corner).
      const freeQ2 = (p.a + 2 * p.c1 - 3 * p.c2) / (4 * p.b);
      if (want === "limit" ? freeQ2 > -0.5 : freeQ2 <= 1) return null;
      if (want !== "free" && Math.abs(s.q1 - s.free) < 0.5) return null;
      const rival = s.capLocal;
      if (want === "free" && (rival === null || s.profit(rival) < 0.9 * s.profit1 || Math.abs(rival - s.q1) < 0.5)) return null;
      const scenario = `Two firms sell an identical product. Inverse demand is P = ${p.a} − ${p.b}·Q, where Q is total output. Firm 1 has a constant marginal cost of ${p.c1} and firm 2 of ${p.c2}; there are no fixed costs. Firm 2's plant can produce at most ${p.K} units. Firm 1 chooses its output first; firm 2 observes it and then chooses its own output. Each firm maximises its own profit. In the subgame-perfect equilibrium, what output does firm 1 produce ("q1") and what profit does it earn ("profit1")?`;
      return numericItem(
        family,
        seed,
        scenario,
        [
          { key: "q1", value: r(s.q1, 4), tol: 0.001 },
          { key: "profit1", value: r(s.profit1, 2), tol: 0.05 },
        ],
        `stackCap: optimum in the "${s.regime}" piece (q1=${fx(s.q1)}, q2=${fx(s.q2)}); ${want === "free" ? `rival local maximum where capacity binds at q1=${fx(rival as number)}` : `textbook Stackelberg q1=${fx(s.free)} is wrong here`}.`,
        want === "free" ? [{ q1: rival as number, profit1: s.profit(rival as number) }] : [{ q1: s.free, profit1: s.freeProfit }],
      );
    },
    20_000,
  );
}

/** A row of three integer percentages, each ≥ 4, summing to 100. */
function row3(rng: Rng): number[] {
  const a = int(rng, 4, 88);
  const b = int(rng, 4, 92 - a);
  return [a, b, 100 - a - b];
}

function retentionItem(seed: number): RevisionItem {
  const family = "composite_retention";
  const rng = rngFor(family, seed);
  const names = ["loyal", "at-risk", "lapsed"];
  return redraw(
    family,
    () => {
      const A = [0, 1, 2].map(() => row3(rng));
      // Promotion shifts mass toward loyal: B moves m points from at-risk/lapsed into loyal.
      const B = A.map((row) => {
        const take1 = Math.min(int(rng, 0, 25), (row[1] as number) - 2);
        const take2 = Math.min(int(rng, 0, 25), (row[2] as number) - 2);
        return [(row[0] as number) + take1 + take2, (row[1] as number) - take1, (row[2] as number) - take2];
      });
      const p = { A: A.map((x) => x.map((v) => v / 100)), B: B.map((x) => x.map((v) => v / 100)), rev: [int(rng, 20, 45), int(rng, 5, 15), 0], k: int(rng, 2, 14) };
      const s = retention(p);
      if (s.peaks !== 1 || s.t < 0.15 || s.t > 0.85) return null;
      if (s.profit - Math.max(s.g(0), s.g(1)) < 0.1) return null;
      const term = (base: number, dlt: number) => `${(base / 100).toFixed(2)}${dlt === 0 ? "" : ` ${dlt > 0 ? "+" : "−"} ${(Math.abs(dlt) / 100).toFixed(2)}t`}`;
      const rows = names.map(
        (n, i) => `from ${n}: to loyal ${term(A[i]?.[0] as number, (B[i]?.[0] as number) - (A[i]?.[0] as number))}, to at-risk ${term(A[i]?.[1] as number, (B[i]?.[1] as number) - (A[i]?.[1] as number))}, to lapsed ${term(A[i]?.[2] as number, (B[i]?.[2] as number) - (A[i]?.[2] as number))}`,
      );
      const scenario = `A subscription service classifies each customer every month as loyal, at-risk or lapsed. It runs a retention promotion at an intensity t between 0 and 1, chosen once and kept the same every month. With intensity t, a customer's state next month depends only on the state this month, with these probabilities: ${rows.join("; ")}. A customer brings in revenue of $${p.rev[0]} in a month spent loyal, $${p.rev[1]} in a month spent at-risk and nothing while lapsed. The promotion costs ${p.k}·t² dollars per customer per month, whatever the customer's state. The service wants the intensity that maximises its long-run average profit per customer per month. Find that intensity ("t", to four decimals) and the long-run average monthly profit per customer it yields ("profit", dollars to four decimals).`;
      const s0 = stationary(p.A).reduce((acc, x, i) => acc + x * (p.rev[i] as number), 0);
      return numericItem(
        family,
        seed,
        scenario,
        [
          { key: "t", value: r(s.t, 4), tol: 0.001 },
          { key: "profit", value: r(s.profit, 4), tol: 0.001 },
        ],
        `retention: stationary π(t) of (1−t)A+tB, maximise π·rev − k t² (single interior peak; g(0)=${fx(s.g(0))}, g(1)=${fx(s.g(1))}).`,
        [
          { t: 0, profit: s0 },
          { t: 1, profit: s.g(1) },
        ],
      );
    },
    20_000,
  );
}

function trustItem(seed: number): RevisionItem {
  const family = "composite_trustcross";
  const rng = rngFor(family, seed);
  return redraw(
    family,
    () => {
      // One supplier improving over time, one slipping; random within that trend.
      const n1 = int(rng, 8, 12);
      const n2 = int(rng, 8, 12);
      const h1 = Array.from({ length: n1 }, (_, i) => rng() < 0.2 + (0.65 * i) / (n1 - 1));
      const h2 = Array.from({ length: n2 }, (_, i) => rng() < 0.95 - (0.5 * i) / (n2 - 1));
      const s = trustCross(h1, h2);
      if (s.flips !== 1 || s.lambda < 0.25 || s.lambda > 0.95) return null;
      if (Math.abs(s.f(0.002)) < 0.03 || Math.abs(s.f(0.999)) < 0.02) return null;
      const show = (h: boolean[]) => h.map((g) => (g ? "good" : "bad")).join(", ");
      const scenario = `A buyer rates two suppliers from their delivery histories, each listed oldest first, one delivery per round, the last entry being the most recent round. Ayla: ${show(h1)}. Brin: ${show(h2)}. A supplier's rating is the posterior mean of the probability that its next delivery is good, starting from a uniform Beta(1, 1) prior on that probability, where a delivery made k rounds before the most recent one counts as λ^k of an observation (the most recent counts fully, and fractional observations enter the posterior as fractional counts); the prior itself is not discounted. Here 0 < λ < 1 is a forgetting factor, and there is exactly one value of λ in that interval at which the two suppliers' ratings are equal. Find that λ ("lambda") and the common rating there ("rating"), each to five decimals.`;
      return numericItem(
        family,
        seed,
        scenario,
        [
          { key: "lambda", value: r(s.lambda, 5), tol: 0.0001 },
          { key: "rating", value: r(s.rating, 5), tol: 0.0001 },
        ],
        `trustCross: decayed Beta(1,1) means (alignment.ts decayedScore) cross once; f(0+)=${fx(s.f(0.002))}, f(1−)=${fx(s.f(0.999))}.`,
      );
    },
    20_000,
  );
}

const BANKS = ["A", "B", "C", "D"];

function clearingItem(seed: number): RevisionItem {
  const family = "composite_clearing";
  const rng = rngFor(family, seed);
  return redraw(
    family,
    () => {
      // A owes B and D; D owes B; B owes C; C owes A. C's only exposure to A runs through B and D.
      const L = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
      const set = (i: number, j: number, v: number) => {
        (L[i] as number[])[j] = v;
      };
      set(0, 1, 5 * int(rng, 6, 16));
      set(0, 3, 5 * int(rng, 2, 10));
      set(3, 1, 5 * int(rng, 2, 10));
      set(1, 2, 5 * int(rng, 6, 16));
      set(2, 0, 5 * int(rng, 1, 6));
      const d = BANKS.map(() => 5 * int(rng, 4, 16));
      const owed = L.map((row, i) => row.reduce((s, x) => s + x, 0) + (d[i] as number));
      const inflow = BANKS.map((_, j) => L.reduce((s, row) => s + (row[j] as number), 0));
      const e = BANKS.map((_, i) => (owed[i] as number) - (inflow[i] as number) + int(rng, 3, 25));
      if (e.some((x) => x < 10)) return null;
      const s = clearingThreshold(e, L, d);
      if (!s.cAtMax || s.bRatio > 0.99 || s.shock < 5) return null;
      if (Math.abs(s.shock - s.naive) < 1) return null;
      const debts = L.flatMap((row, i) => row.flatMap((v, j) => (v > 0 ? [`${BANKS[i]} owes ${BANKS[j]} ${v}`] : [])));
      const scenario = `Four banks, A, B, C and D, have these balance sheets (all amounts in $ millions). External assets: ${BANKS.map((b, i) => `${b} ${e[i]}`).join(", ")}. Debts to outside depositors: ${BANKS.map((b, i) => `${b} ${d[i]}`).join(", ")}. Debts between banks: ${debts.join("; ")}. All debts fall due on the same date and rank equally. A bank that can pay all its debts does so; one that cannot pays out everything it has (its external assets plus whatever other banks pay it), shared among all its creditors in proportion to the amounts they are owed. There are no bankruptcy costs, and all payments are settled simultaneously (take the largest mutually consistent set of payments). As things stand every bank can pay in full. Now A's external assets lose x of their value. Find the smallest x at which bank C can no longer pay its debts in full ("shock", in $ millions to two decimals), and the fraction of its total debts that bank B pays at that x ("b_ratio", to four decimals).`;
      return numericItem(
        family,
        seed,
        scenario,
        [
          { key: "shock", value: r(s.shock, 2), tol: 0.01 },
          { key: "b_ratio", value: r(s.bRatio, 4), tol: 0.0001 },
        ],
        `clearingThreshold: Eisenberg–Noe greatest clearing vector, bisection on A's shock; zero-recovery cascade gives ${fx(s.naive)}.`,
        [{ shock: s.naive, b_ratio: s.bRatio }],
      );
    },
    20_000,
  );
}

const lin = (c0: number, c1: number, v: string) => `(${c0}${c1 === 0 ? "" : ` ${c1 > 0 ? "+" : "-"} ${Math.abs(c1) === 1 ? "" : `${Math.abs(c1)}*`}${v}`})`;
const ASK = [
  { key: "vRow", text: "Row's expected payoff in the game's Nash equilibrium" },
  { key: "p", text: "the probability that Row plays Up in the game's Nash equilibrium" },
  { key: "vCol", text: "Column's expected payoff in the game's Nash equilibrium" },
] as const;

function mixedItem(seed: number): RevisionItem {
  const family = "composite_mixed";
  const rng = rngFor(family, seed);
  const ask = ASK[seed] as (typeof ASK)[number];
  return redraw(
    family,
    () => {
      const X = int(rng, 2, 5);
      const e = () => int(rng, 0, 9);
      const g: Game2 = {
        R: [[[e(), 1], [e(), 0]], [[e(), 0], [e(), 0]]],
        C: [[[e(), 0], [e(), 0]], [[e(), 1], [e(), 0]]],
      };
      const xs = Array.from({ length: 41 }, (_, i) => (X * i) / 40);
      for (const x of xs) {
        const m = mixed2(g, x);
        if (m.pure.length > 0 || !(m.p > 0.05 && m.p < 0.95 && m.q > 0.05 && m.q < 0.95)) return null;
      }
      const fn = (x: number) => mixed2(g, x)[ask.key];
      if (Math.abs(fn(X) - fn(0)) < 0.15) return null;
      const [[r11, r12], [r21, r22]] = g.R.map((row) => row.map((l) => l[0])) as [[number, number], [number, number]];
      const [[c11, c12], [c21, c22]] = g.C.map((row) => row.map((l) => l[0])) as [[number, number], [number, number]];
      // r11 = r11 + x, c21 = c21 + x.
      const dr = lin(r11 - r12 - r21 + r22, 1, "x");
      const dc = lin(c11 - c21 - c12 + c22, -1, "x");
      const gold = {
        vRow: `${lin(r11 * r22 - r12 * r21, r22, "x")}/${dr}`,
        p: `${lin(c22 - c21, -1, "x")}/${dc}`,
        vCol: `${lin(c11 * c22 - c12 * c21, -c12, "x")}/${dc}`,
      };
      const q = `${lin(r22 - r12, 0, "x")}/${dr}`;
      const slips = {
        vRow: [`${lin(c11 * c22 - c12 * c21, -c12, "x")}/${dc}`, `${q}*${lin(r11, 1, "x")} + (1 - ${q})*${r21}`],
        p: [q, `1 - ${gold.p}`],
        vCol: [gold.vRow, `${gold.p}*${c12} + (1 - ${gold.p})*${lin(c21, 1, "x")}`],
      }[ask.key];
      for (const sl of slips) if (Math.abs(evalExpr(sl, "x", X * 0.37) - fn(X * 0.37)) < 1e-3) return null;
      const cell = (i: number, j: number) => {
        const rr = g.R[i]?.[j] as Lin;
        const cc = g.C[i]?.[j] as Lin;
        const s = (l: Lin) => (l[1] === 0 ? `${l[0]}` : `${l[0]} + x`);
        return `(${s(rr)}, ${s(cc)})`;
      };
      const scenario = `Two players, Row and Column, play the following game once, choosing simultaneously. Row picks Up or Down, Column picks Left or Right. Payoffs are listed as (Row's, Column's), and x is a parameter with 0 ≤ x ≤ ${X}:\n\n|      | Left | Right |\n|------|------|-------|\n| Up   | ${cell(0, 0)} | ${cell(0, 1)} |\n| Down | ${cell(1, 0)} | ${cell(1, 1)} |\n\nFor every x in that range the game has exactly one Nash equilibrium. Give ${ask.text} as a function of x.`;
      return exprItem(family, seed, scenario, "x", [0, X], fn, gold[ask.key], slips, `mixed2: ${ask.key}(x) from the indifference conditions; no pure equilibrium on [0, ${X}].`);
    },
    20_000,
  );
}

const PUNISH = [Number.POSITIVE_INFINITY, 2, 3];

function monitorItem(seed: number): RevisionItem {
  const family = "composite_monitor";
  const rng = rngFor(family, seed);
  const K = PUNISH[seed] as number;
  return redraw(family, () => {
    const R = int(rng, 4, 9);
    const T = R + int(rng, 1, 6);
    const P = int(rng, 1, R - 2);
    const S = P - int(rng, 1, 3);
    const g = { T, R, P, K };
    const fn = (d: number) => monitorPmin(g, d);
    // Range where p_min ≤ 1: from the δ with p_min = 1 up to 0.97.
    const lo = r(bisect((d) => fn(d) <= 1, 0.01, 0.99) + 0.02, 2);
    if (lo > 0.85) return null;
    const tail = Number.isFinite(K) ? ` * (1 - d**${K})` : "";
    const gold = `${T - R}*(1 - d)/(${R - P}*d${tail})`;
    const slips = [
      `${T - R}*(1 - d)/(${T - P}*d${tail})`,
      `${T - R}/(${R - P}*d${tail})`,
      Number.isFinite(K) ? `${T - R}*(1 - d)/(${R - P}*d)` : `${T - R}*(1 - d)/(${R - P}*d*(1 - d**2))`,
    ];
    const punish = Number.isFinite(K)
      ? `both players defect for the next ${K} periods and then return to cooperating (a signal raised during those ${K} periods changes nothing)`
      : "both players defect in every period from then on";
    const scenario = `Two firms play the same prisoner's dilemma every period, forever, and discount future payoffs by a factor δ per period. Per-period payoffs: both cooperate ${R} each; both defect ${P} each; a firm that defects while the other cooperates gets ${T}, and the cooperator gets ${S}. Actions are not observed directly. Instead, in any period in which at least one firm defects, a public alarm sounds at the end of the period with probability p (independently each period); when both cooperate it never sounds. The firms follow this strategy: cooperate as long as no alarm has sounded; after an alarm, ${punish}. Find the smallest alarm probability p for which this strategy profile is a subgame-perfect equilibrium, as a function of δ (for δ high enough that this p is at most 1). Write δ as d.`;
    return exprItem(family, seed, scenario, "d", [lo, 0.97], fn, gold, slips, `monitorPmin: one-shot deviation T−R ≤ p(R−P)Σδ^k over the ${Number.isFinite(K) ? `${K}-period` : "permanent"} punishment.`);
  });
}

// Runtime cut: 2 variants per family (seeds 0 and 1; seed 2 dropped).
export const compositeItems = (): RevisionItem[] =>
  [stackItem, retentionItem, trustItem, clearingItem, mixedItem, monitorItem].flatMap((f) => [0, 1].map((s) => f(s)));
