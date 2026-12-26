import { useEffect, useRef, useState } from "react";
import styles from "./ModelList.module.css";
import { RankBar } from "./RankBar";
import { ScatterGlyph } from "./ScatterGlyph";
import { modelFamily } from "../lib/artifact";
import { scoreBand } from "../lib/constants";
import type { TpsDomain } from "../lib/encoding";
import { CONFIRMED_RUNS, disagreement, evidence, runLine } from "../lib/evidence";
import { formatMeasured, formatWallTime } from "../lib/format";
import { type Group, type Scope, type ScopedRow, shownRate, type Standing } from "../lib/model";
import { COST_COLUMNS, type CostColumn, costSource, missingLabel, rankCell } from "../lib/ranking-list";
import type { Row, RowsDataset } from "../lib/rows";
import { variantLine, variantTitle } from "../lib/variant-line";

interface Props {
  groups: Group[];
  /** Models without a complete row, behind the expando at the bottom. */
  missing: Group[];
  showMissing: boolean;
  onToggleMissing: () => void;
  /** Groups are models; false: one group per config. */
  grouped: boolean;
  dataset: RowsDataset;
  scope: Scope;
  standing: Standing;
  tpsDomain: TpsDomain;
  hovered: string | null;
  /** The highlighted row (URL `sel`). */
  selected: string | undefined;
  onHover: (rowId: string | null) => void;
  onSelect: (rowId: string) => void;
}

const pct = (f: number) => `${(f * 100).toFixed(1)}%`;
const points = (f: number) => (f * 100).toFixed(1);

const scoreTitle = (r: ScopedRow): string => {
  if (r.complete) return r.ci === null ? pct(r.score) : `${pct(r.score)} ± ${points(r.ci)} (95% CI)`;
  const [done, total] = r.challenges;
  return `Partial pass rate ${r.running === null ? "—" : pct(r.running)} over the ${done} of ${total} suites run. Not ranked until every suite is run.`;
};

const effTitle = (r: ScopedRow): string =>
  r.efficiency === null || r.tokensPerItem === null
    ? "Needs a wall time for every suite it ran, and a measured speed and memory"
    : `Efficiency ${(r.efficiency * 100).toFixed(0)}: pass rate ${pct(r.score)}${r.complete ? "" : " counting missing suites as fails"}, ${r.tokensPerItem.toFixed(0)} tokens and ${(r.wallPerItem ?? 0).toFixed(1)} s per item, relative to the other rows in the set`;

const mixedTitle = (row: Row): string => {
  const p = row.provenance;
  const span = `${row.freshness.executedFrom?.slice(0, 10) ?? "?"} – ${row.freshness.executedTo?.slice(0, 10) ?? "?"}`;
  return `Mixed evidence · runtime ${p.runtimeVersions.join(", ")} · sha ${p.gitShas.join(", ")} · executed ${span}`;
};

const COST: Record<CostColumn, { head: string; headTitle?: string; value: (r: ScopedRow) => string; title?: (r: ScopedRow) => string }> = {
  efficiency: {
    head: "eff",
    headTitle: "Pass rate balanced against tokens, wall time, speed and memory",
    value: (r) => (r.efficiency === null ? "—" : (r.efficiency * 100).toFixed(0)),
    title: effTitle,
  },
  tokens: { head: "tok", value: (r) => (r.cost === null ? "—" : `${(r.cost.tokens / 1000).toFixed(0)}k`) },
  speed: { head: "tok/s", value: (r) => (r.cost === null ? "—" : formatMeasured(r.cost.genTps, 0)) },
  memory: { head: "GB", value: (r) => (r.cost === null ? "—" : formatMeasured(r.cost.peakMemoryGb, 1)) },
  wall: { head: "wall", value: (r) => (r.cost === null ? "—" : formatWallTime(r.cost.wallSec)) },
};

/** One cell per cost column. */
const costCells = (cell: (c: (typeof COST)[CostColumn]) => { text: string; title?: string }) =>
  COST_COLUMNS.map((k) => {
    const { text, title } = cell(COST[k]);
    return (
      <span key={k} className={styles.stat} title={title}>
        {text}
      </span>
    );
  });

function ListRow({
  r,
  title,
  sub,
  props,
  toggle,
}: {
  r: ScopedRow;
  title: string;
  sub: boolean;
  props: Props;
  toggle?: React.ReactNode;
}) {
  const { row } = r;
  const c = r.cost;
  const rate = shownRate(r);
  const ev = evidence(r, props.scope);
  const line = runLine(ev);
  const { text, title: rankTitle, range } = rankCell(r, sub, props.standing);
  return (
    <div className={styles.rowWrap}>
      <button
        type="button"
        className={`${styles.row}${sub ? ` ${styles.sub}` : ""}${props.hovered === row.rowId ? ` ${styles.hot}` : ""}${props.selected === row.rowId ? ` ${styles.sel}` : ""}`}
        aria-current={props.selected === row.rowId ? "true" : undefined}
        onClick={() => props.onSelect(row.rowId)}
        onMouseEnter={() => props.onHover(row.rowId)}
        onMouseLeave={() => props.onHover(null)}
      >
        <span className={styles.rank} title={rankTitle}>
          <span className={styles.range}>{text}</span>
          {range !== undefined && <RankBar range={range} />}
        </span>
        <span className={styles.glyph} aria-hidden="true">
          {c !== null && (
            <ScatterGlyph
              enc={{ family: modelFamily(row.artifact), peak_memory_gb: c.peakMemoryGb, wall_time_sec: c.wallSec, generation_tps: c.genTps }}
              tpsDomain={props.tpsDomain}
              maxPx={sub ? 18 : 30}
            />
          )}
        </span>
        <span className={styles.model}>
          <span className={styles.name} title={sub ? variantTitle(row, props.dataset) : undefined}>
            {title}
            {row.provenance.mixed && (
              <span className={styles.mixed} title={mixedTitle(row)} aria-label="mixed evidence">
                •
              </span>
            )}
          </span>
          {!sub && (
            <span className={styles.meta} title={variantTitle(row, props.dataset)}>
              {variantLine(row, props.dataset)}
            </span>
          )}
        </span>
        <span className={styles.score} title={scoreTitle(r)}>
          <span className={styles.rate}>
            <span
              className={r.complete ? styles.pct : `${styles.pct} ${styles.partial}`}
              data-band={r.complete ? scoreBand(r.score) : undefined}
            >
              {rate === null ? "—" : points(rate)}
            </span>
            {r.ci !== null && <span className={styles.margin}>±{points(r.ci)}</span>}
          </span>
          {!r.complete && (
            <span className={styles.done}>
              {r.challenges[0]} of {r.challenges[1]} suites
            </span>
          )}
          {ev !== null && line !== null && (
            <span
              className={`${styles.runs}${line.disagree ? ` ${styles.disagree}` : ""}`}
              title={[ev.label, disagreement(ev.agreement)].filter((t) => t !== null).join(". ")}
            >
              {line.text}
              {line.confirmed && (
                <>
                  {" "}
                  <span role="img" aria-label="confirmed">
                    ✓
                  </span>
                </>
              )}
            </span>
          )}
        </span>
        <span className={styles.wins}>{range?.wins}</span>
        <span className={styles.wins}>{range?.losses}</span>
        {costCells((k) => ({
          text: k.value(r),
          title: [k.title?.(r), c === null || k === COST.tokens ? undefined : costSource(r, props.dataset)].filter((t) => t !== undefined).join(". ") || undefined,
        }))}
      </button>
      {toggle}
    </div>
  );
}

export function ModelList(props: Props) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const ref = useRef<HTMLDivElement | null>(null);
  // A selection made in the scatter scrolls its row into view, in the side-by-side layout only:
  // stacked, it would yank the page away from the plot.
  useEffect(() => {
    if (props.selected === undefined || !window.matchMedia("(min-width: 900px)").matches) return;
    ref.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
  }, [props.selected]);
  const flip = (k: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const renderGroup = (g: Group) => {
    const [lead, ...rest] = g.rows;
    if (lead === undefined) return null;
    const expanded = open.has(g.key);
    return (
      <div key={g.key} className={styles.group}>
        <ListRow
          r={lead}
          title={g.name}
          sub={false}
          props={props}
          toggle={
            rest.length > 0 && (
              <button
                type="button"
                className={styles.more}
                onClick={() => flip(g.key)}
                aria-expanded={expanded}
                aria-label={`${rest.length} more config${rest.length === 1 ? "" : "s"} of ${g.name}`}
              >
                {expanded ? "−" : `+${rest.length} config${rest.length === 1 ? "" : "s"}`}
              </button>
            )
          }
        />
        {expanded &&
          rest.map((r) => <ListRow key={r.row.rowId} r={r} title={variantLine(r.row, props.dataset)} sub props={props} />)}
      </div>
    );
  };

  return (
    <div className={styles.list} ref={ref}>
      <div className={styles.head}>
        <span title="Every rank the results allow: below the models that clearly beat this one, above those it clearly beats. The mark is where the pass rate alone puts it.">
          Possible ranks
        </span>
        <span />
        <span className={styles.modelHead}>Model</span>
        <span
          className={styles.score}
          title={`Pass rate in percent, with its 95% margin. The line under it says how many times each suite was run; without one, each suite was run once, or the set does not list separate runs. Disagree: the runs differ by more than chance explains. ✓: at least ${CONFIRMED_RUNS} runs of every suite, which agree and have no server errors.`}
        >
          Pass rate
        </span>
        <span className={styles.wins} title="How many of the others this one clearly beats: other models, or the model's other configs in an expanded row">
          Beats
        </span>
        <span className={styles.wins} title="How many of the others clearly beat this one: other models, or the model's other configs in an expanded row">
          Loses to
        </span>
        {costCells((k) => ({ text: k.head, title: k.headTitle }))}
      </div>
      {props.groups.length + props.missing.length === 0 && <div className={styles.empty}>No rows match the current filters.</div>}
      {props.groups.map(renderGroup)}
      {props.missing.length > 0 && (
        <button type="button" className={styles.missingToggle} onClick={props.onToggleMissing} aria-expanded={props.showMissing}>
          {missingLabel(props.missing.length, props.grouped, props.showMissing)}
        </button>
      )}
      {props.showMissing && props.missing.map(renderGroup)}
    </div>
  );
}
