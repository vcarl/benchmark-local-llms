/**
 * Headroom screen over a v4 dataset snapshot: an item has `no-headroom` when
 * every top-5 row solved all its samples, `unscreened` when a top row has
 * fewer than 3. Pure; the CLI reads the snapshot and detail files.
 */
import type { Cell, Row } from "../legacy/rows.js";

export type HeadroomRow = Pick<Row, "rowId" | "modelKey" | "configHash" | "passRate"> & {
  readonly cells: Readonly<Record<string, Pick<Cell, "status" | "scopes" | "sourceAttempts">>>;
};
/** `rowId → "challenge/item" → [passed samples k, samples n]`. */
export type ItemSamples = ReadonlyMap<string, ReadonlyMap<string, readonly [number, number]>>;
export interface HeadroomOptions {
  readonly top: number;
  readonly samples: number;
}
export type HeadroomFlag = "no-headroom" | "unscreened" | "headroom";
export interface ItemHeadroom {
  readonly item: string;
  readonly flag: HeadroomFlag;
  readonly perTop: ReadonlyArray<{ row: string; k: number; n: number }>;
  /** Per top row (same order as `perTop`): unbiased P(3 random samples all pass), null when n < 3. */
  readonly passCubed: ReadonlyArray<number | null>;
}

const isHeadline = (c: Pick<Cell, "scopes">) => "core" in c.scopes || "stretch" in c.scopes;

/** Highest headline pass rate among fully scored rows, best variant per `modelKey` (tie: lower config digest). */
export const topRows = <R extends HeadroomRow>(rows: ReadonlyArray<R>, top: number): R[] => {
  const rated = rows.filter((r) => {
    const cs = Object.values(r.cells).filter(isHeadline);
    return cs.length > 0 && cs.every((c) => c.status === "scored");
  });
  rated.sort((a, b) => b.passRate - a.passRate || (a.configHash < b.configHash ? -1 : 1));
  const seen = new Set<string>();
  return rated.filter((r) => !seen.has(r.modelKey) && seen.add(r.modelKey)).slice(0, top);
};

/**
 * `"challenge/item" → [passed, n]` of one cell, added up over the detail items
 * of its bundles; an item without `samples` ran once.
 */
export const sampleCounts = (
  challenge: string,
  bundles: ReadonlyArray<
    ReadonlyArray<{
      readonly item_id: string;
      readonly score: number;
      readonly samples?: readonly [number, number];
    }>
  >,
): Map<string, readonly [number, number]> => {
  const out = new Map<string, readonly [number, number]>();
  for (const i of bundles.flat()) {
    const key = `${challenge}/${i.item_id}`;
    const [k, n] = out.get(key) ?? [0, 0];
    const [passed, count] = i.samples ?? [i.score === 1 ? 1 : 0, 1];
    out.set(key, [k + passed, n + count]);
  }
  return out;
};

const choose3 = (n: number) => (n * (n - 1) * (n - 2)) / 6;
const comb3 = (k: number) => (k < 3 ? 0 : choose3(k));

export const headroom = (
  rows: ReadonlyArray<HeadroomRow>,
  cells: ItemSamples,
  { top, samples }: HeadroomOptions,
): ItemHeadroom[] => {
  const tops = topRows(rows, top);
  const headlineChallenge = (id: string) =>
    tops.some((r) => r.cells[id] !== undefined && isHeadline(r.cells[id]));
  const items = new Set<string>();
  for (const r of tops)
    for (const k of cells.get(r.rowId)?.keys() ?? [])
      if (headlineChallenge(k.slice(0, k.indexOf("/")))) items.add(k);
  return [...items].sort().map((item) => {
    const perTop = tops.map((r) => {
      const [k, n] = cells.get(r.rowId)?.get(item) ?? [0, 0];
      return { row: r.rowId, k, n };
    });
    const flag: HeadroomFlag = perTop.some((p) => p.n < samples)
      ? "unscreened"
      : perTop.every((p) => p.k === p.n)
        ? "no-headroom"
        : "headroom";
    // ponytail: pass^3 hard-wired to 3 samples; `samples` only sets the screening minimum.
    const passCubed = perTop.map((p) => (p.n < 3 ? null : comb3(p.k) / choose3(p.n)));
    return { item, flag, perTop, passCubed };
  });
};
