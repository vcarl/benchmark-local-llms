// What the ranking list shows beside a row's rate: the rank cell, the bar's
// geometry, and the cost columns.
import type { RankRange } from "../../../src/stats/rank-ranges";
import type { ScopedRow, Standing } from "./model";
import { hardwareLabel, type RowsDataset } from "./rows";

/** `1–4`, or `1` when only one rank is possible. */
export const rankText = ({ lo, hi }: RankRange): string => (lo === hi ? String(lo) : `${lo}–${hi}`);

/** Percent of the track, one slot per rank: the possible ranks, and the middle of the score's own slot. */
export const barSpan = ({ lo, hi, position, field }: RankRange) => ({
  left: ((lo - 1) / field) * 100,
  width: ((hi - lo + 1) / field) * 100,
  mark: ((position - 0.5) / field) * 100,
});

export interface RankCell {
  text: string;
  title?: string;
  /** Absent: the row has no rank of its own to draw. */
  range?: RankRange;
}

/** `sub`: the row is listed under its model's lead. An unranked dataset's complete rows get an empty cell. */
export const rankCell = (r: ScopedRow, sub: boolean, s: Standing): RankCell => {
  if (!r.complete) return { text: "—" };
  const model = s.models.get(r.row.rowId);
  if (model !== undefined) return { text: rankText(model), range: model };
  const own = s.configs.get(r.row.rowId);
  if (own === undefined) return { text: "" };
  return sub
    ? { text: rankText(own), range: own, title: `Among this model's ${own.field} configs` }
    : { text: "—", title: `This model is ranked by ${s.leaders.get(r.row.modelKey)}` };
};

export const COST_COLUMNS = ["efficiency", "tokens", "speed", "memory", "wall"] as const;
export type CostColumn = (typeof COST_COLUMNS)[number];

/** Where a row's wall time, speed and memory come from: its machine, and how many of the suites run that machine ran when not all. */
export const costSource = (r: ScopedRow, ds: RowsDataset): string => {
  const ran = r.challenges[0];
  return `Wall time, speed and memory measured on ${hardwareLabel(ds, r.row.hardwareId)}${r.timedSuites < ran ? `, which ran ${r.timedSuites} of these ${ran} suites` : ""}`;
};

/** The toggle of the section below the ranking. */
export const missingLabel = (n: number, grouped: boolean, open: boolean): string =>
  `${open ? "Hide" : "Show"} ${n} ${grouped ? "model" : "config"}${n === 1 ? "" : "s"} with missing suites`;
