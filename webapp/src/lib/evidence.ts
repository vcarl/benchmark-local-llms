// What repeat runs say about a row: how many there are, whether they agree, and
// the runs behind them. Runs are matched across suites by slot: a slot is the
// j-th run, oldest first, of one contributor on one machine. A suite without a
// run from an earlier session of that contributor and machine is offset by one
// from the suites that have it.
import { type Agreement, agreement } from "../../../src/stats/agreement";
import { type Scope, scopedCounts, type ScopedRow } from "./model";
import { type Cell, type CellRun, hardwareLabel, machinesOf, type Row, type RowsDataset } from "./rows";

export interface Evidence {
  agreement: Agreement;
  /** Answers the runs in view lost to a server error. */
  harnessErrors: number;
  /**
   * Every headline suite of the row, whatever the page is filtered to, has
   * CONFIRMED_RUNS runs, they agree, and none lost an answer to a server error.
   */
  confirmed: boolean;
  /** `1 run`, `3 runs, agree`, `1–2 runs, disagree`, `5 runs, 3 contributors, confirmed`. */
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

/**
 * The runs of each of `cells` on one list of slots, by the slots' earliest
 * start: null where a cell has no run in a slot.
 */
const slotsOf = (cells: Cell[]): (CellRun | null)[][] => {
  const starts = new Map<string, string>();
  const held = cells.map((c) => {
    const runs = new Map<string, CellRun>();
    const seen = new Map<string, number>();
    for (const x of [...(c.runs ?? [])].reverse()) {
      const source = JSON.stringify([x.contributor, x.hardwareId]);
      const j = seen.get(source) ?? 0;
      seen.set(source, j + 1);
      const slot = `${source} ${j}`;
      runs.set(slot, x);
      const start = starts.get(slot);
      if (start === undefined || x.startedAt < start) starts.set(slot, x.startedAt);
    }
    return runs;
  });
  const slots = [...starts].sort(([, a], [, b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([slot]) => slot);
  return held.map((runs) => slots.map((slot) => runs.get(slot) ?? null));
};

const passedIn = (c: Cell, x: CellRun, scope: Scope): number => scopedCounts({ ...x, items: c.items }, scope)[1];

/** `variation` is recorded per item scope; every item has one, so their sums cover the cell. */
const variationIn = (c: Cell, scope: Scope): { variance: number; changed: number } => {
  const vs = Object.entries(c.variation ?? {}).flatMap(([k, v]) => (scope.items === "all" || k === scope.items ? [v] : []));
  return { variance: vs.reduce((s, v) => s + v.variance, 0), changed: vs.reduce((s, v) => s + v.changed, 0) };
};

const agreementOf = (cells: SuiteCell[], scope: Scope): Agreement => {
  const slots = slotsOf(cells.map(([, c]) => c));
  return agreement(
    cells.map(([, c], i) => ({
      weight: weightOf(c),
      items: scopedCounts(c, scope)[0],
      passes: (slots[i] ?? []).map((x) => x && passedIn(c, x, scope)),
      ...variationIn(c, scope),
    })),
  );
};

const errorsIn = (cells: SuiteCell[]): number =>
  cells.reduce((s, [, c]) => s + (c.runs ?? []).reduce((t, x) => t + x.harnessErrors, 0), 0);

const isConfirmed = (row: Row): boolean => {
  const headline = cellsInScope(row, FULL_SET).filter(([, c]) => weightOf(c) > 0);
  const a = agreementOf(headline, FULL_SET);
  return a.runs[0] >= CONFIRMED_RUNS && a.agree && errorsIn(headline) === 0;
};

/** `2 runs`, or `1–2 runs` when suites differ. */
const countLabel = ([min, max]: Agreement["runs"]): string => (max === 1 ? "1 run" : `${min === max ? max : `${min}–${max}`} runs`);

/** Null when no headline suite in scope records its runs (alpha, older snapshots). */
export const evidence = (r: ScopedRow, scope: Scope): Evidence | null => {
  const cells = cellsInScope(r.row, scope).filter(([, c]) => c.runs !== undefined);
  const a = agreementOf(cells, scope);
  const [, max] = a.runs;
  if (max === 0) return null;
  const confirmed = isConfirmed(r.row);
  const contributors = new Set(cells.flatMap(([, c]) => (weightOf(c) > 0 ? (c.runs ?? []) : [])).map((x) => x.contributor)).size;
  const verdict = !a.agree ? "disagree" : confirmed ? "confirmed" : "agree";
  return {
    agreement: a,
    harnessErrors: errorsIn(cells),
    confirmed,
    label: [
      countLabel(a.runs),
      ...(contributors > 1 ? [`${contributors} contributors`] : []),
      ...(max === 1 ? [] : [verdict]),
    ].join(", "),
  };
};

/** The list's short form of `label`, under the score; null until a suite has a second run. */
export const runLine = (ev: Evidence | null): { text: string; disagree: boolean; confirmed: boolean } | null => {
  if (ev === null || ev.agreement.runs[1] < 2) return null;
  const disagree = !ev.agreement.agree;
  return { text: `${countLabel(ev.agreement.runs)}${disagree ? " disagree" : ""}`, disagree, confirmed: ev.confirmed && !disagree };
};

const pct = (f: number): string => `${(f * 100).toFixed(1)}%`;

/** Why the runs count as disagreeing, in words; null when they agree. */
export const disagreement = ({ agree, widest }: Agreement): string | null =>
  agree || widest === null
    ? null
    : `These runs differ by more than chance explains: ${pct(widest.a)} and ${pct(widest.b)} on the same ${widest.suites === 1 ? "suite" : `${widest.suites} suites`}.`;

/** The answers the runs lost to a server error, in words; null without any. */
export const serverErrors = (n: number): string | null =>
  n === 0 ? null : `${n} ${n === 1 ? "answer" : "answers"} failed with a server error`;

/** One run of a row: the runs in one slot of its suites. */
export interface RunPass {
  /** Undefined in snapshots that do not record it, as is `hardwareId`. */
  contributor: string | undefined;
  hardwareId: string | undefined;
  /** Span of its suites' start times. */
  from: string;
  to: string;
  runtimeVersions: string[];
  /** Pass rate over the suites it holds, weighted like the row's. */
  rate: number;
  suites: number;
}

/** The row's runs in scope, by first start. `suites` counts the headline suites a full run holds. */
export const runPasses = (r: ScopedRow, scope: Scope): { suites: number; passes: RunPass[] } => {
  const cells = cellsInScope(r.row, scope).flatMap(([, c]) => (weightOf(c) > 0 ? [c] : []));
  const slots = slotsOf(cells);
  const passes = (slots[0] ?? []).map((_, j) => {
    const held = cells.flatMap((c, i) => {
      const x = slots[i]?.[j] ?? null;
      return x === null ? [] : [{ c, x }];
    });
    const starts = held.map(({ x }) => x.startedAt).sort();
    const weight = held.reduce((s, { c }) => s + weightOf(c), 0);
    return {
      contributor: held[0]?.x.contributor,
      hardwareId: held[0]?.x.hardwareId,
      from: starts[0] as string,
      to: starts[starts.length - 1] as string,
      runtimeVersions: [...new Set(held.map(({ x }) => x.runtimeVersion))].sort(),
      rate: held.reduce((s, { c, x }) => s + (weightOf(c) * passedIn(c, x, scope)) / scopedCounts(c, scope)[0], 0) / weight,
      suites: held.length,
    };
  });
  return { suites: cells.length, passes };
};

/** A listed run's contributor and machine; nothing when the row has one of each. */
export const runSource = (p: RunPass, row: Row, ds: RowsDataset): string[] =>
  p.contributor === undefined || p.hardwareId === undefined || (row.provenance.submitters.length < 2 && machinesOf(row).length < 2)
    ? []
    : [p.contributor, hardwareLabel(ds, p.hardwareId)];

/** Suites listed as most changed: enough to see where a config wavers. */
export const CHANGED_SHOWN = 5;

export interface ChangedSuite {
  id: string;
  /** Items passed by each run, oldest first. */
  passes: number[];
  items: number;
  changed: number;
}

/** The suites in scope with items whose result changed between runs, most changed first. */
export const changedSuites = (r: ScopedRow, scope: Scope): ChangedSuite[] =>
  cellsInScope(r.row, scope)
    .map(([id, c]) => ({
      id,
      passes: [...(c.runs ?? [])].reverse().map((x) => passedIn(c, x, scope)),
      items: scopedCounts(c, scope)[0],
      changed: variationIn(c, scope).changed,
    }))
    .filter((s) => s.changed > 0)
    .sort((a, b) => b.changed - a.changed || a.id.localeCompare(b.id));

/** The runs whose answers a cell can open, the one to open first leading: its runs, newest first, each naming its contributor when the cell's runs have several. */
export const attemptsOf = (c: Cell): { id: string; label: string }[] => {
  if (c.runs === undefined) return c.sourceAttempts.map((id) => ({ id, label: id }));
  // The contributor is named only where it tells runs apart.
  const several = new Set(c.runs.map((x) => x.contributor)).size > 1;
  return c.runs.map((x) => ({
    id: x.bundle,
    label: `${x.startedAt.slice(0, 19).replace("T", " ")} UTC${several && x.contributor !== undefined ? ` · ${x.contributor}` : ""}`,
  }));
};
