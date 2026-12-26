# Repeat Runs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Count every comparable run of a config, show each one, and flag configs whose runs disagree.

**Architecture:** The report picks a cell's eligible runs, builds one cell per run with the existing `buildCell`, and averages them. Each cell also carries its runs and how much its items varied between them. A shared function decides whether a config's runs agree, so the page and the markdown can recompute it for any scope.

**Tech Stack:** TypeScript, Effect (report only), React 19, Vitest. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-25-rank-ranges-and-repeat-runs-design.md`, sections 1 and 4, "Order of work" steps 3 and 4. Comparisons and verdicts (step 5) get their own plan.

## Global Constraints

- Work on branch `repeat-runs`. Never merge to `main`, push `gh-pages`, or change versions.
- Append-only commits. Stage files by name, never `git add -A` or `-u`.
- Alpha's rows are pinned by `rowsDigest` and must not change. Everything here applies to v4 rows only.
- **A cell with one eligible run keeps every existing field exactly as it is.** Only new fields may appear.
- Errors, timeouts included, count as failures. No run is left out because it errored.
- Runs are repeats of each other only with the same config digest, hardware, contributor, current prompts and setup.
- Setup: runtime version, context size, server flags, extra arguments and compute backend. Logging flags (`-lv N`) are ignored. A field one side didn't record matches anything.
- Runs disagree at 1%, corrected for the number of pairs compared.
- Confirmed: every headline suite, at least 3 eligible runs of each, no harness errors, and runs that agree.
- The branch includes `suite-memory` (#45) and `list-scroll` (#46), so it merges after them.
- Never write to `/Users/vcarl/workspace/testbench/llms/store` or touch the running eval queue. Task 6 is Carl's to start.

## Review Focus

- **Legacy copies listed as repeats** (35 draft cells): they must count once. (Task 1)
- **Runs with different sample counts:** each run counts equally, not each sample. (Task 2)
- **A second pass holding only a hard suite** (Caveling 2 Mini during its rerun): not a disagreement. (Task 3)
- **A single changed item:** too little evidence to call a disagreement. (Task 3)
- **An older snapshot without `runs`:** the page still opens. (Task 4)

---

### Task 1: Eligible runs

**Files:**
- Create: `src/report/cell-runs.ts`, `src/report/cell-runs.test.ts`

**Interfaces:**
- Consumes: `VerifiedBundle`, `BundleEnv` from `src/store/bundle.ts`.
- Produces:

```ts
export const sameSetup: (a: BundleEnv, b: BundleEnv) => boolean;
export interface EligibleRuns {
  /** Newest first; averaged into the cell. */
  readonly counted: ReadonlyArray<VerifiedBundle>;
  /** Complete, but another setup than the newest: shown, not averaged. */
  readonly otherSetup: ReadonlyArray<VerifiedBundle>;
}
/** `complete`: one row's complete bundles of one challenge. */
export const eligibleRuns: (complete: ReadonlyArray<VerifiedBundle>) => EligibleRuns;
```

- [ ] **Step 1: Write the failing tests**, building bundles with `src/store/__tests__/fixtures.ts`:

| Test | Expect |
|---|---|
| two separate runs | both counted, newest first |
| two bundles sharing one execution (same item, sample, `executedAt`, output) | the later-started one counted, the other dropped entirely |
| the same copies with equal `startedAt` | the lower digest counted |
| runtime versions b1 (older) and b2 (newer) | b2 counted, b1 in `otherSetup` |
| server flags `["--jinja"]` and `["--jinja", "-lv", "4"]` | both counted |
| one side without `serverFlags`, `ctxSize` or `compute` | both counted |
| context sizes 8192 and 65536 | the newer counted, the other in `otherSetup` |
| no bundles | both lists empty |

- [ ] **Step 2: Run them.** `npx vitest run src/report/cell-runs.test.ts` → FAIL, module not found.
- [ ] **Step 3: Implement.** Order is `run.startedAt` descending, then digest ascending, the rule `later` uses in `v4-rows.ts`; move `later` here and import it back. Remove copies before comparing setups. Every bundle is compared with the newest one, not with its neighbour.
- [ ] **Step 4: Run them.** Expected: PASS. Then `npm run typecheck && npm run lint`.
- [ ] **Step 5: Commit.** `feat(report): pick the comparable runs of a cell`

---

### Task 2: Average the runs

**Files:**
- Modify: `src/legacy/rows.ts` (`Cell`, `buildCell`), `src/report/v4-rows.ts`, `src/report/timing.ts`, and their tests
- Create: `src/report/average-cells.ts`, `src/report/average-cells.test.ts`

**Interfaces:**
- Consumes: `eligibleRuns` from Task 1.
- Produces, on v4 cells only:

```ts
export interface CellRun {
  readonly bundle: string;
  readonly startedAt: string;
  readonly runtimeVersion: string;
  readonly gitSha: string;
  /** False: another setup than the newest run, shown but not averaged. */
  readonly counted: boolean;
  readonly passed: number;
  readonly scopes: Counts;
  /** Executions with an error other than a timeout or a token limit. */
  readonly harnessErrors: number;
}
// on Cell:
readonly runs?: ReadonlyArray<CellRun>;            // newest first
readonly variation?: Record<string, { readonly variance: number; readonly changed: number }>; // by scope; absent with one counted run

export const averageCells: (cells: ReadonlyArray<Cell>) => Cell;
export const itemResults: (ch, byItemSample) => ReadonlyArray<{ readonly scope: Scope; readonly value: number }>;
```

- `itemResults` is factored out of `buildCell`: one value per logical item, its pass fraction in that run.
- `variance` is the sum over items of the sample variance of an item's results across counted runs. `changed` is how many items had different results.

- [ ] **Step 1: Write the failing tests** for `averageCells`:

| Field | Two runs | Expect |
|---|---|---|
| `passed` | 6 and 8 of 10 | 7 |
| `families`, `scopes`, `scopeFamilies` | `x: [4, 1]` and `x: [4, 3]` | `x: [4, 2]`; item counts never change |
| `nearMissCredit`, `scoreSum`, `abstention`, `labels`, `pairs`, `cost.tokens`, `cost.wallSec`, `cost.peakMemoryGb` | any | the mean |
| `cost.genTps` | 1000 tokens at 50/s, 3000 at 100/s | 80: total tokens over total decode time |
| `failureKinds`, `reasoningBodies` | `wrong: 3` and `wrong: 1` | the sum, 4: they count executions |
| `samples` | `[1, 1]` and `[3, 3]` | `[1, 3]`, with each run weighing the same in `passed` |
| dates, versions, SHAs, `sourceAttempts` | any | earliest and latest; the union, sorted |
| one cell | — | the same object back |

- [ ] **Step 2: Write the failing tests** in `v4-rows.test.ts`, through `buildSnapshot`:
  - two complete runs passing 1 and 2 of 2 items: `passed` is 1.5, `runs` has both newest first, `variation` is `{ core: { variance: 0.5, changed: 1 } }`;
  - a run on another runtime version: in `runs` with `counted: false`, and `passed` comes from the newest alone;
  - an execution with error `"HTTP 500"`: counts as failed and gives `harnessErrors: 1`; `thinking_truncated`, `context_exceeded` and a timeout give 0;
  - one complete run: every field except `runs` equals what the current code produces.

- [ ] **Step 3: Run them.** `npx vitest run src/report` → FAIL.
- [ ] **Step 4: Implement.** In `v4RowsOf`, build one cell per counted run and average them. A cell without a complete bundle stays `not_run`, without `runs`. Find how `chat-completion.ts` and `run-prompt.ts` record a timeout, and recognise that form in one shared predicate beside `MODEL_OUTCOME_ERRORS` in `src/store/store-index.ts`; run skip itself doesn't change. In `timingOf`, a cell with several bundles uses their weights date when all agree, else null. Check that `src/audit/headroom.ts` adds up samples across a cell's bundles, and fix it if it reads only one.
- [ ] **Step 5: Run them.** Expected: PASS.
- [ ] **Step 6: Check the real data.** Build the report into `/tmp` before and after (`--store` and `--legacy-root` pointing at the main checkout, read-only). Expected: alpha identical. On the draft, cells with one counted run are identical apart from `runs`; list every cell whose `passed` changed, with its runs. Expect about 21, most of them Nemotron Nano 8B's.
- [ ] **Step 7: Commit.** `feat(report): average a cell's comparable runs and record each one`

---

### Task 3: Agreement

**Files:**
- Create: `src/stats/agreement.ts`, `src/stats/agreement.test.ts`

**Interfaces:**
- Consumes: `tTwoSidedP` from `src/stats/student-t.ts`.
- Produces:

```ts
export interface RepeatedCell {
  readonly weight: number;
  readonly items: number;                 // in scope
  readonly passes: ReadonlyArray<number>; // counted runs, oldest first, in scope
  readonly variance: number;              // in scope; 0 with one run
  readonly changed: number;
}
export interface Agreement {
  /** Fewest and most counted runs over the cells. */
  readonly runs: readonly [number, number];
  readonly agree: boolean;
  /** The pair of passes that differs most beyond noise, as rates on the suites both hold; null with fewer than two passes. */
  readonly widest: { readonly a: number; readonly b: number; readonly suites: number } | null;
}
export const agreement: (cells: ReadonlyArray<RepeatedCell>) => Agreement;
```

- [ ] **Step 1: Write the failing tests**
  - **One run each:** `runs: [1, 1]`, `agree: true`, `widest: null`.
  - **Nemotron-like, disagrees:** the 15 suites in the fixture below, 21.4 against 28.7.
  - **Qwen4-like, agrees:** two passes at 89.4 and 89.0 over 24 suites, 48 changed items.
  - **Second pass holds one hard suite:** 24 suites with one run, `abstain` with 56 then 55 of 78 and 17 changed: agrees, and `widest.suites` is 1.
  - **One changed item in one 8-item suite:** agrees.
  - **Three passes, the third far off:** disagrees, and `widest` names the third.

Nemotron fixture, as weight, items, first pass, second pass, changed (variance is changed ÷ 2):

```ts
[[1,13,1,1,0],[1,10,3,5,2],[1,35,12,12,6],[2,26,4,5,1],[0.5,12,3,3,0],[2,26,4,7,5],[1,36,7,6,1],[0.5,12,7,8,3],
 [1,8,2,4,2],[1,13,3,4,1],[1,9,2,3,3],[2,29,0,1,1],[1,316,214,210,22],[1,12,0,1,1],[1,26,8,12,4]]
```

- [ ] **Step 2: Run them.** `npx vitest run src/stats/agreement.test.ts` → FAIL, module not found.
- [ ] **Step 3: Implement.** Pass `j` is each cell's `j`th run. For each pair of passes, over the cells holding both, the difference is `Σ w·(p_a − p_b)/n ÷ Σ w` and its noise is `√(2 Σ (w/n)²·variance) ÷ Σ w`. The p-value is Student's t with (changed items − 1) degrees of freedom. Pairs with fewer than 5 changed items are not tested. The threshold is 1% divided by the number of pairs tested. A cell with weight 0 or no items in scope is left out.
- [ ] **Step 4: Run them.** Expected: PASS. Then `npm run typecheck && npm run lint`.
- [ ] **Step 5: Commit.** `feat: test whether a config's runs agree`

---

### Task 4: Show the evidence

**Files:**
- Modify: `webapp/src/lib/rows.ts`, `webapp/src/lib/model.ts`, `webapp/src/components/ModelList.tsx`, `webapp/src/components/DrilldownPanel.tsx`, their CSS and tests

**Interfaces:**
- Consumes: `Cell.runs`, `Cell.variation` (Task 2), `agreement` (Task 3).
- Produces: `evidence(r: ScopedRow, scope: Scope): { agreement: Agreement; harnessErrors: number; confirmed: boolean; label: string } | null`, null for rows without `runs`.

Labels, exactly: `1 run`; `3 runs, agree`; `2 runs, disagree`; `1–2 runs, agree` when suites have different counts.

- [ ] **Step 1: Write the failing tests** for `evidence`: each label; confirmed only with every headline suite, 3 runs of each, agreement and no harness errors; scope changes which items count; null for alpha and for older snapshots.
- [ ] **Step 2: Run them.** `npx vitest run webapp/src/lib` → FAIL.
- [ ] **Step 3: Implement.** The table scrolls sideways, so the label gets its own `Evidence` column, after `Loses to` and before the cost columns. Widen the list's `min-width` to fit it. `disagree` uses the app's warning colour and the words, never colour alone. A confirmed row says `3 runs, confirmed`.
- [ ] **Step 4: Drilldown.** Add an Evidence section: each run's date, runtime version and rate over the suites it holds; the suites with the most changed items (`abstain: 60 → 66 of 78, 8 changed`); runs on another setup, labelled `not counted: different setup`. When runs disagree, say: `These runs differ by more than chance explains: 21.4% and 28.7% on the same 15 suites.` Harness errors read `4 answers failed with a server error`.
- [ ] **Step 5: Verify.** `npm test && npm --prefix webapp run build` → pass. Check the page at 1280 px and 390 px, with the draft and with alpha.
- [ ] **Step 6: Commit.** `feat(webapp): show a config's runs and whether they agree`

---

### Task 5: Agent-facing pages and docs

**Files:**
- Modify: `webapp/src/llms/render.ts` and its test, `docs/SCORING.md`, `docs/ARCHIVE-FORMAT.md`, `docs/ARCHITECTURE.md`, `docs/GUARANTEES.md`, `CLAUDE.md`, `docs/DEPLOY.md`

- [ ] **Step 1: Write the failing tests:** the leaderboard has an `Evidence` column using Task 4's labels, and a config page lists its runs and any disagreement.
- [ ] **Step 2: Implement** with `evidence`.
- [ ] **Step 3: Update the docs**, present tense and no history. The rule "nothing is pooled across runs" becomes, in `SCORING.md`, `ARCHIVE-FORMAT.md`, `GUARANTEES.md` and the "Complete runs only" line in `CLAUDE.md`:

> A cell averages its comparable complete runs: the same config, machine, contributor, prompts and setup. Each run counts equally, and a failed answer stays a failure in its run. Incomplete runs never count.

  Also document the setup rule, copies, `runs`, `variation`, agreement, and what "confirmed" means.
- [ ] **Step 4: Verify.** `npm test && npm run typecheck && npm run lint && npm --prefix webapp run build` → pass. `grep -rn "pooled" docs CLAUDE.md` shows only the legacy rule.
- [ ] **Step 5: Commit.** `feat: publish run evidence in the agent-facing pages and docs`

---

### Task 6: Bring in the reruns (Carl starts this)

The reruns sit in `store/reruns/2026-12-25`, a separate store the report doesn't read. This changes published scores, so it happens only when Carl says so, and only for configs whose rerun is complete.

- [ ] **Step 1:** List each config's rerun suites and stop if any is missing.
- [ ] **Step 2:** Copy those bundles and their score logs into `store/bundles` and `store/scores`. Names are content digests, so nothing is overwritten; stop if a name already exists.
- [ ] **Step 3:** `./bench dataset add draft <digests>`, then `./bench score --dataset draft`, and commit `datasets/draft.yaml` in its own pull request.
- [ ] **Step 4:** Report each config's score and rank range before and after. Expected for Qwen4 35B: 89.4 → 89.2, `2 runs, agree`.
