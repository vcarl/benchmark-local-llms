// What the ranking list shows beside a row's rate: the rank cell, the bar's
// geometry, and which cost columns give way first in a narrow pane.
import type { RankRange } from "../../../src/stats/rank-ranges";
import type { ScopedRow, SortKey, Standing } from "./model";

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

/** Cost columns, most important first: the sorted one, then list order. A narrow pane hides from the end. */
export const costPriority = (sort: SortKey): CostColumn[] =>
  [...COST_COLUMNS].sort((a, b) => Number(b === sort) - Number(a === sort));

/** The toggle of the section below the ranking. */
export const missingLabel = (n: number, grouped: boolean, open: boolean): string =>
  `${open ? "Hide" : "Show"} ${n} ${grouped ? "model" : "config"}${n === 1 ? "" : "s"} with missing suites`;
