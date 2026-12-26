// What repeat runs say about a row: how many there are, whether they agree, and
// the runs behind them. Runs are matched across suites by slot: slot j is a
// suite's j-th listed run, oldest first, and a run that does not count leaves
// its slot empty, so a rerun stays one run. A suite with no listed run from an
// earlier session is offset by one from the suites that have it.
import { type Agreement, agreement, type RepeatedCell } from "../../../src/stats/agreement";
import { type Scope, scopedCounts, type ScopedRow } from "./model";
import type { Cell, CellRun, Row } from "./rows";

export interface Evidence {
  agreement: Agreement;
  /** Answers the counted runs in view lost to a server error. */
  harnessErrors: number;
  /**
   * Every headline suite of the row, whatever the page is filtered to, has
   * CONFIRMED_RUNS counted runs, they agree, and none lost an answer to a server error.
   */
  confirmed: boolean;
  /** A headline suite in view lists a run on another setup, which is not counted. */
  otherSetup: boolean;
  /** `1 run`, `3 runs, agree`, `1–2 runs, disagree`, `3 runs, confirmed`. */
  label: string;
}

/** Runs of every headline suite before agreeing results count as confirmed. */
export const CONFIRMED_RUNS = 3;

const FULL_SET: Scope = { items: "all", challenges: [] };

type SuiteCell = readonly [id: string, cell: Cell];

/** A headline weight is 1 unless the challenge sets another. */
const weightOf = (c: Cell): number => c.weight ?? 1;

/** The non-side cells with items in scope: those whose pass rate the page shows. */
const cellsInScope = (row: Row, scope: Scope): SuiteCell[] =>
  (scope.challenges.length === 0 ? Object.keys(row.cells) : scope.challenges).flatMap((id) => {
    const c = row.cells[id];
    return c === undefined || c.side === true || scopedCounts(c, scope)[0] === 0 ? [] : [[id, c] as const];
  });

const isCounted = (x: CellRun): boolean => x.counted;

/** The cell's listed runs, oldest first, null in the slots of the runs not kept. */
const slotsOf = (c: Cell, keep: (x: CellRun) => boolean): (CellRun | null)[] => (c.runs ?? []).map((x) => (keep(x) ? x : null)).reverse();

const passedIn = (c: Cell, x: CellRun, scope: Scope): number => scopedCounts({ ...x, items: c.items }, scope)[1];

/** A cell as `agreement` reads it. `variation` is recorded per item scope; every item has one, so their sums cover the cell. */
const repeated = (c: Cell, scope: Scope): RepeatedCell => {
  const vs = Object.entries(c.variation ?? {}).flatMap(([k, v]) => (scope.items === "all" || k === scope.items ? [v] : []));
  return {
    weight: weightOf(c),
    items: scopedCounts(c, scope)[0],
    passes: slotsOf(c, isCounted).map((x) => x && passedIn(c, x, scope)),
    variance: vs.reduce((s, v) => s + v.variance, 0),
    changed: vs.reduce((s, v) => s + v.changed, 0),
  };
};

const errorsIn = (cells: SuiteCell[]): number =>
  cells.reduce((s, [, c]) => s + (c.runs ?? []).filter(isCounted).reduce((t, x) => t + x.harnessErrors, 0), 0);

const isConfirmed = (row: Row): boolean => {
  const headline = cellsInScope(row, FULL_SET).filter(([, c]) => weightOf(c) > 0);
  const a = agreement(headline.map(([, c]) => repeated(c, FULL_SET)));
  return a.runs[0] >= CONFIRMED_RUNS && a.agree && errorsIn(headline) === 0;
};

/** Null when no headline suite in scope records its runs (alpha, older snapshots). */
export const evidence = (r: ScopedRow, scope: Scope): Evidence | null => {
  const cells = cellsInScope(r.row, scope).filter(([, c]) => c.runs !== undefined);
  const a = agreement(cells.map(([, c]) => repeated(c, scope)));
  const [min, max] = a.runs;
  if (max === 0) return null;
  const confirmed = isConfirmed(r.row);
  const verdict = !a.agree ? "disagree" : confirmed ? "confirmed" : "agree";
  return {
    agreement: a,
    harnessErrors: errorsIn(cells),
    confirmed,
    otherSetup: cells.some(([, c]) => weightOf(c) > 0 && c.runs?.some((x) => !x.counted)),
    label: max === 1 ? "1 run" : `${min === max ? max : `${min}–${max}`} runs, ${verdict}`,
  };
};

const pct = (f: number): string => `${(f * 100).toFixed(1)}%`;

/** Why the runs count as disagreeing, in words; null when they agree. */
export const disagreement = ({ agree, widest }: Agreement): string | null =>
  agree || widest === null
    ? null
    : `These runs differ by more than chance explains: ${pct(widest.a)} and ${pct(widest.b)} on the same ${widest.suites === 1 ? "suite" : `${widest.suites} suites`}.`;

/** What an evidence label leaves out: why the runs disagree, and that some are not counted. */
export const evidenceTitle = (ev: Evidence): string | undefined =>
  [disagreement(ev.agreement), ev.otherSetup ? "Runs on another setup are not counted." : null].filter((s) => s !== null).join(" ") || undefined;

/** The answers the counted runs lost to a server error, in words; null without any. */
export const serverErrors = (n: number): string | null =>
  n === 0 ? null : `${n} ${n === 1 ? "answer" : "answers"} failed with a server error`;

/** One run of a row: the runs in one slot of its suites. */
export interface RunPass {
  /** Span of its suites' start times. */
  from: string;
  to: string;
  runtimeVersions: string[];
  /** Pass rate over the suites it holds, weighted like the row's. */
  rate: number;
  suites: number;
}

/** One pass per slot that any suite fills. */
const passesOf = (cells: SuiteCell[], scope: Scope, keep: (x: CellRun) => boolean): RunPass[] => {
  const lists = cells.map(([, c]) => ({ c, xs: slotsOf(c, keep) }));
  const slots = Math.max(0, ...lists.map(({ xs }) => xs.length));
  return Array.from({ length: slots }, (_, j) => j).flatMap((j) => {
    const held = lists.flatMap(({ c, xs }) => {
      const x = xs[j] ?? null;
      return x === null ? [] : [{ c, x }];
    });
    if (held.length === 0) return [];
    const starts = held.map(({ x }) => x.startedAt).sort();
    const weight = held.reduce((s, { c }) => s + weightOf(c), 0);
    return [
      {
        from: starts[0] as string,
        to: starts[starts.length - 1] as string,
        runtimeVersions: [...new Set(held.map(({ x }) => x.runtimeVersion))].sort(),
        rate: held.reduce((s, { c, x }) => s + (weightOf(c) * passedIn(c, x, scope)) / scopedCounts(c, scope)[0], 0) / weight,
        suites: held.length,
      },
    ];
  });
};

/**
 * The row's runs in scope, oldest first. `suites` counts the headline suites a
 * full run holds. Runs on another setup are grouped by runtime version only, the
 * one setup field the snapshot records: no rate mixes two versions, but two
 * setups on one version share a rate.
 */
export const runPasses = (r: ScopedRow, scope: Scope): { suites: number; counted: RunPass[]; otherSetup: RunPass[] } => {
  const cells = cellsInScope(r.row, scope).filter(([, c]) => weightOf(c) > 0);
  const others = new Set(cells.flatMap(([, c]) => (c.runs ?? []).flatMap((x) => (x.counted ? [] : [x.runtimeVersion]))));
  return {
    suites: cells.length,
    counted: passesOf(cells, scope, isCounted),
    otherSetup: [...others].sort().flatMap((v) => passesOf(cells, scope, (x) => !x.counted && x.runtimeVersion === v)),
  };
};

/** Suites listed as most changed: enough to see where a config wavers. */
export const CHANGED_SHOWN = 5;

export interface ChangedSuite {
  id: string;
  /** Items passed by each counted run, oldest first. */
  passes: number[];
  items: number;
  changed: number;
}

/** The suites in scope with items whose result changed between counted runs, most changed first. */
export const changedSuites = (r: ScopedRow, scope: Scope): ChangedSuite[] =>
  cellsInScope(r.row, scope)
    .map(([id, c]) => {
      const { passes, items, changed } = repeated(c, scope);
      return { id, passes: passes.filter((p) => p !== null), items, changed };
    })
    .filter((s) => s.changed > 0)
    .sort((a, b) => b.changed - a.changed || a.id.localeCompare(b.id));

/** The runs whose answers a cell can open, the one to open first leading: its counted runs, newest first. */
export const attemptsOf = (c: Cell): { id: string; label: string }[] =>
  c.runs === undefined
    ? c.sourceAttempts.map((id) => ({ id, label: id }))
    : c.runs.filter(isCounted).map((x) => ({ id: x.bundle, label: `${x.startedAt.slice(0, 19).replace("T", " ")} UTC` }));
