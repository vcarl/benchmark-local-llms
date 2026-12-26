// The agent-facing markdown (llms.txt and the pages it links), rendered from
// the published snapshots alone so anyone can rebuild it byte for byte from
// `snapshots/`. Every number comes from the webapp's own model (scopeRow,
// sortRows, groupRows, standing, evidence), so the markdown and the page agree.
// Layout and contents: docs/DEPLOY.md § llms.txt.
import { REPO_URL } from "../lib/constants";
import { CREDITS } from "../lib/credits";
import {
  CHANGED_SHOWN,
  changedSuites,
  CONFIRMED_RUNS,
  disagreement,
  type Evidence,
  evidence,
  type RunPass,
  runPasses,
  runSource,
  serverErrors,
} from "../lib/evidence";
import { formatCount, formatMeasured } from "../lib/format";
import { groupRows, type Scope, type ScopedRow, scopeRate, scopeRow, shownRate, sortRows, splitGroups, type Standing, standing } from "../lib/model";
import { costSource, rankText } from "../lib/ranking-list";
import { type Cell, hardwareLabel, machinesOf, type Row, type RowsDataset } from "../lib/rows";
import { type IndexEntry, releaseHeading } from "../lib/snapshots";
import { inScope } from "../lib/view-state";

const ALL: Scope = { items: "all", challenges: [] };
const DOCS = `${REPO_URL}/blob/main/docs`;

const pct = (f: number) => `${(f * 100).toFixed(1)}%`;
const rateText = (f: number | null) => (f === null ? "—" : pct(f));
/** `98.2% ± 1.7` (the 95% CI half-width in points); an incomplete row's rate on what it ran has no interval. */
const rateCI = (s: ScopedRow) => `${rateText(shownRate(s))}${s.ci === null ? "" : ` ± ${(s.ci * 100).toFixed(1)}`}`;
const itemRate = (row: Row, items: "core" | "stretch") => rateText(scopeRate(row, { items, challenges: [] }));
const RANGES_NOTE =
  "Possible ranks are the positions the data allows. Every pair of models is compared on the same items, corrected for the number of pairs at 5%. A model's best possible rank is one more than the number that clearly beat it; its worst leaves out the ones it clearly beats. The width reflects how varied the items are and how close the rivals are, not consistency between runs.";
/** Passed / items of a headline cell; a suite that never ran has no count to show. */
const passedItems = (c: Cell) => (c.status === "scored" ? `${formatCount(c.passed)}/${c.items}` : "—");
/** A side cell's columns. */
const SIDE_COLUMNS = ["Status", "Passed / items"];
const sideColumns = (c: Cell) => [
  c.status,
  // A refusal label is not a pass: its count would publish the unvalidated rate.
  c.labels === undefined ? `${formatCount(c.passed)}/${c.items}` : `—/${c.items}`,
];
const SIDE_NOTE = "Outside the pass rate, rank and completeness.";
/** A closed-book cell's two rates (`abstention`), "—" where it has none. */
const closedBook = (c: Cell | undefined) =>
  [c?.abstention?.knowsIt, c?.abstention?.makesItUp].map((f) => (f == null ? "—" : pct(f)));
const CLOSED_BOOK_NOTE =
  "Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).";
/** `Run 1 · 2026-12-01 – 2026-12-02 · b9000 · 71.4% · 3 of 15 suites`, as the drilldown lists it. */
const runLine = (name: string, source: string[], p: RunPass, suites: number) => {
  const [from, to] = [p.from.slice(0, 10), p.to.slice(0, 10)];
  return `- ${[
    name,
    ...source,
    from === to ? from : `${from} – ${to}`,
    p.runtimeVersions.join(", "),
    pct(p.rate),
    ...(p.suites < suites ? [`${p.suites} of ${suites} suites`] : []),
  ].join(" · ")}`;
};
/** A config's runs and whether they agree, as in the drilldown. */
const evidenceSection = (s: ScopedRow, ev: Evidence, ds: RowsDataset): string => {
  const { suites, passes } = runPasses(s, ALL);
  const changed = changedSuites(s, ALL).slice(0, CHANGED_SHOWN);
  return [
    `## Evidence: ${ev.label}`,
    disagreement(ev.agreement),
    passes.map((p, i) => runLine(`Run ${i + 1}`, runSource(p, s.row, ds), p, suites)).join("\n"),
    serverErrors(ev.harnessErrors),
    ...(changed.length === 0
      ? []
      : [
          "Suites with the most changed answers:",
          changed.map((c) => `- ${c.id}: ${c.passes.map(formatCount).join(" → ")} of ${c.items}, ${c.changed} changed`).join("\n"),
        ]),
  ]
    .filter((b) => b !== null)
    .join("\n\n");
};
const table = (head: string[], rows: string[][]) =>
  [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const page = (...blocks: (string | false)[]) => `${blocks.filter((b) => b !== false).join("\n\n")}\n`;

interface Board {
  /** Each ranked model's best complete config, in score order. */
  leads: ScopedRow[];
  /** The ranked models' other complete configs, model by model. */
  others: ScopedRow[];
  /** Every row with missing suites, whatever its model. */
  incomplete: ScopedRow[];
  ranks: Standing;
}

/** The page's score-sorted list over every item, grouped by model. */
const board = (ds: RowsDataset): Board => {
  const rows = sortRows(ds.rows.map((r) => scopeRow(r, ALL)).filter(inScope), "score");
  const complete = splitGroups(groupRows(rows, "model")).ranked.map((g) => g.rows.filter((s) => s.complete));
  return {
    leads: complete.flatMap((g) => g.slice(0, 1)),
    others: complete.flatMap((g) => g.slice(1)),
    incomplete: rows.filter((s) => !s.complete),
    ranks: standing(rows, ds.dataset.ranked),
  };
};

/** A row's page name: its configId, with the config hash (then the machine) added where that repeats. */
const pageKeys = (rows: Row[]): Map<string, string> => {
  const count = (f: (r: Row) => string) => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(f(r), (m.get(f(r)) ?? 0) + 1);
    return (r: Row) => m.get(f(r)) as number;
  };
  const byId = count((r) => r.configId);
  const byHash = count((r) => `${r.configId}-${r.configHash}`);
  const keys = new Map(
    rows.map((r) => [
      r.rowId,
      byId(r) === 1
        ? r.configId
        : `${r.configId}-${r.configHash.slice(0, 8)}${byHash(r) === 1 ? "" : `-${r.hardwareId.slice(0, 8)}`}`,
    ]),
  );
  if (new Set(keys.values()).size !== rows.length) throw new Error("llms: two rows share a page name");
  return keys;
};

const sumFailures = (cells: Cell[]): string => {
  const acc: Record<string, number> = {};
  for (const c of cells) for (const [k, n] of Object.entries(c.failureKinds)) acc[k] = (acc[k] ?? 0) + n;
  const list = Object.entries(acc).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return list.length === 0 ? "none" : list.map(([k, n]) => `${k} ${formatCount(n)}`).join(", ");
};

export interface LlmsInput {
  /** `snapshots/index.json` entries, in file order. */
  index: IndexEntry[];
  /** Snapshots by digest: at least each dataset's current (first-listed) one. */
  snapshots: Map<string, RowsDataset>;
  /** The public site URL with a trailing slash; every link is absolute under it. */
  siteUrl: string;
  /** Where the snapshot JSON is served from (the Pages origin), with a trailing slash. */
  dataOrigin: string;
}

/** Site-relative path → file contents: llms.txt and llms/**.md. */
export const renderLlms = ({ index, snapshots, siteUrl, dataOrigin }: LlmsInput): Map<string, string> => {
  const out = new Map<string, string>();
  const url = (path: string) => `${siteUrl}${path}`;
  const current = index.filter((e, i) => index.findIndex((f) => f.dataset === e.dataset) === i);
  const datasets = current.flatMap((entry) => {
    const ds = snapshots.get(entry.digest);
    if (ds === undefined) throw new Error(`llms: snapshot ${entry.digest} (${entry.dataset}) not loaded`);
    return ds.dataset.ranked ? [{ entry, ds }] : [];
  });

  for (const { entry, ds } of datasets) {
    const dir = `llms/${ds.dataset.label}`;
    const { leads, others, incomplete, ranks } = board(ds);
    const listed = [...leads, ...others, ...incomplete];
    const keys = pageKeys(ds.rows);
    const keyOf = (s: ScopedRow) => keys.get(s.row.rowId) as string;
    const release = ds.dataset.release;
    const cite = `Snapshot \`${entry.digest}\`: ${ds.dataset.title}${ds.dataset.version === null ? "" : `, eval version ${ds.dataset.version}`}, executed ${entry.span ?? "on unknown dates"}.`;
    const links = {
      leaderboard: url(`${dir}/leaderboard.md`),
      config: (k: string) => url(`${dir}/configs/${k}.md`),
      challenge: (id: string) => url(`${dir}/challenges/${id}.md`),
      release: url(`${dir}/release.md`),
      errata: url(`${dir}/errata.md`),
      methodology: url("llms/methodology.md"),
    };
    const yaml = (id: string) => `${REPO_URL}/blob/main/releases/${release}/challenges/${id}.yaml`;
    const hasErrata = ds.dataset.errata.length > 0;
    const stack = (s: ScopedRow) => [
      `[${s.row.configId}](${links.config(keyOf(s))})${s.row.variantLabel === "" ? "" : ` (${s.row.variantLabel})`}`,
      s.row.modelName,
      s.row.runtime,
      s.row.quant ?? "—",
      rateCI(s),
      itemRate(s.row, "core"),
      itemRate(s.row, "stretch"),
      evidence(s, ALL)?.label ?? "—",
    ];
    const STACK_COLUMNS = ["Config", "Model", "Runtime", "Quant"];
    const RANK_COLUMNS = ["Possible ranks", "Beats", "Loses to", ...STACK_COLUMNS, "Pass rate ± 95% CI", "Core", "Stretch", "Evidence"];

    out.set(
      `${dir}/leaderboard.md`,
      page(
        `# Leaderboard: ${ds.dataset.title}`,
        `> ${cite} ${listed.length} configs of ${new Set(listed.map((s) => s.row.modelKey)).size} models over ${ds.challengeSet.length} challenges (${ds.challengeSet.reduce((n, c) => n + c.items, 0)} items).`,
        `One row per model: its best config among those that ran every suite. ${RANGES_NOTE} Beats and Loses to count the other models this one clearly beats and clearly loses to. Rows are in order of pass rate: the weighted mean of the per-challenge pass rates over every headline challenge of the set (each challenge file's weight; on the alpha set, items passed over every item), a failed item counting as a fail. ± is the 95% interval half-width in points (clustered by item family). Core and stretch are the pass rates over each item scope. Evidence is how many times the suites were run and whether the runs agree (— where the set does not list separate runs). Each config is one model on one stack (runtime, quant, chat template, sampler settings); its page names the machines that ran it. Method: [methodology](${links.methodology}). Interactive view: ${siteUrl}`,
        table(
          RANK_COLUMNS,
          leads.flatMap((s) => {
            const range = ranks.models.get(s.row.rowId);
            return range === undefined ? [] : [[rankText(range), String(range.wins), String(range.losses), ...stack(s)]];
          }),
        ),
        others.length > 0 &&
          [
            "## Other configs",
            "The ranked models' other configs that ran every suite. Possible ranks, Beats and Loses to are among the same model's configs, the one in the table above included.",
            table(
              RANK_COLUMNS,
              others.flatMap((s) => {
                const range = ranks.configs.get(s.row.rowId);
                return range === undefined ? [] : [[`${rankText(range)} of ${range.field}`, String(range.wins), String(range.losses), ...stack(s)]];
              }),
            ),
          ].join("\n\n"),
        incomplete.length > 0 &&
          [
            "## Not ranked: missing suites",
            "Configs that have not run every suite. The partial pass rate, core and stretch cover only the suites run, so they do not compare with the rates above.",
            table(
              [...STACK_COLUMNS, "Partial pass rate", "Core", "Stretch", "Evidence", "Suites run"],
              incomplete.map((s) => [...stack(s), `${s.challenges[0]} of ${s.challenges[1]}`]),
            ),
          ].join("\n\n"),
        `Challenges: ${ds.challengeSet.map((c) => `[${c.id}](${links.challenge(c.id)})`).join(", ")}.`,
        `Release notes: ${links.release}${hasErrata ? ` · Errata: ${links.errata}` : ""}`,
      ),
    );

    for (const s of listed) {
      const row = s.row;
      const model = ranks.models.get(row.rowId);
      const own = ranks.configs.get(row.rowId);
      const lead = leads.find((l) => l.row.modelKey === row.modelKey);
      const rate = s.complete
        ? `Pass rate ${rateCI(s)}${s.ci === null ? "" : " (95% CI)"}`
        : `Partial pass rate ${rateCI(s)} over the ${s.challenges[0]} of ${s.challenges[1]} suites run; not ranked until every suite is run`;
      const standings = [
        ...(model === undefined
          ? []
          : [`Possible ranks ${rankText(model)} of ${model.field} models; clearly beats ${model.wins}, clearly loses to ${model.losses}`]),
        ...(own === undefined || own.field === 1 ? [] : [`Possible ranks ${rankText(own)} of ${own.field} configs of this model`]),
        ...(s.complete && model === undefined && lead !== undefined
          ? [`This model is ranked by [${lead.row.configId}](${links.config(keyOf(lead))})`]
          : []),
      ];
      const ev = evidence(s, ALL);
      const hw = ds.hardware[row.hardwareId];
      const [, ...otherMachines] = machinesOf(row);
      const weights = row.variant.weights;
      const p = row.provenance;
      const all = ds.challengeSet.flatMap((c) => {
        const cell = row.cells[c.id];
        return cell === undefined ? [] : [{ c, cell, cs: scopeRow(row, { items: "all", challenges: [c.id] }) }];
      });
      const cells = all.filter((x) => x.cell.side !== true);
      const sides = all.filter((x) => x.cell.side === true);
      out.set(
        `${dir}/configs/${keyOf(s)}.md`,
        page(
          `# ${row.configId}: ${ds.dataset.title}`,
          `> ${row.modelName} on ${row.runtime}${row.quant === null ? "" : ` ${row.quant}`}, ${machinesOf(row).map((id) => hardwareLabel(ds, id)).join(" and ")}. ${[rate, ...standings].join(". ")}. ${cite}`,
          [
            "## Config",
            `- Model: ${row.modelName} (\`${row.artifact}\`)`,
            `- Runtime: ${row.runtime}; versions: ${p.runtimeVersions.join(", ") || "not recorded"}`,
            `- Quant: ${row.quant ?? "—"}; temperature ${row.temperature}`,
            ...(row.variantLabel === "" ? [] : [`- Variant (what sets it apart from the model's other rows): ${row.variantLabel}`]),
            `- Config hash: \`${row.configHash}\` (covers weights, chat template, system prompt and sampler settings)`,
            `- Weights digest: ${weights === undefined ? "not shown in the snapshot; the config hash covers it" : `\`${weights}\` (prefix)`}`,
            `- Hardware${otherMachines.length === 0 ? "" : " behind the wall time, speed and memory"}: ${hw === undefined ? row.hardwareId : `${hw.cpu} (${hw.cpuCores} CPU cores${hw.gpuCores === undefined ? "" : `, ${hw.gpuCores} GPU cores`}), ${hw.memoryGb} GB, ${hw.os}`} (\`${row.hardwareId}\`)`,
            ...(otherMachines.length === 0 ? [] : [`- Also run on: ${otherMachines.map((id) => `${hardwareLabel(ds, id)} (\`${id}\`)`).join(", ")}`]),
            `- Harness commits: ${p.gitShas.map((g) => `\`${g}\``).join(", ") || "not recorded"}`,
            `- Samples per item: ${p.samples === null ? "not recorded" : p.samples[0] === p.samples[1] ? p.samples[0] : `${p.samples[0]}–${p.samples[1]}`}${ev === null ? "" : " per run"}; submitters: ${p.submitters.join(", ")}`,
            `- Executed: ${row.freshness.executedFrom ?? "?"} – ${row.freshness.executedTo ?? "?"}`,
          ].join("\n"),
          ev !== null && evidenceSection(s, ev, ds),
          [
            "## Score",
            `- ${rate}`,
            `- Items passed: ${formatCount(s.passed)}/${row.completeness.items[0]} of the items run; core ${itemRate(row, "core")}, stretch ${itemRate(row, "stretch")}`,
            ...standings.map((t) => `- ${t}`),
            `- Leaderboard: ${links.leaderboard}`,
            `- Completeness: ${row.completeness.state}; challenges ${row.completeness.challenges.join("/")}, items ${row.completeness.items.join("/")}`,
            `- Failures (sample lines${ev === null ? "" : ", mean per run"}): ${sumFailures(cells.map((x) => x.cell))}`,
          ].join("\n"),
          s.cost === null
            ? "## Cost\n\nNo cost recorded."
            : [
                "## Cost",
                `${costSource(s, ds)}; they describe that machine and runtime, not the model alone.${ev === null ? "" : " Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine."}`,
                "",
                `- Generation tokens: ${s.cost.tokens.toFixed(0)} total, ${s.tokensPerItem?.toFixed(0) ?? "—"} per item`,
                `- Wall time: ${s.cost.wallSec === null ? "—" : `${s.cost.wallSec.toFixed(0)} s total, ${s.wallPerItem?.toFixed(1) ?? "—"} s per item`}`,
                `- Generation speed: ${formatMeasured(s.cost.genTps, 1)} tok/s`,
                `- Peak memory: ${formatMeasured(s.cost.peakMemoryGb, 1)} GB`,
              ].join("\n"),
          "## Challenges",
          table(
            ["Challenge", "Status", "Passed / items", "Pass rate ± 95% CI", "Gen tokens", "Wall s", "tok/s", "Peak GB"],
            cells.map(({ c, cell, cs }) => [
              `[${c.id}](${links.challenge(c.id)})`,
              cell.status,
              passedItems(cell),
              rateCI(cs),
              cell.cost === null ? "—" : cell.cost.tokens.toFixed(0),
              cell.cost?.wallSec?.toFixed(0) ?? "—",
              cell.cost === null ? "—" : formatMeasured(cell.cost.genTps, 1),
              cell.cost === null ? "—" : formatMeasured(cell.cost.peakMemoryGb, 1),
            ]),
          ),
          cells.some((x) => x.cell.abstention !== undefined) &&
            `Closed-book: ${cells
              .filter((x) => x.cell.abstention !== undefined)
              .map(({ c, cell }) => {
                const [knows, makes] = closedBook(cell);
                return `${c.id} knows it ${knows}, makes it up ${makes}`;
              })
              .join("; ")}. ${CLOSED_BOOK_NOTE}`,
          sides.length > 0 &&
            [
              "## Side results",
              SIDE_NOTE,
              table(
                ["Challenge", ...SIDE_COLUMNS],
                sides.map(({ c, cell }) => [`[${c.id}](${links.challenge(c.id)})`, ...sideColumns(cell)]),
              ),
            ].join("\n\n"),
        ),
      );
    }

    for (const c of ds.challengeSet) {
      const rows = sortRows(
        ds.rows.map((r) => scopeRow(r, { items: "all", challenges: [c.id] })).filter((s) => s.items > 0),
        "score",
      );
      const families = new Set(ds.rows.flatMap((r) => Object.keys(r.cells[c.id]?.families ?? {})));
      const side = ds.rows.some((r) => r.cells[c.id]?.side === true);
      const closed = ds.rows.some((r) => r.cells[c.id]?.abstention !== undefined);
      const configLink = (r: Row) => {
        const s = listed.find((x) => x.row.rowId === r.rowId);
        return s === undefined ? r.configId : `[${r.configId}](${links.config(keyOf(s))})`;
      };
      const scopes = Object.entries(c.scopes).map(([k, n]) => `${k} ${n}`);
      out.set(
        `${dir}/challenges/${c.id}.md`,
        page(
          `# Challenge ${c.id}: ${ds.dataset.title}`,
          `> ${c.items} items (${scopes.join(", ")}) in ${families.size} families; version ${c.version}, content hash \`${c.hash}\`. ${cite}`,
          `What it measures: the items themselves, with prompts, answer keys and scorers, are public in [${c.id}.yaml](${yaml(c.id)}). An item passes only at a score of exactly 1. ${side ? SIDE_NOTE : "Families group items that share a scenario; the interval below clusters on them."}${closed ? ` ${CLOSED_BOOK_NOTE}` : ""}`,
          side
            ? table(
                ["Config", "Model", ...SIDE_COLUMNS],
                ds.rows.flatMap((r) => {
                  const cell = r.cells[c.id];
                  return cell === undefined ? [] : [[configLink(r), r.modelName, ...sideColumns(cell)]];
                }),
              )
            : table(
                ["Config", "Model", "Status", "Passed / items", "Pass rate ± 95% CI", ...(closed ? ["Knows it", "Makes it up"] : [])],
                rows.map((s) => {
                  const cell = s.row.cells[c.id] as Cell;
                  return [
                    configLink(s.row),
                    s.row.modelName,
                    cell.status,
                    passedItems(cell),
                    rateCI(s),
                    ...(closed ? closedBook(cell) : []),
                  ];
                }),
              ),
          `Leaderboard: ${links.leaderboard}`,
        ),
      );
    }

    const rf = ds.releaseFile;
    const releaseEntries = index.filter((e) => e.release === release);
    out.set(
      `${dir}/release.md`,
      page(
        `# Release notes: ${releaseHeading(release)}`,
        [
          `- Release: \`${rf.release}\`${rf.label === undefined ? "" : ` (${rf.label})`}`,
          ...(rf.date === undefined ? [] : [`- Date: ${rf.date}`]),
          ...(rf.committedAt === undefined ? [] : [`- Committed: ${rf.committedAt}`]),
          ...(rf.closed === undefined ? [] : [`- Closed at eval version: ${rf.closed}`]),
          `- Commitment: ${rf.commitment === undefined ? (release === "draft" ? "none; the pre-release is uncommitted and its items may still change" : "none recorded") : `\`${rf.commitment}\``}`,
          `- Errata: ${hasErrata ? links.errata : "none"}`,
        ].join("\n"),
        `## ${ds.challengeSet.length} challenges, ${ds.challengeSet.reduce((n, c) => n + c.items, 0)} items`,
        ds.challengeSet.map((c) => `- [${c.id}](${links.challenge(c.id)}) v${c.version}: ${c.items} items`).join("\n"),
        "## Snapshots to cite",
        releaseEntries
          .map(
            (e) =>
              `- ${e.title}${e.evalVersion === null ? "" : `, eval ${e.evalVersion}`}${e === releaseEntries.find((x) => x.dataset === e.dataset) ? " (current)" : " (earlier)"}: \`${e.digest}\``,
          )
          .join("\n"),
        "## Verify",
        `\`./bench release verify ${release}\` (in the [harness repo](${REPO_URL})) re-derives every published prompt and scorer blob of the release and checks its challenge files against its release file. A snapshot digest identifies exactly the rows shown; rebuilding a snapshot also needs the execution bundles, which are not published.`,
      ),
    );

    if (hasErrata)
      out.set(
        `${dir}/errata.md`,
        page(
          `# Errata: ${releaseHeading(release)}`,
          `> A released item changes only through a published erratum; each states the recorded scores it changed. Process: [ERRATA-PROCESS.md](${DOCS}/ERRATA-PROCESS.md). ${cite}`,
          ...ds.dataset.errata.map((e) =>
            [
              `## ${e.id} (${e.date}): ${e.kind}`,
              "",
              e.description,
              "",
              `- Scores changed: ${e.scoresChanged.lines} recorded lines across ${e.scoresChanged.configs} configs${e.scorerChange ? "; scorer change" : ""}`,
              `- Release status: ${e.releaseStatus}${e.releasedIn === undefined ? "" : ` (released in ${e.releasedIn})`}`,
              `- Items: ${e.items.map((i) => `\`${i}\``).join(", ")}`,
            ].join("\n"),
          ),
        ),
      );
  }

  out.set(
    "llms/methodology.md",
    page(
      "# Methodology",
      "> How the pass rates, intervals and ranks on these pages are computed. The repository docs are authoritative; this page summarizes them.",
      `- **Items and scorers.** Each challenge is a set of items with a deterministic scorer: exact match on a marked answer, constraint checks, JSON or tool-call matching, or code run against tests in a sandbox. There is no LLM judge. Items and prompts are public. [SCORING.md](${DOCS}/SCORING.md)`,
      `- **Pass rule.** An item passes only at a score of exactly 1. Partial credit (including the 0.75 for a correct answer in the wrong format) is recorded for diagnosis but counts as a fail. Errors, timeouts and malformed output are failures and are never filtered out. A resampled item counts once, at the share of its samples that passed. [§ Per-execution score vs pass rate](${DOCS}/SCORING.md#per-execution-score-vs-pass-rate)`,
      `- **Pass rate.** A config's pass rate is the weighted mean of its per-challenge pass rates, Σ w·passed/items over Σ w across every headline challenge of the dataset's set (weights from the challenge files, default 1; the alpha set keeps its item-weighted rate, passed items over every item). A cell averages every accepted complete run of its config, from any contributor, machine or runtime version. Accepted means listed in the dataset. Each run counts equally, and a failed answer stays a failure in its run. Incomplete runs never count. The alpha set does not average runs: from all completed attempts it keeps one result per item sample, the latest, and an errored one only when there is no other. [§ The pass-rate formula](${DOCS}/SCORING.md#the-pass-rate-formula), [§ Repeat runs](${DOCS}/SCORING.md#repeat-runs)`,
      `- **Missing suites.** A config that has not run every challenge has no interval and no rank. These pages show its partial pass rate, the same mean over only the challenges it ran, in a list of its own. A snapshot's \`passRate\` field counts each missing challenge as 0.`,
      `- **Intervals.** Items sharing a scenario are correlated, so the sampling unit is the item family. The 95% interval is the cluster-robust (CR1) standard error of the pass rate over families (each item scaled by its challenge's weight over its item count), times the Student-t critical value with (families − 1) degrees of freedom; none is given below 5 families or for a config with missing suites. [§ Uncertainty and statistical ties](${DOCS}/SCORING.md#uncertainty-and-statistical-ties)`,
      datasets.length > 0 &&
        `- **Possible ranks.** ${RANGES_NOTE} A model is ranked by its best config that ran every suite; its other such configs are ranked among themselves the same way. [§ Ranges of possible ranks](${DOCS}/SCORING.md#ranges-of-possible-ranks)`,
      datasets.length > 0 &&
        `- **Evidence.** How many times each suite was run and whether the results agree. \`1 run\`: nothing to compare yet. \`agree\`: no two runs differ by more than chance explains, or too few answers changed between them to test. \`disagree\`: two runs differ by more than chance explains. \`confirmed\`: at least ${CONFIRMED_RUNS} runs of every headline suite, which agree and have no server errors. A range such as \`1–2 runs\` means some suites were run more often than others, and the label counts the contributors when there are several. Runs on every machine and runtime version are compared, so a difference between those shows as disagreement. [§ Agreement between runs](${DOCS}/SCORING.md#agreement-between-runs)`,
      `- **Scope.** Items are core (short, practical work) or stretch (solver-backed multi-step reasoning); the core and stretch columns are the pass rate over each. [§ Scope](${DOCS}/SCORING.md#scope)`,
      `- **What a row is.** A row is one config (model weights, runtime, quant, chat template, system prompt, sampler settings), whoever ran it and on whatever machine; on the alpha set, one config on one machine. Results describe a model on that stack, not the model in the abstract. Tokens are averaged over all the config's runs, like the score; wall time, speed and memory come from one machine, which the config's page names, and do not transfer to other hardware; the webapp's efficiency score is notional for the same reason and is not reproduced here.`,
      `- **Releases and errata.** A release is a frozen item set; the draft (pre-release) may still change. Released items change only through published errata that state the scores they changed. [ERRATA-PROCESS.md](${DOCS}/ERRATA-PROCESS.md), [ARCHITECTURE.md § Vocabulary](${DOCS}/ARCHITECTURE.md#vocabulary)`,
      `- **Provenance.** Every page cites the snapshot digest it was built from; the snapshots are published at ${dataOrigin}snapshots/ (\`index.json\` lists them) and these pages rebuild from them byte for byte. [ARCHIVE-FORMAT.md § Snapshots](${DOCS}/ARCHIVE-FORMAT.md#snapshots)`,
    ),
  );

  out.set(
    "llms/sources.md",
    page(
      "# Item sources",
      "> Public datasets whose real items the suites are built from. Items are vendored with attribution; licences are as stated by each source.",
      CREDITS.map((c) => `- [${c.name}](${c.url}): licence ${c.license}; suites ${c.suites.join(", ")}; ${c.attribution}.`).join("\n"),
    ),
  );

  // By profile: two machines can share a label, and alpha shortens the id of a machine the draft names in full.
  const machineLabels = new Map<string, string>();
  for (const { ds } of datasets)
    for (const [id, p] of Object.entries(ds.hardware))
      machineLabels.set(JSON.stringify([p.cpu, p.cpuCores, p.gpu, p.gpuCores, p.gpuMemoryGb, p.memoryGb, p.os]), hardwareLabel(ds, id));
  const machines = [...machineLabels.values()];
  const llms = page(
    "# Local LLM benchmark",
    `> Local language models benchmarked on ${machines.length > 1 ? `${machines.length} machines` : "one workstation"} (${machines.join("; ")}) on bounded, checkable text work: code, math and finance, logic, extraction, instruction constraints, tool calls. Every item has a deterministic scorer; there is no LLM judge. Each result describes a model on a stack (runtime, quant, chat template, sampler settings); one that ran every suite has a 95% interval.`,
    [
      "Notes:",
      "",
      "- Pages are markdown and quote snapshot digests; cite a digest with any number you reuse.",
      "- A failed item counts as a fail. A config that has not run every suite is not ranked, and its partial pass rate covers only the suites it ran.",
      ...(datasets.length === 0 ? [] : [`- ${RANGES_NOTE} Quote the range, not a single rank.`]),
      "- The pre-release (draft) set is newest and largest but may still change; the alpha challenge set is archival.",
      `- The same data, interactive, needs JavaScript: ${siteUrl}`,
    ].join("\n"),
    ...datasets.map(({ ds, entry }) => {
      const dir = `llms/${ds.dataset.label}`;
      return [
        `## ${ds.dataset.title}`,
        "",
        `- [Leaderboard](${url(`${dir}/leaderboard.md`)}): ${entry.rows} configs with pass rates and 95% intervals, and the possible ranks of each model; links to each config's page`,
        `- [Release notes](${url(`${dir}/release.md`)}): release facts, challenge list, snapshot digests`,
        ...(ds.dataset.errata.length === 0 ? [] : [`- [Errata](${url(`${dir}/errata.md`)}): ${ds.dataset.errata.length} errata with the scores each changed`]),
        ...ds.challengeSet.map((c) => `- [Challenge ${c.id}](${url(`${dir}/challenges/${c.id}.md`)}): ${c.items} items, per-config results`),
      ].join("\n");
    }),
    ["## Methodology", "", `- [Methodology](${url("llms/methodology.md")}): pass rule, pass rate, intervals${datasets.length === 0 ? "" : ", possible ranks, run evidence"}`].join("\n"),
    ["## Item sources", "", `- [Item sources](${url("llms/sources.md")}): datasets the suites draw on, with licences`].join("\n"),
  );
  out.set("llms.txt", llms);
  return out;
};
