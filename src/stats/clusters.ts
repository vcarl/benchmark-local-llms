import { tCrit } from "./student-t.js";

// ─── Uncertainty on the headline pass rate ───────────────────────────────────
//
// Items that share a scenario (one story, one set of numbers, one game) have
// correlated outcomes, so the sampling unit is the item *family*, not the item
// or the challenge (Miller 2024, "Adding Error Bars to Evals": cluster only on a
// shared context). Families come from the challenge YAML; an item with none is
// its own family, and a family may span challenges (a chain and the battery it
// decomposes); the report carries them per cell (src/legacy/rows.ts). Both
// estimators below are the cluster-robust (CR1) sandwich variance of a ratio
// estimator Σy / Σn with one cluster per family. The headline weights each
// challenge's pass rate, so model.ts enters an item of cell c at a_c =
// w_c / items_c: then Σn = Σw is fixed, Σy / Σn is the weighted score, and the
// same CR1 formula is its linearized variance. Too few
// clusters makes that variance unreliable, so the functions return null.
// Intervals use the Student-t critical value with C − 1 degrees of freedom
// (C = cluster count): with few clusters z = 1.96 is far too narrow.

/** One family's contribution: `n` weighted items, `y` weighted passes (or a paired difference). */
export interface Cluster {
  readonly n: number;
  readonly y: number;
}

export const MIN_CLUSTERS = 5;

/** 95% CI half-width of an estimate with standard error `se` over `clusters` clusters. */
export const ci95 = (se: number, clusters: number): number => tCrit(clusters - 1) * se;

// CR1 standard error of Σy/Σn: sqrt(C/(C-1) · Σ (y_c − r·n_c)²) / Σn.
const ratioSE = (clusters: readonly Cluster[]): number | null => {
  const c = clusters.length;
  const n = clusters.reduce((s, k) => s + k.n, 0);
  if (c < MIN_CLUSTERS || n === 0) return null;
  const r = clusters.reduce((s, k) => s + k.y, 0) / n;
  const ss = clusters.reduce((s, k) => s + (k.y - r * k.n) ** 2, 0);
  return Math.sqrt((c / (c - 1)) * ss) / n;
};

/** Clustered standard error of a config's pass rate; null below MIN_CLUSTERS. */
export const passRateSE = (clusters: Map<string, Cluster>): number | null =>
  ratioSE([...clusters.values()]);

export interface PairedDiff {
  readonly diff: number; // a − b, as a pass-rate fraction
  readonly se: number;
  readonly clusters: number; // shared families it rests on
}

/**
 * Paired difference a − b over the keys both cluster maps share with the same
 * item count. Keys must name identical item sets on both sides (model.ts keys
 * paired clusters by family and the scored challenges in it). Pairing cancels
 * the per-family difficulty both configs face, so the SE is far tighter than
 * combining two independent SEs. Null below MIN_CLUSTERS shared families.
 */
export const pairedDiff = (a: Map<string, Cluster>, b: Map<string, Cluster>): PairedDiff | null => {
  const d: Cluster[] = [];
  for (const [id, ca] of a) {
    const cb = b.get(id);
    // n is a float sum of item factors; equal item sets give equal n up to rounding.
    if (cb !== undefined && Math.abs(cb.n - ca.n) < 1e-9) d.push({ n: ca.n, y: ca.y - cb.y });
  }
  const se = ratioSE(d);
  if (se === null) return null;
  const diff = d.reduce((s, k) => s + k.y, 0) / d.reduce((s, k) => s + k.n, 0);
  return { diff, se, clusters: d.length };
};

/** The fields of a report cell the weighted rate reads. */
export interface RatedCell {
  readonly weight?: number | undefined;
  readonly items: number;
  readonly passed: number;
  readonly families: Readonly<Record<string, readonly [number, number]>>;
}

/**
 * Weighted sums and family clusters over `cells` (docs/SCORING.md § The pass-rate
 * formula). Each item of cell c counts with factor a_c = weight / items (1
 * without a weight), so num / den is the weighted pass rate and the clusters
 * are scaled the same way. Zero-item cells and zero-weight families drop out.
 */
export const weightedClusters = (
  cells: Iterable<RatedCell>,
): { num: number; den: number; clusters: Map<string, Cluster> } => {
  let num = 0;
  let den = 0;
  const clusters = new Map<string, Cluster>();
  for (const c of cells) {
    if (c.items === 0) continue;
    const a = c.weight === undefined ? 1 : c.weight / c.items;
    num += a * c.passed;
    den += a * c.items;
    if (a > 0)
      for (const [f, [n, y]] of Object.entries(c.families)) {
        const k = clusters.get(f);
        clusters.set(f, { n: (k?.n ?? 0) + a * n, y: (k?.y ?? 0) + a * y });
      }
  }
  return { num, den, clusters };
};
