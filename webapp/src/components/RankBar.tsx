import styles from "./RankBar.module.css";
import { barSpan, rankText } from "../lib/ranking-list";
import type { RankRange } from "../../../src/stats/rank-ranges";

/** The field as a track, the possible ranks filled, a mark where the score alone would put the row. */
export function RankBar({ range }: { range: RankRange }) {
  const { left, width, mark } = barSpan(range);
  return (
    <span
      className={styles.track}
      role="img"
      aria-label={`possible ranks ${rankText(range).replace("–", " to ")} of ${range.field}`}
    >
      <span className={styles.span} style={{ left: `${left}%`, width: `${width}%` }} />
      <span className={styles.mark} style={{ left: `${mark}%` }} />
    </span>
  );
}
