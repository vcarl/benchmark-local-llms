// Scope → per-row score, ranking and grouping. Every number is summed from the
// row's cells (src/legacy/rows.ts); the report already chose the evidence.
import type { Cell, CellCost, Row } from "./rows";
import { ci95, type Cluster, passRateSE, type RatedCell, weightedClusters } from "../../../src/stats/clusters";
import { type RankRange, rankRanges } from "../../../src/stats/rank-ranges";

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
  /** Every one of them scored; false when no challenge has items in scope. */
  complete: boolean;
  /** Null for an incomplete row: the zeros for missing suites are not observations. */
  se: number | null;
  /** 95% CI half-width of `score`: t with (families − 1) df times `se`. */
  ci: number | null;
  /**
   * Family clusters of every in-scope cell, a missing cell's items counting 0
   * passed. Each item enters at its cell's factor w/items (1 without a weight),
   * so Σy / Σn is `score`. A complete row's `se` comes from these.
   */
  clusters: Map<string, Cluster>;
  /**
   * Family clusters of the scored cells only, keyed by family and the scored
   * challenges in it: within one dataset a scored cell ran exactly the set's
   * items, so equal keys mean equal items. Paired tests use these.
   */
  paired: Map<string, Cluster>;
  /**
   * Cost of the scored cells in scope that have one; null when none. Its
   * `wallSec` is null unless every scored cell has a wall time.
   */
  cost: CellCost | null;
  /** Scored cells in scope with a wall time: those the row's machine ran. */
  timedSuites: number;
  /** Generation tokens per item over the cells with a cost (all their items: cost is not split by scope). */
  tokensPerItem: number | null;
  /** Wall seconds per item (same items as tokensPerItem); null when `cost.wallSec` is. */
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

/** `[items, passed]` of a cell, or of one of its runs, in the item scope. */
export const scopedCounts = (c: Pick<Cell, "items" | "passed" | "scopes">, scope: Scope): [number, number] =>
  scope.items === "all" ? [c.items, c.passed] : (c.scopes[scope.items] ?? [0, 0]);

export const scopeRow = (row: Row, scope: Scope): ScopedRow => {
  const ids = scope.challenges.length === 0 ? Object.keys(row.cells) : scope.challenges;
  let passed = 0;
  let items = 0;
  // Each item counts a = weight / in-scope items of its cell (1 without a weight).
  const rated: RatedCell[] = [];
  let wScoredPassed = 0;
  let wScoredItems = 0;
  let scored = 0;
  let total = 0;
  const scoredFams = new Map<string, Cluster & { ch: string[] }>();
  const costs: CellCost[] = [];
  let costItems = 0;
  let executedTo: string | null = null;
  for (const id of ids) {
    const c = row.cells[id];
    // Side cells (harness, observed) never move a headline figure.
    if (c === undefined || c.side === true) continue;
    const [n, y] = scopedCounts(c, scope);
    if (n === 0) continue;
    total++;
    items += n;
    passed += y;
    const a = c.weight === undefined ? 1 : c.weight / n;
    const fams = scope.items === "all" ? c.families : (c.scopeFamilies[scope.items] ?? {});
    rated.push({ weight: c.weight, items: n, passed: y, families: fams });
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
  const { num, den, clusters } = weightedClusters(rated);
  const score = den === 0 ? 0 : num / den;
  const tokens = costs.reduce((s, c) => s + c.tokens, 0);
  const tokensPerItem = costItems === 0 ? null : tokens / costItems;
  const walls = costs.flatMap((c) => c.wallSec ?? []);
  const wallSec = walls.length < scored ? null : walls.reduce((s, w) => s + w, 0);
  const complete = total > 0 && scored === total;
  const se = complete ? passRateSE(clusters) : null;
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
    complete,
    se,
    ci: se === null ? null : ci95(se, clusters.size),
    clusters,
    paired: new Map([...scoredFams].map(([f, { n, y, ch }]) => [`${f}\u0000${ch.sort().join(",")}`, { n, y }])),
    cost:
      costs.length === 0
        ? null
        : {
            tokens,
            wallSec,
            peakMemoryGb: Math.max(...costs.map((c) => c.peakMemoryGb)),
            genTps: decodeSec === 0 ? 0 : timed.reduce((s, c) => s + c.tokens, 0) / decodeSec,
          },
    timedSuites: walls.length,
    tokensPerItem,
    wallPerItem: costItems === 0 || wallSec === null ? null : wallSec / costItems,
    efficiency: null,
    executedTo,
  };
};

// Each key's natural direction; a row missing the value (speed and memory: 0) sorts last.
const sortValue = (r: ScopedRow, key: SortKey): number | null => {
  switch (key) {
    case "score":
      return -r.score;
    case "efficiency":
      return r.efficiency === null ? null : -r.efficiency;
    case "speed":
      return -(r.cost?.genTps ?? 0) || null;
    case "memory":
      return r.cost?.peakMemoryGb || null;
    case "recent":
      return r.executedTo === null ? null : -Date.parse(r.executedTo);
  }
};

/** The rate a reader sees: `score` for a complete row, `running` otherwise. */
export const shownRate = (r: ScopedRow): number | null => (r.complete ? r.score : r.running);

/** `shownRate` of a row in `scope`; null also when the scope has no items there (`scopeRow` scores that 0). */
export const scopeRate = (row: Row, scope: Scope): number | null => {
  const s = scopeRow(row, scope);
  return s.items === 0 ? null : shownRate(s);
};

/** Score order: complete rows by score, then incomplete rows by the rate on what they ran. */
const byScore = (a: ScopedRow, b: ScopedRow): number =>
  Number(b.complete) - Number(a.complete) ||
  (shownRate(b) ?? -1) - (shownRate(a) ?? -1) ||
  a.row.rowId.localeCompare(b.row.rowId);

export const sortRows = (rows: ScopedRow[], key: SortKey): ScopedRow[] => (key === "score" ? [...rows].sort(byScore) : sortBy(rows, key));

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

export interface Group {
  key: string;
  name: string;
  rows: ScopedRow[];
}

/** Groups in the order of their first row; a group is named by its shortest model name. */
export const groupRows = (sorted: ScopedRow[], by: GroupBy): Group[] => {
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
  return [...groups.values()];
};

/** Groups with a complete row, then the rest. */
export const splitGroups = (groups: Group[]): { ranked: Group[]; unranked: Group[] } => ({
  ranked: groups.filter((g) => g.rows.some((r) => r.complete)),
  unranked: groups.filter((g) => !g.rows.some((r) => r.complete)),
});

export interface Standing {
  /** One entry per model's representative rowId: its range among models. */
  readonly models: Map<string, RankRange>;
  /** Every complete row: its range among its model's complete configs. */
  readonly configs: Map<string, RankRange>;
  /** modelKey → its representative's configId. */
  readonly leaders: Map<string, string>;
}

const entry = (r: ScopedRow) => ({ id: r.row.rowId, score: r.score, clusters: r.paired });

/**
 * Ranges of possible ranks over `rows` (scope applied, row filters not). Only
 * complete rows are ranked. The model field holds each model's best complete
 * row (tie: lower rowId); each model's complete configs form a second field.
 * An unranked dataset has none.
 */
export const standing = (rows: readonly ScopedRow[], ranked: boolean): Standing => {
  const models = new Map<string, RankRange>();
  const configs = new Map<string, RankRange>();
  const leaders = new Map<string, string>();
  if (!ranked) return { models, configs, leaders };
  const byModel = new Map<string, ScopedRow[]>();
  for (const r of rows) if (r.complete) byModel.set(r.row.modelKey, [...(byModel.get(r.row.modelKey) ?? []), r]);
  const reps: ScopedRow[] = [];
  for (const [key, own] of byModel) {
    const rep = [...own].sort(byScore)[0] as ScopedRow;
    reps.push(rep);
    leaders.set(key, rep.row.configId);
    for (const [id, range] of rankRanges(own.map(entry))) configs.set(id, range);
  }
  for (const [id, range] of rankRanges(reps.map(entry))) models.set(id, range);
  return { models, configs, leaders };
};
