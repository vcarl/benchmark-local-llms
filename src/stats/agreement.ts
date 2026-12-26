import { tTwoSidedP } from "./student-t.js";

// ─── Agreement between repeated runs ─────────────────────────────────────────
//
// A config may run the same suites several times. Two passes "agree" when the
// gap between their pass rates is within what run-to-run noise explains.

/** One suite (a cell) of a config that ran more than once. */
export interface RepeatedCell {
  readonly weight: number;
  /** Items in scope. */
  readonly items: number;
  /**
   * Items passed by each listed run, oldest first, in scope; null for a run that
   * does not count. Its slot stays, so slot `j` is the same rerun in every cell.
   * A cell with no listed run from an earlier session is offset by one from the
   * cells that have it: nothing recorded tells the two cases apart.
   */
  readonly passes: ReadonlyArray<number | null>;
  /** Sum over in-scope items of each item's per-run variance; 0 with one run. */
  readonly variance: number;
  /** In-scope items whose result was not the same in every run. */
  readonly changed: number;
}

export interface Agreement {
  /** Fewest and most counted runs over the cells. */
  readonly runs: readonly [number, number];
  readonly agree: boolean;
  /**
   * The pair of passes (`a` older, `b` newer) that differs most, as rates on the
   * suites both hold: the tested pair with the smallest p-value, else the pair
   * with the largest gap. Null when no two passes share a suite.
   */
  readonly widest: { readonly a: number; readonly b: number; readonly suites: number } | null;
}

/** Overall false-alarm rate across all tested pairs; split evenly between them. */
const SIGNIFICANCE = 0.01;

/** Fewer changed items leave too little variation to estimate noise from. */
const MIN_CHANGED = 5;

interface Pair {
  readonly a: number;
  readonly b: number;
  readonly suites: number;
  readonly tested: boolean;
  readonly p: number;
}

/** Runs `i` and `j`, over the cells where both count. */
const pairOf = (cells: ReadonlyArray<RepeatedCell>, i: number, j: number): Pair | null => {
  const shared = cells.flatMap((c) => {
    const [a, b] = [c.passes[i] ?? null, c.passes[j] ?? null];
    return a === null || b === null ? [] : [{ ...c, a, b }];
  });
  if (shared.length === 0) return null;
  let w = 0;
  let sumA = 0;
  let sumB = 0;
  let noiseSq = 0;
  let changed = 0;
  for (const c of shared) {
    w += c.weight;
    sumA += (c.weight * c.a) / c.items;
    sumB += (c.weight * c.b) / c.items;
    noiseSq += (c.weight / c.items) ** 2 * c.variance;
    changed += c.changed;
  }
  const a = sumA / w;
  const b = sumB / w;
  const diff = Math.abs(b - a);
  const noise = Math.sqrt(2 * noiseSq) / w;
  const tested = changed >= MIN_CHANGED;
  const p = !tested ? 1 : diff === 0 ? 1 : noise === 0 ? 0 : tTwoSidedP(diff / noise, changed - 1);
  return { a, b, suites: shared.length, tested, p };
};

export const agreement = (cells: ReadonlyArray<RepeatedCell>): Agreement => {
  const kept = cells.filter((c) => c.weight > 0 && c.items > 0);
  if (kept.length === 0) return { runs: [0, 0], agree: true, widest: null };
  const counts = kept.map((c) => c.passes.filter((p) => p !== null).length);
  const runs = [Math.min(...counts), Math.max(...counts)] as const;

  const slots = Math.max(...kept.map((c) => c.passes.length));
  const pairs: Pair[] = [];
  for (let j = 1; j < slots; j++) {
    for (let i = 0; i < j; i++) {
      const pair = pairOf(kept, i, j);
      if (pair) pairs.push(pair);
    }
  }
  const tested = pairs.filter((p) => p.tested);
  const pick = (list: ReadonlyArray<Pair>, better: (x: Pair, y: Pair) => boolean): Pair | null =>
    list.reduce<Pair | null>((best, p) => (best === null || better(p, best) ? p : best), null);
  const best =
    pick(tested, (x, y) => x.p < y.p) ??
    pick(pairs, (x, y) => Math.abs(x.b - x.a) > Math.abs(y.b - y.a));

  const level = SIGNIFICANCE / Math.max(1, tested.length);
  return {
    runs,
    agree: !tested.some((p) => p.p < level),
    widest: best && { a: best.a, b: best.b, suites: best.suites },
  };
};
