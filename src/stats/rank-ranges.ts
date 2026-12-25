import { type Cluster, pairedDiff } from "./clusters.js";

// ─── Range of possible ranks ─────────────────────────────────────────────────
//
// Every pair of configs gets a paired comparison over shared families
// (pairedDiff). Two-sided p-values come from Student's t with (shared − 1)
// degrees of freedom, and Holm's step-down correction at 5% decides which pairs
// are clearly different. A config's best possible rank is 1 + the configs
// clearly above it; its worst is the field size minus the configs clearly
// below it. Pairs with fewer than 5 shared families are never clearly different.

// A type alias, not an interface: lint-strict's try-block pattern matches this name before a brace.
export type RankEntry = {
  readonly id: string;
  readonly score: number;
  readonly clusters: Map<string, Cluster>;
};

export interface RankRange {
  readonly lo: number; // clear losses + 1
  readonly hi: number; // field − clear wins
  readonly wins: number;
  readonly losses: number;
  readonly position: number; // 1 + entries with a strictly higher score
  readonly field: number;
}

const EPS = 1e-12;
const ALPHA = 0.05;

const lgamma = (x: number): number => {
  const c = [
    76.18009172947146, -86.50532032941678, 24.01409824083091, -1.231739572450155,
    0.1208650973866179e-2, -0.5395239384953e-5,
  ];
  let y = x;
  let s = 1.000000000190015;
  for (const k of c) s += k / ++y;
  const t = x + 5.5;
  return (x + 0.5) * Math.log(t) - t + Math.log((2.5066282746310007 * s) / x);
};

// Continued fraction for the incomplete beta function (modified Lentz).
const betacf = (a: number, b: number, x: number): number => {
  const tiny = 1e-300;
  let c = 1;
  let d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < tiny) d = tiny;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 500; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 3e-16) break;
  }
  return h;
};

// Regularized incomplete beta I_x(a, b).
const ibeta = (a: number, b: number, x: number): number => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x),
  );
  return x < (a + 1) / (a + b + 2)
    ? (bt * betacf(a, b, x)) / a
    : 1 - (bt * betacf(b, a, 1 - x)) / b;
};

/** Two-sided p-value of Student's t with `df` degrees of freedom. */
export const tTwoSidedP = (t: number, df: number): number =>
  t === 0 ? 1 : ibeta(df / 2, 0.5, df / (df + t * t));

export const rankRanges = (entries: readonly RankEntry[]): Map<string, RankRange> => {
  // Testable pairs: p-value, and the index of the winner (diff > 0 means i wins).
  const pairs: { p: number; win: number; lose: number }[] = [];
  entries.forEach((a, i) => {
    for (let j = i + 1; j < entries.length; j++) {
      const b = entries[j];
      if (b === undefined) continue;
      const d = pairedDiff(a.clusters, b.clusters);
      if (d === null) continue;
      const p =
        Math.abs(d.diff) < EPS ? 1 : d.se < EPS ? 0 : tTwoSidedP(d.diff / d.se, d.clusters - 1);
      pairs.push(d.diff > 0 ? { p, win: i, lose: j } : { p, win: j, lose: i });
    }
  });
  pairs.sort((x, y) => x.p - y.p);
  const wins = entries.map(() => 0);
  const losses = entries.map(() => 0);
  // Holm: step down, stop at the first p that misses its threshold.
  for (const [k, pr] of pairs.entries()) {
    if (pr.p > ALPHA / (pairs.length - k)) break;
    wins[pr.win] = (wins[pr.win] ?? 0) + 1;
    losses[pr.lose] = (losses[pr.lose] ?? 0) + 1;
  }
  const out = new Map<string, RankRange>();
  entries.forEach((e, i) => {
    const w = wins[i] ?? 0;
    const l = losses[i] ?? 0;
    out.set(e.id, {
      lo: l + 1,
      hi: entries.length - w,
      wins: w,
      losses: l,
      position: 1 + entries.filter((o) => o.score > e.score + EPS).length,
      field: entries.length,
    });
  });
  return out;
};
