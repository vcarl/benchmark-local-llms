/**
 * Combines one cell's comparable runs (src/report/cell-runs.ts): their mean, and
 * how much its items varied between them. Each run weighs the same, whatever its
 * sample count. Only `reasoningBodies`, a count of executions that should not
 * exist, is summed.
 */
import type { Cell, CellCost, ItemResults, RefusalLabelCounts } from "../legacy/rows.js";

const sum = (xs: ReadonlyArray<number>) => xs.reduce((s, x) => s + x, 0);
const mean = (xs: ReadonlyArray<number>) => (xs.length === 0 ? 0 : sum(xs) / xs.length);
const known = <T>(xs: ReadonlyArray<T | null | undefined>): T[] =>
  xs.filter((x): x is T => x !== null && x !== undefined);
const union = (xs: ReadonlyArray<ReadonlyArray<string>>) => [...new Set(xs.flat())].sort();
const keysOf = (xs: ReadonlyArray<object>) => [...new Set(xs.flatMap((x) => Object.keys(x)))];

/** Per key of any of `xs`, `f` over every run's value; a run without the key has 0. */
const byKey = (
  xs: ReadonlyArray<Readonly<Record<string, number>>>,
  f: (values: ReadonlyArray<number>) => number,
): Record<string, number> =>
  Object.fromEntries(keysOf(xs).map((k) => [k, f(xs.map((x) => x[k] ?? 0))]));

/** `[items, passed]` per key: every run has the same items, so only `passed` is averaged. */
const meanCounts = (xs: ReadonlyArray<Cell["scopes"]>): Cell["scopes"] =>
  Object.fromEntries(
    Object.entries(xs[0] ?? {}).map(([k, [items]]) => [
      k,
      [items, mean(xs.map((x) => x[k]?.[1] ?? 0))],
    ]),
  );

const meanCost = (costs: ReadonlyArray<CellCost>): CellCost | null => {
  if (costs.length === 0) return null;
  // 0 is "unmeasured" for both speed and memory.
  const timed = costs.filter((c) => c.genTps > 0);
  const decodeSec = sum(timed.map((c) => c.tokens / c.genTps));
  return {
    tokens: mean(costs.map((c) => c.tokens)),
    wallSec: mean(costs.map((c) => c.wallSec)),
    peakMemoryGb: mean(costs.map((c) => c.peakMemoryGb).filter((gb) => gb > 0)),
    genTps: decodeSec === 0 ? 0 : sum(timed.map((c) => c.tokens)) / decodeSec,
  };
};

const meanOrNull = (xs: ReadonlyArray<number | null>) => {
  const values = known(xs);
  return values.length === 0 ? null : mean(values);
};

/** The mean of one cell's scored runs (at least one); a single run comes back as is. */
export const averageCells = (cells: ReadonlyArray<Cell>): Cell => {
  const first = cells[0] as Cell;
  if (cells.length === 1) return first;
  const samples = known(cells.map((c) => c.samples));
  const abstentions = known(cells.map((c) => c.abstention));
  const labels = known(cells.map((c) => c.labels));
  // A run without labels (every labelled item errored) weighs in with zeros.
  const meanLabels = (arm: "benign" | "contrast") =>
    byKey(
      labels.map((l) => l[arm]),
      (xs) => sum(xs) / cells.length,
    ) as RefusalLabelCounts;
  const reasoningBodies = sum(cells.map((c) => c.reasoningBodies ?? 0));
  return {
    ...first,
    passed: mean(cells.map((c) => c.passed)),
    nearMissCredit: mean(cells.map((c) => c.nearMissCredit)),
    scoreSum: mean(cells.map((c) => c.scoreSum ?? 0)),
    families: meanCounts(cells.map((c) => c.families)),
    scopes: meanCounts(cells.map((c) => c.scopes)),
    scopeFamilies: Object.fromEntries(
      Object.keys(first.scopeFamilies).map((scope) => [
        scope,
        meanCounts(cells.map((c) => c.scopeFamilies[scope] ?? {})),
      ]),
    ),
    failureKinds: byKey(
      cells.map((c) => c.failureKinds),
      mean,
    ),
    cost: meanCost(known(cells.map((c) => c.cost))),
    samples:
      samples.length === 0
        ? null
        : [Math.min(...samples.map((s) => s[0])), Math.max(...samples.map((s) => s[1]))],
    executedFrom: known(cells.map((c) => c.executedFrom)).sort()[0] ?? null,
    executedTo:
      known(cells.map((c) => c.executedTo))
        .sort()
        .at(-1) ?? null,
    runtimeVersions: union(cells.map((c) => c.runtimeVersions)),
    gitShas: union(cells.map((c) => c.gitShas)),
    sourceAttempts: union(cells.map((c) => c.sourceAttempts)),
    restamped: cells.some((c) => c.restamped),
    ...(abstentions.length > 0
      ? {
          abstention: {
            knowsIt: meanOrNull(abstentions.map((a) => a.knowsIt)),
            makesItUp: meanOrNull(abstentions.map((a) => a.makesItUp)),
          },
        }
      : {}),
    ...(labels.length > 0
      ? {
          labels: { benign: meanLabels("benign"), contrast: meanLabels("contrast") },
          pairs: byKey(
            cells.map((c) => c.pairs ?? {}),
            mean,
          ),
        }
      : {}),
    ...(reasoningBodies > 0 ? { reasoningBodies } : {}),
  };
};

/** Per scope, how much the items' results varied across `runs` (at least two, items in one order). */
export const variationOf = (
  runs: ReadonlyArray<ItemResults>,
): Record<string, { variance: number; changed: number }> => {
  const out: Record<string, { variance: number; changed: number }> = {};
  (runs[0] ?? []).forEach(({ scope }, i) => {
    const values = known(runs.map((r) => r[i]?.value));
    const v = out[scope] ?? { variance: 0, changed: 0 };
    out[scope] = v;
    if (new Set(values).size < 2) return;
    const m = mean(values);
    v.variance += sum(values.map((x) => (x - m) ** 2)) / (values.length - 1);
    v.changed++;
  });
  return out;
};
