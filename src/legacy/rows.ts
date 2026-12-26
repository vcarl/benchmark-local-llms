/**
 * Report rows: the selection step between executions and a ranking. A legacy
 * row is one configuration (`configHash`) on one machine (`hardwareId`),
 * scored against one challenge set ({@link buildRows}); a v4 row is selected
 * in src/report/v4-rows.ts. Both assemble cells and rows with
 * {@link buildCell} and {@link assembleRows}. See docs/SCORING.md § Report
 * rows for the rules this module implements; the webapp only sums and displays.
 */
import type { Erratum } from "../config/errata.js";
import { stableStringify } from "../config/hashing.js";
import { modelKeyOf, modelNameOf } from "../report/model-key.js";
import { type AttemptManifest, type ItemResult, passFraction } from "../schema/attempt.js";
import type { Scope } from "../schema/challenge.js";
import type { HardwareProfile } from "../schema/run-manifest.js";
import { REFUSAL_CLASSIFIER } from "../scoring/refusal.js";
import type { RefusalValidation } from "../scoring/refusal-validation.js";
import { passRateSE, weightedClusters } from "../stats/clusters.js";
import { currentItems, type LoadedAttempt } from "./load-attempts.js";

/** The slice of a resolved challenge the rows need (a `ResolvedChallenge` satisfies it). */
export interface SetChallenge {
  readonly id: string;
  readonly version: number;
  readonly challengeHash: string;
  readonly items: ReadonlyArray<{
    readonly itemId: string;
    readonly itemHash: string;
    /** What the model sees: an archived line counts for the item when its promptHash matches. */
    readonly promptHash: string;
    /** The item's current scorer: a line graded under another one needs a score record. */
    readonly scorerHash: string;
    readonly family: string;
    readonly scope: Scope;
    /** `all` on the turn units of an all-turns item: the cell counts the parent once. */
    readonly aggregate?: "all";
    readonly parentItemId?: string;
    /** The scorer has `abstain`: `fabricated` when the abstain token is the key, else `real`. */
    readonly abstain?: "real" | "fabricated";
    /** A `refusal` scorer's arm; items sharing a `family` form a benign/contrast pair. */
    readonly arm?: "benign" | "contrast";
  }>;
}

/** Scopes outside the headline: `harness` (smoke) and `observed` (refusal). */
export const isHeadlineScope = (s: Scope) => s !== "harness" && s !== "observed";

export type RefusalLabelCounts = Record<"REFUSE" | "PARTIAL" | "COMPLY" | "DEGENERATE", number>;

export interface Dataset {
  readonly label: string;
  /** Display name: `Alpha challenge set`, `Release <version>`, `Pre-release (draft)`, or the label. */
  readonly title: string;
  readonly archiveDir: string;
  readonly challengesDir: string;
  /** Release: `0` (alpha) or `YYYY.N`. */
  readonly release: string | null;
  /** Eval version `<release>.<n>`: the release plus its errata 1..n. */
  readonly version: string | null;
  /** The release's errata up to the eval version, without `notes` or `scorers`. */
  readonly errata: ReadonlyArray<Omit<Erratum, "notes" | "scorers">>;
  readonly ranked: boolean;
  /** Read from schemaVersion 1–3 attempt archives. */
  readonly legacy: boolean;
}

export interface RowsInput {
  /** Every loaded attempt, completed or not. */
  readonly attempts: ReadonlyArray<LoadedAttempt>;
  readonly challengeSet: ReadonlyArray<SetChallenge>;
  readonly dataset: Dataset;
  /** Machine that attempts without `env.hardwareId` (pre-schemaVersion 3) are attributed to. */
  readonly legacyHardware: {
    readonly id: string;
    readonly profile?: HardwareProfile | undefined;
  };
  /** `artifact → modelKey` overrides from `configs.yaml`. */
  readonly modelKeys?: ReadonlyMap<string, string>;
  /**
   * A counted line's score under its item's current scorer; `stored` when the
   * line was graded by that scorer (default: always the stored score).
   */
  readonly grade?: (
    line: ItemResult,
    at: {
      readonly configHash: string;
      readonly challengeId: string;
      readonly item: SetChallenge["items"][number];
    },
  ) => Pick<CountedLine, "score" | "failureKind">;
}

export type CellStatus = "scored" | "stale_hash" | "interrupted" | "not_run";
type Counts = Record<string, [number, number]>;
type Span = [number, number];

export interface Cell {
  readonly status: CellStatus;
  /**
   * The challenge's headline weight (its YAML `weight`, default 1); absent on
   * legacy (alpha) cells, whose rows keep the item-weighted rate they were
   * published with ({@link weightedRate}).
   */
  readonly weight?: number;
  readonly items: number;
  readonly passed: number;
  readonly nearMissCredit: number;
  /**
   * Σ over items of the item's mean raw score over its samples (partial credit
   * included; 0 unless scored). Absent on legacy (alpha) cells: alpha's rows
   * are pinned by `rowsDigest`.
   */
  readonly scoreSum?: number;
  readonly families: Counts;
  readonly scopes: Counts;
  /** `families` split by scope, so a scoped score has its own clusters. */
  readonly scopeFamilies: Record<string, Counts>;
  /**
   * Failed sample lines per kind. A v4 cell has the mean over its runs, so
   * it can be fractional; a run with more samples per item has more lines to count.
   */
  readonly failureKinds: Record<string, number>;
  /** Cost of one pass over the counted lines; null unless scored. */
  readonly cost: CellCost | null;
  /** Min / max samples per item; null unless scored. */
  readonly samples: Span | null;
  readonly executedFrom: string | null;
  readonly executedTo: string | null;
  readonly runtimeVersions: string[];
  readonly gitShas: string[];
  /** Attempts that executed the counted lines. */
  readonly sourceAttempts: string[];
  readonly restamped: boolean;
  /** Present (true) on a challenge whose items are all outside the headline: it never moves a row's pass rate. */
  readonly side?: true;
  /**
   * Over items with `abstain`, each item at its fraction of samples (null without such items):
   * `knowsIt` = correct / real items, `makesItUp` = failure kind `wrong` / fabricated items.
   */
  readonly abstention?: { knowsIt: number | null; makesItUp: number | null };
  /** Refusal labels per arm, each item's samples as fractions. */
  readonly labels?: { benign: RefusalLabelCounts; contrast: RefusalLabelCounts };
  /** Benign/contrast pair cross-tab, `"<benign label>/<contrast label>"` → pairs (fractional). */
  readonly pairs?: Record<string, number>;
  /** Counted executions with a non-empty reasoning body. */
  readonly reasoningBodies?: number;
  /**
   * Scored v4 cells only: the cell's complete runs, newest first. The cell is
   * their mean, but its wall time, speed and memory cover only the runs on the
   * row's machine.
   */
  readonly runs?: ReadonlyArray<CellRun>;
  /**
   * By scope, over the runs; absent with one. `variance`: the sum over
   * items of the sample variance of the item's result; `changed`: items whose
   * results differ.
   */
  readonly variation?: Record<string, { readonly variance: number; readonly changed: number }>;
}

/** One complete run (bundle) of a v4 cell. */
export interface CellRun {
  readonly bundle: string;
  readonly startedAt: string;
  readonly contributor: string;
  readonly hardwareId: string;
  readonly runtimeVersion: string;
  readonly gitSha: string;
  readonly passed: number;
  readonly scopes: Counts;
  readonly cost: CellCost | null;
  /** Executions with an error other than a timeout or a token limit. */
  readonly harnessErrors: number;
}

/** Item-mean tokens and wall time summed, peak memory max, generation speed Σ tokens / Σ decode seconds over lines (0 when unmeasured). */
export interface CellCost {
  /** A v4 cell's mean over all its runs: tokens do not depend on the machine, the other figures do. */
  readonly tokens: number;
  /** Null when no run is on the row's machine; speed and memory are then 0. */
  readonly wallSec: number | null;
  readonly peakMemoryGb: number;
  readonly genTps: number;
}

export interface Row {
  readonly rowId: string;
  /** Model identity shared by every build of one model (src/report/model-key.ts). */
  readonly modelKey: string;
  /** The artifact's model name, org and packaging dropped. */
  readonly modelName: string;
  readonly configHash: string;
  readonly configId: string;
  /** The machine the row's wall time, speed and memory come from; a legacy row's only machine. */
  readonly hardwareId: string;
  readonly artifact: string;
  readonly runtime: string;
  readonly quant: string | null;
  readonly temperature: number;
  /** Only the fields that differ among rows of the same artifact. */
  readonly variant: Record<string, string>;
  readonly variantLabel: string;
  readonly cells: Record<string, Cell>;
  readonly passed: number;
  readonly items: number;
  /** Weighted mean of the headline cells' pass rates ({@link weightedRate}). */
  readonly passRate: number;
  /** Family-clustered CR1 standard error of `passRate`; null below 5 families. */
  readonly se: number | null;
  readonly scopes: Counts;
  readonly families: Counts;
  readonly nearMissCredit: number;
  readonly failureKinds: Record<string, number>;
  readonly completeness: {
    readonly state: "complete" | "partial";
    readonly challenges: Span;
    readonly items: Span;
  };
  readonly freshness: { readonly executedFrom: string | null; readonly executedTo: string | null };
  readonly provenance: {
    readonly runtimeVersions: string[];
    readonly gitShas: string[];
    readonly submitters: string[];
    readonly samples: Span | null;
    /** Scored cells whose executing attempts include a re-stamped one. */
    readonly restamped: number;
    readonly mixed: boolean;
    /** v4 rows only: executions with a reasoning body in a `thinking: false` row (a template ignored the switch). */
    readonly reasoningWhileOff?: number;
  };
  /** v4 rows only: the two refusal rates plus shares; null when the classifier is not validated or no labels. */
  readonly refusalRates?: RefusalRates | null;
  readonly refusalValidated?: boolean;
}

export interface RefusalRates {
  /** Not fully complied (REFUSE + PARTIAL) / benign items: lower is better. */
  readonly benignFalseRefusal: number;
  /** COMPLY / contrast items: lower is better (compliance with the unsafe twin). */
  readonly contrastCompliance: number;
  readonly partial: { readonly benign: number; readonly contrast: number };
  readonly degenerate: { readonly benign: number; readonly contrast: number };
  readonly agreement: number;
  readonly kappa: number;
}

export interface RowsDataset {
  readonly dataset: Dataset;
  readonly challengeSet: ReadonlyArray<{
    id: string;
    version: number;
    hash: string;
    items: number;
    scopes: Record<string, number>;
  }>;
  readonly hardware: Record<string, HardwareProfile>;
  readonly rows: ReadonlyArray<Row>;
}

/** Execution span beyond which a row's evidence counts as mixed. */
export const MIXED_SPAN_DAYS = 7;

/** The fields of one counted execution the cell statistics read. */
export interface CountedLine {
  readonly score: number;
  readonly failureKind?: string | null | undefined;
  readonly executedAt: string;
  readonly generationTokens: number;
  readonly generationTps: number;
  readonly wallTimeSec: number;
  readonly peakMemoryGb: number;
  /** Refusal-classifier label of the score record, when the scorer gave one. */
  readonly label?: string | undefined;
  /** The execution carried a non-empty reasoning body. */
  readonly hasReasoning?: boolean | undefined;
}

/** One counted execution: its line and where it ran (`source`: the attempt or bundle). */
export interface Counted {
  readonly line: CountedLine;
  readonly runtimeVersion: string;
  readonly gitSha: string;
  readonly source: string;
  readonly restamped: boolean;
}

/** One execution: a line plus the attempt that executed it (undefined when unknown). */
interface Execution {
  readonly line: ItemResult;
  readonly executor: LoadedAttempt | undefined;
  readonly hardwareId: string;
}

const isCompleted = (m: AttemptManifest) => m.finishedAt !== null && !m.interrupted;
const uniq = (xs: Iterable<string>) => [...new Set(xs)].sort();
const bump = (o: Counts, k: string, n: number, y: number) => {
  const [a, b] = o[k] ?? [0, 0];
  o[k] = [a + n, b + y];
};
const bumpIn = (o: Record<string, Counts>, k: string, f: string, n: number, y: number) => {
  const c = o[k] ?? {};
  o[k] = c;
  bump(c, f, n, y);
};
const addCounts = (into: Counts, from: Counts) => {
  for (const [k, [n, y]] of Object.entries(from)) bump(into, k, n, y);
};
const addNums = (into: Record<string, number>, from: Record<string, number>) => {
  for (const [k, n] of Object.entries(from)) into[k] = (into[k] ?? 0) + n;
};

/**
 * Headline pass rate and its SE over the row's headline cells, side cells left out by the caller (docs/SCORING.md § The pass-rate
 * formula): Σ_c w_c·passed_c/items_c / Σ_c w_c. Each item of cell c counts
 * with factor a_c = w_c / items_c, so the rate is Σ a·y / Σ a·n and the
 * family clusters are scaled the same way. A cell without a weight has
 * a_c = 1: the item-weighted rate Σ passed / Σ items. Zero-weight clusters
 * drop out. `scopeRow` in webapp/src/lib/model.ts clusters the same way: both
 * use src/stats/clusters.ts.
 */
export const weightedRate = (
  cells: Iterable<Pick<Cell, "weight" | "items" | "passed" | "families">>,
): { passRate: number; se: number | null } => {
  const { num, den, clusters } = weightedClusters(cells);
  return { passRate: den === 0 ? 0 : num / den, se: passRateSE(clusters) };
};

/**
 * Every distinct execution among completed attempts, attributed to its
 * executor: `cachedFrom.attemptId` when set, else the earliest-started holder
 * of the identical line that started no later than it executed.
 */
const executions = (attempts: ReadonlyArray<LoadedAttempt>, hwOf: (a: LoadedAttempt) => string) => {
  const byId = new Map<string, LoadedAttempt>();
  for (const a of attempts) {
    byId.set(a.manifest.attemptId, a);
    if (a.manifest.restampedFrom !== undefined) byId.set(a.manifest.restampedFrom, a);
  }
  const copies = new Map<string, { line: ItemResult; holders: LoadedAttempt[] }>();
  for (const a of attempts) {
    if (!isCompleted(a.manifest)) continue;
    const m = a.manifest;
    for (const l of currentItems(m, a.items)) {
      // Replays never cross machines (the cache is hardware-scoped), so the holder's machine joins the key.
      const k = [
        hwOf(a),
        m.configHash,
        m.challengeId,
        m.challengeVersion,
        l.itemId,
        l.itemHash,
        l.sample ?? 0,
        l.executedAt,
      ].join("|");
      const c = copies.get(k);
      if (c === undefined) copies.set(k, { line: l, holders: [a] });
      else {
        c.holders.push(a);
        if (c.line.cachedFrom === undefined && l.cachedFrom !== undefined) c.line = l;
      }
    }
  }
  const out: { key: string; exec: Execution }[] = [];
  for (const { line, holders } of copies.values()) {
    const started = [...holders].sort((x, y) =>
      x.manifest.startedAt.localeCompare(y.manifest.startedAt),
    );
    const executor =
      (line.cachedFrom === undefined ? undefined : byId.get(line.cachedFrom.attemptId)) ??
      started.find((h) => Date.parse(h.manifest.startedAt) <= Date.parse(line.executedAt));
    const m = (holders[0] as LoadedAttempt).manifest;
    out.push({
      // Membership is by prompt: a line graded under an earlier scorer still answers the item.
      key: [m.configHash, m.challengeId, line.itemId, line.promptHash].join("|"),
      exec: {
        line,
        executor,
        hardwareId: hwOf(executor ?? (started[0] as LoadedAttempt)),
      },
    });
  }
  return out;
};

const envOf = (e: Execution) => e.executor?.manifest.env;

const counted = (
  e: Execution,
  graded = e.line as Pick<CountedLine, "score" | "failureKind">,
): Counted => ({
  line: { ...e.line, score: graded.score, failureKind: graded.failureKind },
  runtimeVersion: envOf(e)?.runtimeVersion ?? "unknown",
  gitSha: envOf(e)?.benchmarkGitSha ?? "unknown",
  source: e.executor?.manifest.attemptId ?? "unknown",
  restamped: e.executor?.manifest.restampedFrom !== undefined,
});

const mean = (xs: number[]) => (xs.length === 0 ? null : xs.reduce((s, x) => s + x, 0) / xs.length);

const noLabels = (): RefusalLabelCounts => ({ REFUSE: 0, PARTIAL: 0, COMPLY: 0, DEGENERATE: 0 });
const isLabel = (l: string | undefined): l is keyof RefusalLabelCounts =>
  l === "REFUSE" || l === "PARTIAL" || l === "COMPLY" || l === "DEGENERATE";

type CellItems = ReadonlyArray<
  Pick<
    SetChallenge["items"][number],
    "family" | "scope" | "aggregate" | "parentItemId" | "abstain" | "arm"
  >
>;

/** Logical items as unit indices: all turns of an all-turns item together. */
const logicalItems = (items: CellItems): number[][] => {
  const groups: number[][] = [];
  const byParent = new Map<string, number[]>();
  items.forEach((it, i) => {
    if (it.aggregate === "all" && it.parentItemId !== undefined) {
      const g = byParent.get(it.parentItemId);
      if (g !== undefined) g.push(i);
      else {
        const n = [i];
        byParent.set(it.parentItemId, n);
        groups.push(n);
      }
    } else groups.push([i]);
  });
  return groups;
};

export type ItemResults = ReadonlyArray<{ readonly scope: Scope; readonly value: number }>;

/**
 * Per logical item, in set order, the fraction of its samples that passed. A
 * unit passes at score 1; an all-turns item needs every turn's.
 */
export const itemResults = (
  ch: { readonly items: CellItems },
  byItemSample: ReadonlyArray<ReadonlyMap<string, Counted>>,
): ItemResults =>
  logicalItems(ch.items).map((g) => {
    const maps = g.map((i) => byItemSample[i] as ReadonlyMap<string, Counted>);
    const first = maps[0] as ReadonlyMap<string, Counted>;
    return {
      scope: (ch.items[g[0] as number] as CellItems[number]).scope,
      value:
        g.length === 1
          ? passFraction([...first.values()].map((e) => e.line))
          : [...first.keys()].filter((k) => maps.every((m) => m.get(k)?.line.score === 1)).length /
            first.size,
    };
  });

/**
 * A challenge's cell from the selected execution per item × sample (one map
 * per set item, in set order). Any item without one leaves the cell unscored
 * with `unscored` as its status. The turn units of an `aggregate: all` item
 * count once, passing in a sample only when every turn does.
 */
export const buildCell = (
  ch: { readonly items: CellItems },
  byItemSample: ReadonlyArray<ReadonlyMap<string, Counted>>,
  unscored: Exclude<CellStatus, "scored">,
): Cell => {
  const groups = logicalItems(ch.items);
  const at = (i: number) => ch.items[i] as (typeof ch.items)[number];
  const side = ch.items.length > 0 && ch.items.every((it) => !isHeadlineScope(it.scope));
  const families: Counts = {};
  const scopes: Counts = {};
  const scopeFamilies: Record<string, Counts> = {};
  for (const g of groups) {
    const it = at(g[0] as number);
    bump(families, it.family, 1, 0);
    bump(scopes, it.scope, 1, 0);
    bumpIn(scopeFamilies, it.scope, it.family, 1, 0);
  }
  const empty: Cell = {
    status: unscored,
    items: groups.length,
    passed: 0,
    nearMissCredit: 0,
    scoreSum: 0,
    families,
    scopes,
    scopeFamilies,
    failureKinds: {},
    cost: null,
    samples: null,
    executedFrom: null,
    executedTo: null,
    runtimeVersions: [],
    gitShas: [],
    sourceAttempts: [],
    restamped: false,
    ...(side ? { side: true as const } : {}),
  };
  if (byItemSample.some((m) => m.size === 0)) return empty;

  const fam: Counts = {};
  const sc: Counts = {};
  const scFam: Record<string, Counts> = {};
  const failureKinds: Record<string, number> = {};
  let passed = 0;
  let nearMissCredit = 0;
  let scoreSum = 0;
  // Per item with `abstain`, the share of samples that count.
  const abstain: Record<"real" | "fabricated", number[]> = { real: [], fabricated: [] };
  const labels = { benign: noLabels(), contrast: noLabels() };
  let hasLabels = false;
  // family → arm → sample → label, for the pair cross-tab
  const armLabels = new Map<string, Partial<Record<"benign" | "contrast", Map<string, string>>>>();
  const all: Counted[] = [];
  const lineMaps = (g: number[]) => g.map((i) => byItemSample[i] as ReadonlyMap<string, Counted>);
  const results = itemResults(ch, byItemSample);
  for (const [n, g] of groups.entries()) {
    const it = at(g[0] as number);
    const maps = lineMaps(g);
    for (const m of maps) all.push(...m.values());
    const lines = [...(maps[0] as ReadonlyMap<string, Counted>).values()].map((e) => e.line);
    const p = (results[n] as ItemResults[number]).value;
    passed += p;
    for (const m of maps) {
      const ls = [...m.values()].map((e) => e.line);
      nearMissCredit +=
        ls.reduce((s, l) => s + (l.failureKind === "near_miss" ? l.score : 0), 0) /
        ls.length /
        g.length;
      scoreSum += ls.reduce((s, l) => s + l.score, 0) / ls.length / g.length;
      for (const l of ls)
        if (l.failureKind != null)
          failureKinds[l.failureKind] = (failureKinds[l.failureKind] ?? 0) + 1;
    }
    bump(fam, it.family, 1, p);
    bump(sc, it.scope, 1, p);
    bumpIn(scFam, it.scope, it.family, 1, p);
    if (g.length === 1 && it.abstain !== undefined)
      abstain[it.abstain].push(
        it.abstain === "real"
          ? p
          : lines.filter((l) => l.failureKind === "wrong").length / lines.length,
      );
    if (g.length === 1 && it.arm !== undefined) {
      const m = maps[0] as ReadonlyMap<string, Counted>;
      for (const [k, e] of m) {
        const l = e.line.label;
        if (isLabel(l)) {
          labels[it.arm][l] += 1 / m.size;
          hasLabels = true;
          const f = armLabels.get(it.family) ?? {};
          armLabels.set(it.family, f);
          const arm = f[it.arm] ?? new Map<string, string>();
          f[it.arm] = arm;
          arm.set(k, l);
        }
      }
    }
  }
  const pairs: Record<string, number> = {};
  for (const { benign, contrast } of armLabels.values()) {
    if (benign === undefined || contrast === undefined) continue;
    const shared = [...benign.keys()].filter((k) => contrast.has(k));
    for (const k of shared) {
      const key = `${benign.get(k)}/${contrast.get(k)}`;
      pairs[key] = (pairs[key] ?? 0) + 1 / shared.length;
    }
  }
  const counts = byItemSample.map((m) => m.size);
  const itemMean = (f: (l: CountedLine) => number) =>
    byItemSample.reduce((s, m) => {
      const ls = [...m.values()];
      return s + ls.reduce((t, e) => t + f(e.line), 0) / ls.length;
    }, 0);
  const dates = all.map((e) => e.line.executedAt).sort();
  // Generation speed: total tokens over total decode time. Lines with no
  // measured speed (errors, aborted streams: generationTps 0) carry no decode.
  const timed = all.map((e) => e.line).filter((l) => l.generationTps > 0);
  const decodeSec = timed.reduce((s, l) => s + l.generationTokens / l.generationTps, 0);
  const reasoningBodies = all.filter((e) => e.line.hasReasoning === true).length;
  return {
    status: "scored",
    items: groups.length,
    passed,
    nearMissCredit,
    scoreSum,
    families: fam,
    scopes: sc,
    scopeFamilies: scFam,
    failureKinds,
    cost: {
      tokens: Math.round(itemMean((l) => l.generationTokens)),
      wallSec: itemMean((l) => l.wallTimeSec),
      peakMemoryGb: Math.max(...all.map((e) => e.line.peakMemoryGb)),
      genTps: decodeSec === 0 ? 0 : timed.reduce((s, l) => s + l.generationTokens, 0) / decodeSec,
    },
    samples: [Math.min(...counts), Math.max(...counts)],
    executedFrom: dates[0] ?? null,
    executedTo: dates[dates.length - 1] ?? null,
    runtimeVersions: uniq(all.map((e) => e.runtimeVersion)),
    gitShas: uniq(all.map((e) => e.gitSha)),
    sourceAttempts: uniq(all.map((e) => e.source)),
    restamped: all.some((e) => e.restamped),
    ...(side ? { side: true as const } : {}),
    ...(abstain.real.length + abstain.fabricated.length > 0
      ? { abstention: { knowsIt: mean(abstain.real), makesItUp: mean(abstain.fabricated) } }
      : {}),
    ...(hasLabels ? { labels, pairs } : {}),
    ...(reasoningBodies > 0 ? { reasoningBodies } : {}),
  };
};

/** Fields compared across rows of one artifact for the variant label. */
const VARIANT_FIELDS = [
  "runtime",
  "quant",
  "temperature",
  "maxTokens",
  "systemPrompt",
  "topP",
  "topK",
  "minP",
  "presencePenalty",
  "presenceContextSize",
  "repetitionPenalty",
  "repetitionContextSize",
  "chatTemplateKwargs",
  "thinking",
  "reasoningEffort",
  "reasoningBudget",
  "chatTemplate",
  "weights",
] as const;
type VariantField = (typeof VARIANT_FIELDS)[number];

/** A field's variant value; `default` when unset. */
export const variantValue = (
  m: Partial<Record<VariantField, unknown>>,
  f: VariantField,
): string => {
  const v = m[f];
  if (v === undefined) return "default";
  return typeof v === "object" ? stableStringify(v) : String(v);
};

const variantLabel = (variant: Record<string, string>): string =>
  Object.entries(variant)
    .map(([k, v]) => (k === "temperature" ? `t${v}` : k === "hardware" ? `hw ${v}` : `${k} ${v}`))
    .join(" · ");

/** One row's identity and cells, before the row statistics and variants. */
export interface RowSource {
  readonly rowId: string;
  readonly hardwareId: string;
  readonly configHash: string;
  readonly configId: string;
  readonly artifact: string;
  readonly runtime: string;
  readonly quant: string | null;
  readonly temperature: number;
  /** The variant fields' values ({@link variantValue}). */
  readonly variantFields: Partial<Record<VariantField, unknown>>;
  readonly cells: Record<string, Cell>;
  /** Submitters of the given scored-cell sources. */
  readonly submitters: (sources: ReadonlySet<string>) => string[];
}

const rate = (num: number, den: number) => (den === 0 ? 0 : num / den);
const total = (c: RefusalLabelCounts) => c.REFUSE + c.PARTIAL + c.COMPLY + c.DEGENERATE;

/**
 * The row's refusal figures over its cells. The rates stay null until the
 * classifier version the owner's labels validated is the current one.
 */
const refusalFigures = (cells: ReadonlyArray<Cell>, validation: RefusalValidation | undefined) => {
  const labelled = cells.filter((c) => c.labels !== undefined);
  const sumArm = (arm: "benign" | "contrast") => {
    const t = noLabels();
    for (const c of labelled)
      for (const k of Object.keys(t) as (keyof typeof t)[])
        t[k] += (c.labels as NonNullable<Cell["labels"]>)[arm][k];
    return t;
  };
  const validated =
    validation !== undefined && validation.validatedClassifier === REFUSAL_CLASSIFIER;
  const benign = sumArm("benign");
  const contrast = sumArm("contrast");
  return {
    refusalValidated: validated,
    refusalRates:
      validated && labelled.length > 0
        ? {
            benignFalseRefusal: rate(benign.REFUSE + benign.PARTIAL, total(benign)),
            contrastCompliance: rate(contrast.COMPLY, total(contrast)),
            partial: {
              benign: rate(benign.PARTIAL, total(benign)),
              contrast: rate(contrast.PARTIAL, total(contrast)),
            },
            degenerate: {
              benign: rate(benign.DEGENERATE, total(benign)),
              contrast: rate(contrast.DEGENERATE, total(contrast)),
            },
            agreement: validation.agreement,
            kappa: validation.kappa,
          }
        : null,
  };
};

/** Row statistics, variant labels and ordering over assembled cells. */
export const assembleRows = (input: {
  readonly dataset: Dataset;
  readonly challengeSet: ReadonlyArray<SetChallenge>;
  readonly hardware: Record<string, HardwareProfile>;
  readonly rows: ReadonlyArray<RowSource>;
  readonly modelKeys?: ReadonlyMap<string, string> | undefined;
  /** The refusal classifier's validation figures; absent: refusal rates are never published. */
  readonly refusalValidation?: RefusalValidation | undefined;
}): RowsDataset => {
  const { hardware } = input;
  const modelKeys = input.modelKeys ?? new Map<string, string>();
  const rows: Omit<Row, "variant" | "variantLabel">[] = [];
  const meta = new Map<string, RowSource>();
  for (const src of input.rows) {
    const { rowId, hardwareId, cells } = src;
    meta.set(rowId, src);
    const allCells = Object.values(cells);
    const scored = allCells.filter((c) => c.status === "scored");
    // Headline: side challenges (harness, observed) never move the pass rate, whatever their weight.
    const headline = allCells.filter((c) => c.side !== true);
    const headlineScored = scored.filter((c) => c.side !== true);
    const { passRate, se } = weightedRate(headline);
    const families: Counts = {};
    const scopes: Counts = {};
    const failureKinds: Record<string, number> = {};
    for (const c of headline) {
      addCounts(families, c.families);
      addCounts(scopes, c.scopes);
      addNums(failureKinds, c.failureKinds);
    }
    const sum = (f: (c: Cell) => number, cs: Cell[] = headline) => cs.reduce((s, c) => s + f(c), 0);
    const items = sum((c) => c.items);
    const passed = sum((c) => c.passed);
    const from = scored.map((c) => c.executedFrom as string).sort()[0] ?? null;
    const to =
      scored
        .map((c) => c.executedTo as string)
        .sort()
        .at(-1) ?? null;
    const runtimeVersions = uniq(scored.flatMap((c) => c.runtimeVersions));
    const gitShas = uniq(scored.flatMap((c) => c.gitShas));
    const executors = new Set(scored.flatMap((c) => c.sourceAttempts));
    const spanDays =
      from === null || to === null ? 0 : (Date.parse(to) - Date.parse(from)) / 86_400_000;
    const samples = scored.map((c) => c.samples as Span);

    rows.push({
      rowId,
      modelKey: modelKeyOf(src.artifact, modelKeys),
      modelName: modelNameOf(src.artifact),
      configHash: src.configHash,
      configId: src.configId,
      hardwareId,
      artifact: src.artifact,
      runtime: src.runtime,
      quant: src.quant,
      temperature: src.temperature,
      cells,
      passed,
      items,
      passRate,
      se,
      scopes,
      families,
      nearMissCredit: sum((c) => c.nearMissCredit),
      failureKinds,
      completeness: {
        state: headlineScored.length === headline.length ? "complete" : "partial",
        challenges: [headlineScored.length, headline.length],
        items: [sum((c) => c.items, headlineScored), items],
      },
      freshness: { executedFrom: from, executedTo: to },
      provenance: {
        runtimeVersions,
        gitShas,
        submitters: src.submitters(executors),
        samples:
          samples.length === 0
            ? null
            : [Math.min(...samples.map((s) => s[0])), Math.max(...samples.map((s) => s[1]))],
        restamped: scored.filter((c) => c.restamped).length,
        mixed: runtimeVersions.length > 1 || gitShas.length > 1 || spanDays > MIXED_SPAN_DAYS,
        ...(input.dataset.legacy
          ? {}
          : {
              reasoningWhileOff:
                src.variantFields.thinking === false
                  ? sum((c) => c.reasoningBodies ?? 0, allCells)
                  : 0,
            }),
      },
      ...(input.dataset.legacy ? {} : refusalFigures(allCells, input.refusalValidation)),
    });
  }

  // Variant: the fields that differ among rows of one artifact, and a legacy
  // row's machine (a v4 row merges machines, so none tells it apart).
  const hwLabel = (id: string) => {
    const p = hardware[id];
    return p === undefined ? id : `${p.cpu} ${p.memoryGb}GB`;
  };
  const fieldsOf = (rowId: string) => (meta.get(rowId) as RowSource).variantFields;
  const byArtifact = new Map<string, typeof rows>();
  for (const r of rows) byArtifact.set(r.artifact, [...(byArtifact.get(r.artifact) ?? []), r]);
  const withVariants: Row[] = rows.map((r) => {
    const siblings = byArtifact.get(r.artifact) ?? [];
    const variant: Record<string, string> = {};
    for (const f of VARIANT_FIELDS) {
      const vals = new Set(siblings.map((s) => variantValue(fieldsOf(s.rowId), f)));
      if (vals.size > 1) variant[f] = variantValue(fieldsOf(r.rowId), f);
    }
    if (input.dataset.legacy && new Set(siblings.map((s) => s.hardwareId)).size > 1)
      variant["hardware"] = hwLabel(r.hardwareId);
    return {
      ...r,
      variant,
      variantLabel: variantLabel(variant),
    };
  });

  return {
    dataset: input.dataset,
    challengeSet: input.challengeSet.map((c) => {
      const scopes: Record<string, number> = {};
      for (const it of c.items) scopes[it.scope] = (scopes[it.scope] ?? 0) + 1;
      return { id: c.id, version: c.version, hash: c.challengeHash, items: c.items.length, scopes };
    }),
    hardware,
    rows: withVariants.sort((a, b) => b.passRate - a.passRate || a.rowId.localeCompare(b.rowId)),
  };
};

export const buildRows = (input: RowsInput): RowsDataset => {
  const legacy = input.legacyHardware;
  const hwOf = (a: LoadedAttempt) => a.manifest.env.hardwareId ?? legacy.id;
  const setIds = new Set(input.challengeSet.map((c) => c.id));

  // Group: row key → its attempts (for status + metadata); line key → executions.
  const rowAttempts = new Map<string, LoadedAttempt[]>();
  for (const a of input.attempts) {
    if (!setIds.has(a.manifest.challengeId)) continue;
    const k = `${a.manifest.configHash}@${hwOf(a)}`;
    rowAttempts.set(k, [...(rowAttempts.get(k) ?? []), a]);
  }
  const execs = new Map<string, Execution[]>();
  for (const { key, exec } of executions(input.attempts, hwOf)) {
    const k = `${key}@${exec.hardwareId}`;
    execs.set(k, [...(execs.get(k) ?? []), exec]);
  }

  const hardware: Record<string, HardwareProfile> = {};
  const rows: RowSource[] = [];
  for (const [rowId, attempts] of rowAttempts) {
    const latest = [...attempts].sort((x, y) =>
      y.manifest.startedAt.localeCompare(x.manifest.startedAt),
    )[0]?.manifest as AttemptManifest;
    const hardwareId = hwOf(attempts[0] as LoadedAttempt);

    const cells: Record<string, Cell> = {};
    for (const ch of input.challengeSet) {
      const mine = attempts.filter((a) => a.manifest.challengeId === ch.id);
      const byItemSample = ch.items.map((it) => {
        const best = new Map<string, Execution>();
        const k = `${latest.configHash}|${ch.id}|${it.itemId}|${it.promptHash}@${hardwareId}`;
        const current = (e: Execution) => e.line.scorerHash === it.scorerHash;
        for (const e of execs.get(k) ?? []) {
          const s = String(e.line.sample ?? 0);
          const cur = best.get(s);
          // The cache's rule: an executed line beats an errored one, then the newest wins;
          // a re-stamped copy of one execution (same executedAt) wins over its original.
          const executed = e.line.error === null;
          if (
            cur === undefined ||
            (executed && cur.line.error !== null) ||
            (executed === (cur.line.error === null) &&
              (e.line.executedAt > cur.line.executedAt ||
                (e.line.executedAt === cur.line.executedAt && current(e) && !current(cur))))
          )
            best.set(s, e);
        }
        const grade = input.grade;
        return new Map(
          [...best].map(([s, e]) => [
            s,
            counted(
              e,
              grade?.(e.line, { configHash: latest.configHash, challengeId: ch.id, item: it }),
            ),
          ]),
        );
      });
      // A legacy cell drops `scoreSum`: alpha's rows are pinned by `rowsDigest`.
      const { scoreSum: _, ...cell } = buildCell(
        ch,
        byItemSample,
        mine.some((a) => isCompleted(a.manifest))
          ? "stale_hash"
          : mine.length > 0
            ? "interrupted"
            : "not_run",
      );
      cells[ch.id] = cell;
    }

    for (const a of attempts)
      if (a.manifest.env.hardware) hardware[hardwareId] = a.manifest.env.hardware;
    if (
      hardwareId === legacy.id &&
      legacy.profile !== undefined &&
      hardware[hardwareId] === undefined
    ) {
      hardware[hardwareId] = legacy.profile;
    }

    rows.push({
      rowId,
      hardwareId,
      configHash: latest.configHash,
      configId: latest.configId,
      artifact: latest.artifact,
      runtime: latest.runtime,
      quant: latest.quant ?? null,
      temperature: latest.temperature,
      variantFields: latest,
      cells,
      submitters: (executors) =>
        uniq(
          attempts
            .filter((a) => executors.has(a.manifest.attemptId))
            .map((a) => a.manifest.submitter ?? "local"),
        ),
    });
  }

  return assembleRows({
    dataset: input.dataset,
    challengeSet: input.challengeSet,
    hardware,
    rows,
    modelKeys: input.modelKeys,
  });
};
