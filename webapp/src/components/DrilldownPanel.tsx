import { Fragment, useState } from "react";
import styles from "./DrilldownPanel.module.css";
import { changedCellTitle } from "../lib/errata";
import { RefusalPanel } from "./RefusalPanel";
import { RunSpread } from "./RunSpread";
import { scoreBand } from "../lib/constants";
import { describeScorer } from "../lib/describe-scorer";
import { attemptsOf, CHANGED_SHOWN, changedSuites, disagreement, evidence, type RunPass, runPasses, runSource, serverErrors } from "../lib/evidence";
import { formatCount, formatItemTiming, formatWallTime } from "../lib/format";
import { cellScoreSum, meanScore, type Scope, scopedCounts, type ScopedRow, scopeRate, type Standing } from "../lib/model";
import { costSource, rankText } from "../lib/ranking-list";
import { type CellStatus, hardwareLabel, machinesOf, type RowsDataset } from "../lib/rows";
import { useAttemptDetail } from "../lib/use-attempt-detail";
import { frozenSpan, LABEL_HELP, rowWeights, TIMING_LABELS, TIMING_NOTE, timingTotals } from "../lib/timing";
import type { Timing, WeightsSource } from "../lib/timing";
import { variantLine } from "../lib/variant-line";

interface Props {
  r: ScopedRow;
  /** Every row of the same model that passes the filters. */
  runs: ScopedRow[];
  dataset: RowsDataset;
  scope: Scope;
  standing: Standing;
  /** Cells an erratum changed since `<release>.0` (lib/errata changedCells). */
  changed: Map<string, string[]>;
  attemptId: string | undefined;
  onSelectAttempt: (id: string | undefined) => void;
}

const STATUS: Record<CellStatus, string> = {
  scored: "scored",
  stale_hash: "stale hash",
  interrupted: "interrupted",
  not_run: "not run",
};

const pct = (f: number, d = 1) => `${(f * 100).toFixed(d)}%`;
const rate = (f: number | null) => (f === null ? "—" : pct(f, 0));
const day = (iso: string | null) => (iso === null ? "?" : iso.slice(0, 10));
const span = (from: string | null, to: string | null) =>
  from === null ? "—" : day(from) === day(to) ? day(from) : `${day(from)} – ${day(to)}`;
const list = (xs: string[]) => (xs.length === 0 ? "—" : xs.join(", "));

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className={styles.debugStat}>
      <span className={styles.debugStatLabel}>{label}</span>
      <span className={styles.debugStatValue}>{value}</span>
    </div>
  );
}

/** Abbreviated hashes, each with the full one in its title. */
function GitShas({ shas }: { shas: string[] }) {
  if (shas.length === 0) return <>—</>;
  return shas.map((sha, i) => (
    <Fragment key={sha}>
      {i > 0 && ", "}
      <span title={sha}>{sha.slice(0, 7)}</span>
    </Fragment>
  ));
}

const labelClass = (l: (typeof TIMING_LABELS)[number]) => styles[`t_${l}`];

const range = (r: [string, string] | null) => (r === null ? "unknown" : r[0] === r[1] ? r[0] : `${r[0]} – ${r[1]}`);

/** Row-level timing bar and text; null when the snapshot has no timing for the row. */
function TimingSummary({ timing, rowId, challenges }: { timing: Timing; rowId: string; challenges: string[] }) {
  const t = timingTotals(timing, rowId, challenges);
  if (t === null || t.total === 0) return null;
  const shown = TIMING_LABELS.filter((l) => t.counts[l] > 0);
  return (
    <div className={styles.timing} title={shown.map((l) => `${l}: ${LABEL_HELP[l]}`).join("\n")}>
      <span className={styles.debugStatLabel}>Timing</span>
      <div className={styles.timingBar} aria-hidden="true">
        {shown.map((l) => (
          <span key={l} className={labelClass(l)} style={{ flexGrow: t.counts[l] }} />
        ))}
      </div>
      <span className={styles.timingText}>{shown.map((l) => `${l} ${pct(t.shares[l], 0)}`).join(" · ")}</span>
    </div>
  );
}

function WeightsDate({ w }: { w: WeightsSource | null }) {
  if (w === null) return <>unknown (no single publication date recorded)</>;
  return (
    <>
      {w.publishedAt === null ? "unknown" : day(w.publishedAt)}{" "}
      <a className={styles.timingNote} href={`https://huggingface.co/${w.repo}/tree/${w.revision}`} target="_blank" rel="noreferrer">
        {w.repo}@{w.revision.slice(0, 7)}
      </a>
    </>
  );
}

function TimingSection({ timing, rowId, ids }: { timing: Timing; rowId: string; ids: string[] }) {
  const per = timing.rows[rowId] ?? {};
  const shown = ids.filter((id) => per[id] !== undefined);
  if (shown.length === 0) return null;
  const weights = rowWeights(timing, rowId, shown);
  return (
    <details className={styles.timingSection}>
      <summary className={styles.thinkingSummary}>Evaluation timing</summary>
      <div className={styles.timingBody}>
        <div className={styles.timingNote}>{TIMING_NOTE}</div>
        <div className={styles.timingNote}>
          {TIMING_LABELS.map((l) => (
            <div key={l}>
              <span className={`${styles.swatch} ${labelClass(l)}`} /> {l}: {LABEL_HELP[l]}
            </div>
          ))}
        </div>
        {weights.length === 1 && (
          <div>
            Weights published: <WeightsDate w={weights[0]!} />
          </div>
        )}
        {shown.map((id) => {
          const c = per[id]!;
          return (
            <div key={id} className={styles.timingChallenge}>
              <span className={styles.challengeKey}>{id}</span>{" "}
              <span className={styles.timingNote}>
                {TIMING_LABELS.filter((l) => c.labels[l] > 0)
                  .map((l) => `${l} ${c.labels[l]}`)
                  .join(" · ")}
                {` · frozen ${range(frozenSpan(timing, id))}`}
              </span>
              {weights.length > 1 && (
                <div className={styles.timingNote}>
                  Weights published: <WeightsDate w={c.weights} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}

function RunLine({ name, source, p, suites }: { name: string; source: string[]; p: RunPass; suites: number }) {
  return (
    <li>
      {[name, ...source].join(" · ")} · <span className={styles.nowrap}>{span(p.from, p.to)}</span> · {list(p.runtimeVersions)} · {pct(p.rate)}
      {p.suites < suites && ` · ${p.suites} of ${suites} suites`}
    </li>
  );
}

/** The row's runs and whether they agree; nothing for a snapshot that lists no runs. */
function EvidenceSection({ r, scope, dataset }: { r: ScopedRow; scope: Scope; dataset: RowsDataset }) {
  const ev = evidence(r, scope);
  if (ev === null) return null;
  const { suites, passes } = runPasses(r, scope);
  const changed = changedSuites(r, scope).slice(0, CHANGED_SHOWN);
  const differ = disagreement(ev.agreement);
  const lost = serverErrors(ev.harnessErrors);
  return (
    <section className={styles.evidence}>
      <h3 className={styles.debugStatLabel}>
        Evidence · <span className={differ === null ? undefined : styles.disagree}>{ev.label}</span>
      </h3>
      {differ !== null && <p className={styles.disagree}>{differ}</p>}
      <ul className={styles.runList}>
        {passes.map((p, i) => (
          <RunLine key={i} name={`Run ${i + 1}`} source={runSource(p, r.row, dataset)} p={p} suites={suites} />
        ))}
      </ul>
      {lost !== null && <p>{lost}</p>}
      {changed.length > 0 && (
        <>
          <h4 className={styles.debugStatLabel}>Suites with the most changed answers</h4>
          <ul className={styles.runList}>
            {changed.map((s) => (
              <li key={s.id}>
                <span className={styles.challengeKey}>{s.id}</span>: {s.passes.map(formatCount).join(" → ")} of {s.items}, {s.changed} changed
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function DrilldownPanel({ r, runs, dataset, scope, standing, changed, attemptId, onSelectAttempt }: Props) {
  const { row } = r;
  // A shared URL with an attempt opens that attempt's challenge.
  const [openCell, setOpenCell] = useState<string | null>(
    () => Object.entries(row.cells).find(([, c]) => attemptId !== undefined && c.sourceAttempts.includes(attemptId))?.[0] ?? null,
  );
  const detail = useAttemptDetail(attemptId);
  const hw = dataset.hardware[row.hardwareId];
  const [, ...otherMachines] = machinesOf(row);
  const p = row.provenance;
  const ids = scope.challenges.length === 0 ? Object.keys(row.cells) : scope.challenges;
  const cells = ids.flatMap((id) => {
    const c = row.cells[id];
    return c === undefined || c.side === true || scopedCounts(c, scope)[0] === 0 ? [] : [[id, c] as const];
  });
  // Side cells sit outside the headline whatever the item scope: listed apart, never banded.
  const sides = ids.flatMap((id) => {
    const c = row.cells[id];
    return c?.side === true ? [[id, c] as const] : [];
  });

  const models = standing.models.get(row.rowId);
  const configs = standing.configs.get(row.rowId);
  const scopeSplit = (["core", "stretch"] as const).flatMap((items) => {
    const s = scopeRate(row, { items, challenges: scope.challenges });
    return s === null ? [] : [`${items} ${pct(s, 0)}`];
  });
  const failures = Object.entries(
    cells.reduce<Record<string, number>>((acc, [, c]) => {
      for (const [k, n] of Object.entries(c.failureKinds)) acc[k] = (acc[k] ?? 0) + n;
      return acc;
    }, {}),
  ).sort(([, a], [, b]) => b - a);
  const nearMiss = cells.reduce((s, [, c]) => s + c.nearMissCredit, 0);
  // Like the pass rate shown: over the suites that ran, never zeros for missing ones.
  const mean = meanScore(
    cells.flatMap(([, c]) => (c.status === "scored" ? [c] : [])),
    scope,
  );
  const spanDays =
    row.freshness.executedFrom === null || row.freshness.executedTo === null
      ? 0
      : (Date.parse(row.freshness.executedTo) - Date.parse(row.freshness.executedFrom)) / 86_400_000;
  const mixedWhy = [
    ...(p.runtimeVersions.length > 1 ? ["several runtime builds"] : []),
    ...(p.gitShas.length > 1 ? ["several git shas"] : []),
    ...(spanDays > 7 ? [`executed over ${Math.round(spanDays)} days`] : []),
  ];

  return (
    <div className={styles.panel}>
      <div className={styles.title}>{row.modelName}</div>
      <RunSpread rows={runs} scope={scope} />
      <div className={styles.summaryPanel}>
        <div className={styles.subtitle}>Selected config · {variantLine(row, dataset)}</div>

        <div className={styles.debugGroup}>
          {r.complete ? (
            <Stat
              label="Pass rate"
              value={
                <span style={{ color: "var(--band)" }} data-band={scoreBand(r.score)}>
                  {pct(r.score)}
                  {r.ci !== null && ` ± ${(r.ci * 100).toFixed(1)}`}
                </span>
              }
            />
          ) : (
            <Stat
              label="Partial pass rate"
              value={`${r.running === null ? "—" : pct(r.running)} · ${r.challenges[0]} of ${r.challenges[1]} suites`}
            />
          )}
          <Stat
            label="Mean score"
            value={
              mean === null ? (
                "—"
              ) : (
                <span style={{ color: "var(--band)" }} data-band={scoreBand(mean)} title="Mean item score, partial credit included">
                  {pct(mean)}
                </span>
              )
            }
          />
          {models !== undefined && (
            <>
              <Stat label="Possible ranks" value={`${rankText(models)} of ${models.field} models`} />
              <Stat label="Against other models" value={`Clearly beats ${models.wins} · clearly loses to ${models.losses}`} />
            </>
          )}
          {configs !== undefined && configs.field > 1 && (
            <Stat label="Within this model" value={`${rankText(configs)} of ${configs.field} configs`} />
          )}
          {r.efficiency !== null && r.tokensPerItem !== null && (
            <Stat label="Efficiency" value={`${(r.efficiency * 100).toFixed(0)} · ${r.tokensPerItem.toFixed(0)} tokens/item`} />
          )}
          <Stat label="Items passed" value={`${formatCount(r.passed)}/${r.items}`} />
          {scopeSplit.length > 0 && <Stat label="Scope" value={scopeSplit.join(" · ")} />}
          {nearMiss > 0 && <Stat label="Near-miss credit" value={formatCount(nearMiss)} />}
        </div>
        <EvidenceSection r={r} scope={scope} dataset={dataset} />
        {failures.length > 0 && (
          <div className={styles.debugTally}>
            <span className={styles.debugStatLabel}>Failures</span>
            {failures.map(([k, n]) => (
              <span key={k}>
                <span className={styles.debugTallyNum}>{formatCount(n)}</span> {k.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        )}

        <div className={styles.debugGroup}>
          <Stat label="Artifact" value={row.artifact} />
          <Stat label="Config" value={`${row.configId} · ${row.configHash}`} />
          {row.variantLabel !== "" && <Stat label="Differs from siblings" value={row.variantLabel} />}
          <Stat
            label="Hardware"
            value={
              hw === undefined
                ? row.hardwareId
                : `${hw.cpu} · ${hw.cpuCores} cores${hw.gpuCores === undefined ? "" : ` · ${hw.gpuCores} GPU cores`} · ${hw.memoryGb} GB · ${hw.os}`
            }
          />
          {otherMachines.length > 0 && (
            <>
              <Stat label="Also run on" value={list(otherMachines.map((id) => hardwareLabel(dataset, id)))} />
              <Stat label="Measurements" value={costSource(r, dataset)} />
            </>
          )}
          <Stat label={p.submitters.length > 1 ? "Contributors" : "Contributor"} value={list(p.submitters)} />
        </div>
        {dataset.timing && (
          <TimingSummary timing={dataset.timing} rowId={row.rowId} challenges={ids} />
        )}

        <div className={styles.debugGroup}>
          <Stat label="Executed" value={<span className={styles.nowrap}>{span(row.freshness.executedFrom, row.freshness.executedTo)}</span>} />
          <Stat label="Runtime" value={list(p.runtimeVersions)} />
          <Stat label="Git sha" value={<GitShas shas={p.gitShas} />} />
          <Stat label="Samples / item" value={p.samples === null ? "—" : p.samples[0] === p.samples[1] ? String(p.samples[0]) : `${p.samples[0]}–${p.samples[1]}`} />
          {(p.reasoningWhileOff ?? 0) > 0 && (
            <Stat label="Reasoning while off" value={`${p.reasoningWhileOff} executions carry a reasoning body`} />
          )}
          {p.restamped > 0 && <Stat label="Re-stamped cells" value={String(p.restamped)} />}
          {mixedWhy.length > 0 && <Stat label="Mixed" value={mixedWhy.join(" · ")} />}
        </div>
      </div>
      {dataset.timing && (
        <TimingSection timing={dataset.timing} rowId={row.rowId} ids={cells.map(([id]) => id)} />
      )}

      {[...cells, ...sides].map(([id, c], idx) => {
        const side = c.side === true;
        const [n, y] = scopedCounts(c, scope);
        const attempts = attemptsOf(c);
        const scored = c.status === "scored";
        // A suite that never ran has no result; its zeros would read as one.
        const sum = scored ? cellScoreSum(c, scope) : undefined;
        const open = openCell === id;
        const errata = changed.get(id);
        return (
          <div key={id}>
            {side && idx === cells.length && (
              <div className={styles.sideHeading}>Side results · outside the pass rate</div>
            )}
            <button
              type="button"
              className={`${styles.challengeRow}${scored ? "" : ` ${styles.challengeRowMissing}`}`}
              onClick={() => {
                if (!scored) return;
                setOpenCell(open ? null : id);
                // Opening a challenge loads its newest run's items (its first attempt's when it lists no runs) straight away.
                onSelectAttempt(open ? undefined : attempts[0]?.id);
              }}
              aria-expanded={scored ? open : undefined}
            >
              <span className={styles.challengeKey}>
                {id}
                {errata !== undefined && (
                  <span className={styles.erratumMark} title={changedCellTitle(errata, dataset.dataset.release ?? "")}>
                    {" "}
                    ✱
                  </span>
                )}
              </span>
              <span className={styles.challengeCoverage}>
                {scored
                  ? [
                      // A refusal label is not a pass: its count would publish the unvalidated rate.
                      c.labels === undefined ? `${formatCount(y)}/${n}` : `${n} items`,
                      span(c.executedFrom, c.executedTo),
                      `${c.samples?.[1] ?? 1}×`,
                      list(c.runtimeVersions),
                      ...(c.cost === null ? [] : [formatWallTime(c.cost.wallSec)]),
                    ].map((part, i) => (
                      // Counts and dates stay whole; only the gaps between parts break.
                      <span key={i} className={i === 3 ? undefined : styles.nowrap}>
                        {i > 0 && " · "}
                        {part}
                      </span>
                    ))
                  : STATUS[c.status]}
              </span>
              {!side && (
                <>
                <span
                  className={styles.challengeScore}
                  data-band={sum === undefined ? undefined : scoreBand(n === 0 ? 0 : sum / n)}
                  title={scored ? `Mean item score, partial credit included · pass rate ${pct(n === 0 ? 0 : y / n, 0)}` : undefined}
                >
                  {sum === undefined ? "—" : pct(n === 0 ? 0 : sum / n, 0)}
                </span>
                {c.abstention && (
                  <span
                    className={styles.closedBook}
                    title="Knows it: real items answered correctly. Makes it up: fabricated items given an answer instead of UNKNOWN."
                  >
                    {`knows ${rate(c.abstention.knowsIt)} · makes up ${rate(c.abstention.makesItUp)}`}
                  </span>
                )}
                </>
              )}
            </button>
            {open && c.labels !== undefined && <RefusalPanel rates={row.refusalRates} />}
            {open && (
              <div className={styles.attempts}>
                {/* Several attempts behind one cell: a switcher; otherwise just the items. */}
                {attempts.length > 1 &&
                  attempts.map((a) => (
                    <button
                      type="button"
                      key={a.id}
                      className={styles.attempt}
                      aria-pressed={a.id === attemptId}
                      onClick={() => onSelectAttempt(a.id)}
                    >
                      {a.label}
                    </button>
                  ))}
                {attemptId !== undefined && c.sourceAttempts.includes(attemptId) && (
                  <AttemptItems detail={detail} neutral={side} />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** `neutral`: a side cell's items, shown without score banding. */
function AttemptItems({ detail, neutral }: { detail: ReturnType<typeof useAttemptDetail>; neutral: boolean }) {
  if (detail.status === "loading") return <div className={styles.loading}>Loading…</div>;
  if (detail.status === "not-found") return <div className={styles.loading}>No item detail for this attempt.</div>;
  if (detail.status === "error") return <div className={styles.error}>Failed to load: {detail.message}</div>;
  if (detail.status !== "loaded") return null;
  return (
    <div className={styles.item}>
      <div className={styles.itemLabel}>System prompt</div>
      <div className={styles.itemText}>{detail.detail.system_prompt_text}</div>
      {detail.detail.items.map((it) => (
        <div key={it.item_id} className={styles.item}>
          <div className={styles.itemLabel}>
            {it.prompt_name} ·{" "}
            <span className={styles.itemScore} data-band={neutral ? undefined : scoreBand(it.score)}>
              score {it.score}
            </span>
            {it.samples !== undefined && ` · ${it.samples[0]}/${it.samples[1]} samples`}
          </div>
          {it.timing !== undefined && <div className={styles.itemLabel}>{formatItemTiming(it.timing)}</div>}
          <div className={styles.itemLabel}>Prompt</div>
          <div className={styles.itemText}>{it.prompt_text}</div>
          <div className={styles.itemLabel}>Output</div>
          <div className={`${styles.itemText} ${styles.scrollText}`}>{it.output}</div>
          <details className={styles.thinking}>
            <summary className={styles.thinkingSummary}>Thinking</summary>
            {it.reasoning !== null && it.reasoning !== "" ? (
              <div className={`${styles.itemText} ${styles.scrollText}`}>{it.reasoning}</div>
            ) : (
              <div className={styles.thinkingEmpty}>No thinking captured</div>
            )}
          </details>
          {it.error !== null && (
            <>
              <div className={styles.itemLabel}>Error</div>
              <div className={styles.itemText}>{it.error}</div>
            </>
          )}
          <div className={styles.itemLabel}>Scorer</div>
          {describeScorer(it.scorer, it.breakdown)}
        </div>
      ))}
    </div>
  );
}
