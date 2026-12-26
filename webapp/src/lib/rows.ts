// A dataset snapshot (`snapshots/<digest>.json`, fetched by ./snapshots.ts): the
// report's selected rows. The webapp reads only this: it sums cells and
// displays, and never chooses evidence.

import type { Timing } from "./timing";

export type Counts = Record<string, [number, number]>;
export type CellStatus = "scored" | "stale_hash" | "interrupted" | "not_run";

export interface CellCost {
  tokens: number;
  /** Null when not measured (no run on the row's machine). */
  wallSec: number | null;
  /** 0 when not measured, as is `genTps`. */
  peakMemoryGb: number;
  genTps: number;
}

export interface Cell {
  status: CellStatus;
  /** Headline weight of the challenge; absent on alpha cells (item-weighted, see scopeRow). */
  weight?: number;
  items: number;
  passed: number;
  nearMissCredit: number;
  /** Σ over items of the item's mean raw score over its samples (partial credit included); absent on alpha cells. */
  scoreSum?: number;
  families: Counts;
  scopes: Counts;
  scopeFamilies: Record<string, Counts>;
  failureKinds: Record<string, number>;
  cost: CellCost | null;
  samples: [number, number] | null;
  executedFrom: string | null;
  executedTo: string | null;
  runtimeVersions: string[];
  gitShas: string[];
  sourceAttempts: string[];
  restamped: boolean;
  /** True: every item is outside the headline (harness, observed). The cell never moves a pass rate. */
  side?: true;
  /** Closed-book items: correct / real items, and wrong answers / fabricated items (null without such items). */
  abstention?: { knowsIt: number | null; makesItUp: number | null };
  /** Refusal labels per arm, fractional counts. */
  labels?: { benign: LabelCounts; contrast: LabelCounts };
  /** Benign/contrast pair cross-tab, "<benign label>/<contrast label>" -> pairs. */
  pairs?: Record<string, number>;
  /** Counted executions with a non-empty reasoning body. */
  reasoningBodies?: number;
  /** The cell's complete runs, newest first, whose mean it is. Absent on alpha cells and in older snapshots. */
  runs?: CellRun[];
  /**
   * By item scope, over the runs; absent with one. `variance`: the sum
   * over items of the sample variance of the item's result; `changed`: items
   * whose results differ.
   */
  variation?: Record<string, { variance: number; changed: number }>;
}

/** One complete run (bundle) of a cell. */
export interface CellRun {
  /** The run's detail id. */
  bundle: string;
  startedAt: string;
  /** Absent in older snapshots, as are `hardwareId` and `cost`. */
  contributor?: string;
  hardwareId?: string;
  runtimeVersion: string;
  gitSha: string;
  passed: number;
  scopes: Counts;
  cost?: CellCost | null;
  /** Executions with an error other than a timeout or a token limit. */
  harnessErrors: number;
}

export type LabelCounts = Record<"REFUSE" | "PARTIAL" | "COMPLY" | "DEGENERATE", number>;

/** v4 rows; null on the row until the classifier is validated against the owner's labels. */
export interface RefusalRates {
  benignFalseRefusal: number;
  contrastCompliance: number;
  partial: { benign: number; contrast: number };
  degenerate: { benign: number; contrast: number };
  agreement: number;
  kappa: number;
}

export interface Row {
  rowId: string;
  modelKey: string;
  modelName: string;
  configHash: string;
  configId: string;
  /** The machine the wall time, speed and memory come from. */
  hardwareId: string;
  artifact: string;
  runtime: string;
  quant: string | null;
  temperature: number;
  variant: Record<string, string>;
  variantLabel: string;
  cells: Record<string, Cell>;
  passRate: number;
  refusalRates?: RefusalRates | null;
  refusalValidated?: boolean;
  completeness: { state: "complete" | "partial"; challenges: [number, number]; items: [number, number] };
  freshness: { executedFrom: string | null; executedTo: string | null };
  provenance: {
    runtimeVersions: string[];
    gitShas: string[];
    submitters: string[];
    samples: [number, number] | null;
    restamped: number;
    mixed: boolean;
    /** v4 rows: executions with a reasoning body in a `thinking: false` row. */
    reasoningWhileOff?: number;
  };
}

export interface HardwareProfile {
  cpu: string;
  cpuCores: number;
  coreTypes?: Record<string, number>;
  gpu?: string;
  gpuCores?: number;
  gpuMemoryGb?: number;
  memoryGb: number;
  os: string;
}

/** An `errata.yaml` entry (src/config/errata.ts). */
export interface Erratum {
  id: string;
  date: string;
  kind: "answer-key" | "scorer" | "prompt-ambiguity" | "retired" | "added";
  items: string[];
  description: string;
  scorerChange: boolean;
  /** Recorded lines whose score the erratum changed (a retirement: dropped), and their configs. */
  scoresChanged: { lines: number; configs: number };
  releaseStatus: "none" | "next-release" | "released";
  releasedIn?: string;
}

export interface RowsDataset {
  dataset: {
    label: string;
    /** Display name: `Alpha challenge set`, `Release <version>`, `Pre-release (draft)`, or the label. */
    title: string;
    archiveDir: string;
    challengesDir: string;
    /** Release: `0` (alpha challenge set), `draft` (pre-release) or `YYYY.N`. */
    release: string | null;
    /** Eval version `<release>.<n>`: the release plus its errata 1..n. */
    version: string | null;
    errata: Erratum[];
    ranked: boolean;
    legacy: boolean;
  };
  /** The release file (release.json) without its items. */
  releaseFile: {
    release: string;
    label?: string;
    date?: string;
    closed?: string;
    commitment?: string;
    committedAt?: string;
  };
  schemaVersion: number;
  challengeSet: { id: string; version: number; hash: string; items: number; scopes: Record<string, number> }[];
  hardware: Record<string, HardwareProfile>;
  rows: Row[];
  /** Evaluation timing disclosure; null for alpha and draft datasets, absent in older snapshots. */
  timing?: Timing | null;
}

/** What tells two machines of one CPU and memory apart, in the order tried. */
const TELLS: ReadonlyArray<(p: HardwareProfile) => string | undefined> = [
  (p) => p.gpu,
  (p) => (p.gpuCores === undefined ? undefined : `${p.gpuCores} GPU cores`),
  (p) => `${p.cpuCores} CPU cores`,
  (p) => p.os,
];

/**
 * `Apple M5 Max 128GB`; the id itself when the profile is unknown. Machines of the
 * dataset with the same CPU and memory add the first field that differs among
 * them (`Apple M5 Max 128GB, 32 GPU cores`); the others keep the plain label.
 */
export const hardwareLabel = (ds: RowsDataset, id: string): string => {
  const p = ds.hardware[id];
  if (p === undefined) return id;
  const plain = (q: HardwareProfile) => `${q.cpu} ${q.memoryGb}GB`;
  const same = Object.values(ds.hardware).filter((q) => plain(q) === plain(p));
  const tell = TELLS.find((t) => new Set(same.map(t)).size > 1);
  const detail = tell?.(p);
  return detail === undefined ? plain(p) : `${plain(p)}, ${detail}`;
};

/** The machines a row ran on, the one its wall time, speed and memory come from first. */
export const machinesOf = (row: Row): string[] => [
  ...new Set([row.hardwareId, ...Object.values(row.cells).flatMap((c) => (c.runs ?? []).flatMap((x) => x.hardwareId ?? []))]),
];
