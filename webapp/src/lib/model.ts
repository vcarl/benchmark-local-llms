// Scope → per-row score, ranking and grouping. Every number is summed from the
// row's cells (src/legacy/rows.ts); the report already chose the evidence.
import type { Cell, CellCost, Row } from "./rows";
import { ci95, type Cluster, pairedDiff, passRateSE, type PairedDiff } from "./stats";

export type ItemScope = "all" | "core" | "stretch";
export type SortKey = "score" | "efficiency" | "speed" | "memory" | "recent";
export type GroupBy = "model" | "none";

/** What a score means: the set's challenges (empty = all) and which items count. */
export interface Scope {
  items: ItemScope;
  challenges: string[];
}

export interface ScopedRow {
  row: Row;
  passed: number;
  items: number;
  /**
   * Ranking score: the weighted mean of the in-scope headline cells' pass rates,
   * Σ w·passed/items / Σ w, a missing item counting as a fail. A cell without
   * a weight (alpha) counts each item once: passed / items pooled.
   */
  score: number;
  /** The same weighted mean over the scored cells only; null when no weighted in-scope cell was scored. */
  running: number | null;
  /** [scored, total] challenges with items in scope. */
  challenges: [number, number];
  complete: boolean;
  /**
   * Incomplete with more than half its challenges scored: ranked against the
   * others on its own scored challenges only (see sortRows), marked † in the list.
   */
  normalized: boolean;
  /** At most half its challenges scored: listed after the rest, behind an expando, and off the scatter until opened. */
  sparse: boolean;
  /** Per in-scope challenge: [Σ a·n, Σ a·y, scored]; sortRows rescores other rows over a normalized row's challenges. */
  parts: Map<string, [number, number, boolean]>;
  se: number | null;
  /** 95% CI half-width of `score`: t with (families − 1) df times `se`. */
  ci: number | null;
  /**
   * Family clusters of every in-scope cell, a missing cell's items counting 0
   * passed (the `se` of `score`). Each item enters at its cell's factor
   * w/items (1 without a weight), so Σy / Σn is `score`.
   */
  clusters: Map<string, Cluster>;
  /**
   * Family clusters of the scored cells only, keyed by family and the scored
   * challenges in it: within one dataset a scored cell ran exactly the set's
   * items, so equal keys mean equal items. Paired tests use these.
   */
  paired: Map<string, Cluster>;
  /** Cost of the scored cells in scope; null when none. */
  cost: CellCost | null;
  /** Generation tokens per item over the scored cells (all their items: cost is not split by scope). */
  tokensPerItem: number | null;
  /** Wall seconds per item over the scored cells (same items as tokensPerItem); null without cost. */
  wallPerItem: number | null;
  /** Null from scopeRow; withEfficiency fills it over the pool. */
  efficiency: number | null;
  executedTo: string | null;
}

// Efficiency (docs/SCORING.md § Efficiency): E = S^1.70 · g_wall^0.50 · g_tps^0.60 · g_tokens^0.70 · g_mem^0.10.
// Each g is ε + (1−ε)·u, u the log-min–max position of the input over the pool
// (flipped for wall, tokens and memory, where lower is better). The pool is the
// rows handed to withEfficiency: every in-scope row of the dataset, before the
// row filters, so filtering changes nobody's efficiency.
const EFF_FLOOR = 0.05;
const EFF_SCORE_EXPONENT = 1.7;
type EffInput = (r: ScopedRow) => number | null;
const EFF_INPUTS: { value: EffInput; exponent: number; higherIsBetter: boolean }[] = [
  { value: (r) => r.wallPerItem, exponent: 0.5, higherIsBetter: false },
  { value: (r) => r.cost?.genTps ?? null, exponent: 0.6, higherIsBetter: true },
  { value: (r) => r.tokensPerItem, exponent: 0.7, higherIsBetter: false },
  { value: (r) => r.cost?.peakMemoryGb ?? null, exponent: 0.1, higherIsBetter: false },
];

/** Fills `efficiency` over the pool; a row missing any cost input (or with a non-positive one) gets null and stays out of the pool. */
export const withEfficiency = (rows: ScopedRow[]): ScopedRow[] => {
  const usable = (r: ScopedRow) => EFF_INPUTS.every(({ value }) => (value(r) ?? 0) > 0);
  const pool = rows.filter(usable);
  const range = EFF_INPUTS.map(({ value }) => {
    const ln = pool.map((r) => Math.log(value(r) as number));
    return [Math.min(...ln), Math.max(...ln)] as const;
  });
  return rows.map((r) => {
    if (!usable(r)) return { ...r, efficiency: null };
    let e = r.score ** EFF_SCORE_EXPONENT;
    EFF_INPUTS.forEach(({ value, exponent, higherIsBetter }, i) => {
      const [lo, hi] = range[i] as readonly [number, number];
      // An input that doesn't vary across the pool can't discriminate: neutral (g = 1) either direction.
      if (hi === lo) return;
      const u = (Math.log(value(r) as number) - lo) / (hi - lo);
      e *= (EFF_FLOOR + (1 - EFF_FLOOR) * (higherIsBetter ? u : 1 - u)) ** exponent;
    });
    return { ...r, efficiency: e };
  });
};

/**
 * A cell's raw score sum in the item scope; undefined without `scoreSum`, or when
 * the scope covers only part of the cell (scopes carry no score sums).
 */
export const cellScoreSum = (c: Cell, scope: Scope): number | undefined =>
  scope.items === "all" || c.scopes[scope.items]?.[0] === c.items ? c.scoreSum : undefined;

/**
 * Mean raw item score over `cells`, weighted like the pass rate (an item counts
 * weight / in-scope items of its cell, 1 without a weight); null when a cell has no score sum in scope.
 */
export const meanScore = (cells: Cell[], scope: Scope): number | null => {
  let w = 0;
  let s = 0;
  for (const c of cells) {
    const n = scope.items === "all" ? c.items : (c.scopes[scope.items]?.[0] ?? 0);
    if (n === 0) continue;
    const sum = cellScoreSum(c, scope);
    if (sum === undefined) return null;
    const a = c.weight === undefined ? 1 : c.weight / n;
    w += a * n;
    s += a * sum;
  }
  return w === 0 ? null : s / w;
};

export const scopeRow = (row: Row, scope: Scope): ScopedRow => {
  const ids = scope.challenges.length === 0 ? Object.keys(row.cells) : scope.challenges;
  let passed = 0;
  let items = 0;
  // Weighted sums: each item counts a = weight / in-scope items of its cell (1 without a weight).
  let wPassed = 0;
  let wItems = 0;
  let wScoredPassed = 0;
  let wScoredItems = 0;
  let scored = 0;
  let total = 0;
  const clusters = new Map<string, Cluster>();
  const scoredFams = new Map<string, Cluster & { ch: string[] }>();
  const costs: CellCost[] = [];
  let costItems = 0;
  let executedTo: string | null = null;
  const parts = new Map<string, [number, number, boolean]>();
  for (const id of ids) {
    const c = row.cells[id];
    // Side cells (harness, observed) never move a headline figure.
    if (c === undefined || c.side === true) continue;
    const [n, y] = scope.items === "all" ? [c.items, c.passed] : (c.scopes[scope.items] ?? [0, 0]);
    if (n === 0) continue;
    total++;
    items += n;
    passed += y;
    const a = c.weight === undefined ? 1 : c.weight / n;
    wItems += a * n;
    wPassed += a * y;
    parts.set(id, [a * n, a * y, c.status === "scored"]);
    const fams = scope.items === "all" ? c.families : (c.scopeFamilies[scope.items] ?? {});
    if (a > 0)
      for (const [f, [fn, fy]] of Object.entries(fams)) {
        const k = clusters.get(f);
        clusters.set(f, { n: (k?.n ?? 0) + a * fn, y: (k?.y ?? 0) + a * fy });
      }
    if (c.status !== "scored") continue;
    if (a > 0)
      for (const [f, [fn, fy]] of Object.entries(fams)) {
        const k = scoredFams.get(f);
        scoredFams.set(f, { n: (k?.n ?? 0) + a * fn, y: (k?.y ?? 0) + a * fy, ch: [...(k?.ch ?? []), id] });
      }
    scored++;
    wScoredItems += a * n;
    wScoredPassed += a * y;
    if (c.cost !== null) {
      costs.push(c.cost);
      costItems += c.items;
    }
    if (c.executedTo !== null && (executedTo === null || c.executedTo > executedTo)) executedTo = c.executedTo;
  }
  const score = wItems === 0 ? 0 : wPassed / wItems;
  const tokens = costs.reduce((s, c) => s + c.tokens, 0);
  const tokensPerItem = costItems === 0 ? null : tokens / costItems;
  const se = passRateSE(clusters);
  // Total tokens over total decode time; a cell with no measured speed (0) drops out.
  const timed = costs.filter((c) => c.genTps > 0);
  const decodeSec = timed.reduce((s, c) => s + c.tokens / c.genTps, 0);
  return {
    row,
    passed,
    items,
    score,
    running: wScoredItems === 0 ? null : wScoredPassed / wScoredItems,
    challenges: [scored, total],
    complete: scored === total,
    normalized: scored < total && scored * 2 > total,
    sparse: scored * 2 <= total,
    parts,
    se,
    ci: se === null ? null : ci95(se, clusters.size),
    clusters,
    paired: new Map([...scoredFams].map(([f, { n, y, ch }]) => [`${f}\u0000${ch.sort().join(",")}`, { n, y }])),
    cost:
      costs.length === 0
        ? null
        : {
            tokens,
            wallSec: costs.reduce((s, c) => s + c.wallSec, 0),
            peakMemoryGb: Math.max(...costs.map((c) => c.peakMemoryGb)),
            genTps: decodeSec === 0 ? 0 : timed.reduce((s, c) => s + c.tokens, 0) / decodeSec,
          },
    tokensPerItem,
    wallPerItem: costItems === 0 ? null : costs.reduce((s, c) => s + c.wallSec, 0) / costItems,
    efficiency: null,
    executedTo,
  };
};

// Each key's natural direction; a row missing the value sorts last.
const sortValue = (r: ScopedRow, key: SortKey): number | null => {
  switch (key) {
    case "score":
      return -r.score;
    case "efficiency":
      return r.efficiency === null ? null : -r.efficiency;
    case "speed":
      return r.cost === null ? null : -r.cost.genTps;
    case "memory":
      return r.cost?.peakMemoryGb ?? null;
    case "recent":
      return r.executedTo === null ? null : -Date.parse(r.executedTo);
  }
};

// `r`'s weighted pass rate over the challenges `on` scored (a challenge `r` missed counts 0); null when they share none.
const scoreOn = (r: ScopedRow, on: ScopedRow): number | null => {
  let w = 0;
  let wy = 0;
  for (const [id, [wn, , scored]] of on.parts) {
    if (!scored || wn === 0) continue;
    const p = r.parts.get(id);
    if (p === undefined) continue;
    w += p[0];
    wy += p[2] ? p[1] : 0;
  }
  return w === 0 ? null : wy / w;
};

/**
 * Score order. Rows not `normalized` rank by `score` (missing challenges count
 * 0). Each normalized row goes directly below the lowest of those rows that
 * beats its partial pass rate on its own scored challenges; normalized rows
 * landing in the same gap order by partial pass rate.
 */
const rankByScore = (rows: ScopedRow[]): ScopedRow[] => {
  const base = sortBy(rows.filter((r) => !r.normalized), "score");
  const slot = new Map<ScopedRow, number>();
  for (const p of rows.filter((r) => r.normalized)) {
    let at = 0;
    base.forEach((q, i) => {
      if ((scoreOn(q, p) ?? -1) > (p.running ?? 0)) at = i + 1;
    });
    slot.set(p, at);
  }
  const inserted = [...slot.keys()].sort(
    (a, b) => (slot.get(a) as number) - (slot.get(b) as number) || (b.running ?? 0) - (a.running ?? 0) || a.row.rowId.localeCompare(b.row.rowId),
  );
  const out: ScopedRow[] = [];
  let j = 0;
  for (let i = 0; i <= base.length; i++) {
    while (j < inserted.length && slot.get(inserted[j] as ScopedRow) === i) out.push(inserted[j++] as ScopedRow);
    if (i < base.length) out.push(base[i] as ScopedRow);
  }
  return out;
};

export const sortRows = (rows: ScopedRow[], key: SortKey): ScopedRow[] => (key === "score" ? rankByScore(rows) : sortBy(rows, key));

const sortBy = (rows: ScopedRow[], key: SortKey): ScopedRow[] =>
  [...rows].sort((a, b) => {
    const va = sortValue(a, key);
    const vb = sortValue(b, key);
    if (va !== vb) {
      if (va === null) return 1;
      if (vb === null) return -1;
      return va - vb;
    }
    return b.score - a.score || a.row.rowId.localeCompare(b.row.rowId);
  });

/**
 * Score-sort tiers. A tier runs from its first entry (the head) until an entry
 * is significantly below the head: the paired 95% CI on head − entry excludes
 * 0. That entry heads the next tier. Within a tier no entry is resolved from
 * its head; across a boundary the data says the head above is better.
 */
export interface Tier {
  /** 1-based tier number. */
  n: number;
  start: boolean;
  /** 1-based list position of the tier's head. */
  head: number;
  /** Paired difference (entry above − this entry); null for the first entry or below 5 shared families. */
  vsAbove: PairedDiff | null;
  /** Paired difference (entry at `ref` − this entry): the head this entry was tested against. */
  vsHead: PairedDiff | null;
  /** 1-based position of that head: this tier's, or the previous tier's when this entry starts a tier. */
  ref: number;
}

export interface Group {
  key: string;
  name: string;
  rows: ScopedRow[];
  /** Score sort only. */
  tier?: Tier;
}

/**
 * Groups in the order of their first (best) row; a group is named by its shortest
 * model name.
 * An unranked dataset (`ranked` false) gets no tiers.
 */
export const groupRows = (sorted: ScopedRow[], by: GroupBy, sort: SortKey, ranked = true): Group[] => {
  const groups = new Map<string, Group>();
  for (const r of sorted) {
    const key = by === "model" ? r.row.modelKey : r.row.rowId;
    const g = groups.get(key);
    if (g === undefined) groups.set(key, { key, name: r.row.modelName, rows: [r] });
    else {
      g.rows.push(r);
      if (r.row.modelName.length < g.name.length) g.name = r.row.modelName;
    }
  }
  const out = [...groups.values()];
  if (sort !== "score" || !ranked) return out;
  const tiered = out;
  const lead = (i: number) => (tiered[i] as Group).rows[0] as ScopedRow;
  let head = 0;
  let n = 1;
  tiered.forEach((g, i) => {
    const ref = head + 1;
    const vsHead = i === head ? null : pairedDiff(lead(head).paired, lead(i).paired);
    const start = i === 0 || (vsHead !== null && vsHead.lo > 0);
    if (start && i > 0) {
      n++;
      head = i;
    }
    g.tier = {
      n,
      start,
      head: head + 1,
      vsAbove: i === 0 ? null : pairedDiff(lead(i - 1).paired, lead(i).paired),
      vsHead,
      ref,
    };
  });
  return out;
};
