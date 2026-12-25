# Rank Ranges Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace tiers with ranges of possible ranks, computed by one statistics module that the report and the webapp share.

**Architecture:** The cluster statistics move from `webapp/src/lib/stats.ts` and `src/legacy/rows.ts` into `src/stats/`, which has no Effect or Node imports. A new `rankRanges` compares every pair in a field with a Holm correction. The webapp and the agent-facing markdown show its result; tiers and the `†` placement are deleted.

**Tech Stack:** TypeScript, React 19, Vitest. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-25-rank-ranges-and-repeat-runs-design.md`, "Order of work" steps 1 and 2. Steps 3 to 5 (recorded runs, averaging, comparisons) get their own plans. The Evidence column needs recorded runs, so it is not in this plan.

## Global Constraints

- Work in a new worktree on branch `rank-ranges` from `main`. Never merge to `main`, push `gh-pages`, or change versions.
- Append-only commits. Stage files by name, never `git add -A` or `-u`.
- Alpha's rows are pinned by `rowsDigest`. No task may change a snapshot row.
- Holm's correction at 5%, two-sided p-values from Student's t with (shared clusters − 1) degrees of freedom.
- Fewer than 5 shared clusters: the pair is never clearly different.
- The field is computed before row filters and zoom, after scope.
- The main field has one row per model. A model's configs form a second field with its own correction.
- Never describe the rank bar as run-to-run consistency.
- `src/` code passes `npm run typecheck` and `npm run lint`.

## Review Focus

- **Float noise:** two configs with equal results can differ by about 1e-17. They must not count as clearly different. (Task 2)
- **A narrow scope with fewer than 5 families:** every range must be the whole field, not an error. (Task 2)
- **A filter hides a model's representative:** the config shown instead must not borrow its range. (Task 3)
- **A model whose best score comes from an incomplete config:** its complete config must represent it. (Task 3)
- **An unranked dataset:** no ranges anywhere, including the drilldown and markdown. (Tasks 3 and 5)

---

### Task 1: Shared cluster statistics

**Files:**
- Create: `src/stats/clusters.ts`, `src/stats/clusters.test.ts` (move `webapp/src/lib/stats.ts` and its test with `git mv`)
- Modify: `src/legacy/rows.ts` (`MIN_CLUSTERS`, `ratioSE`, `weightedRate`), `webapp/src/lib/model.ts`, `webapp/src/lib/model.test.ts`, and any other importer of `lib/stats`

**Interfaces:**
- Produces, from `src/stats/clusters.ts`: everything `stats.ts` exports today, unchanged, plus:
  - `PairedDiff` gains `readonly clusters: number`
  - `interface RatedCell { readonly weight?: number | undefined; readonly items: number; readonly passed: number; readonly families: Readonly<Record<string, readonly [number, number]>> }`
  - `weightedClusters(cells: Iterable<RatedCell>): { num: number; den: number; clusters: Map<string, Cluster> }`
- `weightedRate` in `src/legacy/rows.ts` keeps its signature.

- [ ] **Step 1: Record the current snapshots**

Run from the worktree, on the untouched commit:

```bash
./bench release sync draft
./bench report --allow-dirty --store /Users/vcarl/workspace/testbench/llms/store --legacy-root /Users/vcarl/workspace/testbench/llms --output /tmp/rank-ranges-before
```

Expected: exit 0, with an `index.json` listing alpha and draft.

- [ ] **Step 2: Write the failing test** in `src/stats/clusters.test.ts`

```ts
describe("weightedClusters", () => {
  it("weights each item by its cell's weight over its items and merges families across cells", () => {
    const r = weightedClusters([
      { weight: 2, items: 10, passed: 5, families: { x: [4, 1], y: [6, 4] } },
      { weight: 1, items: 5, passed: 5, families: { x: [5, 5] } },
    ]);
    expect(r.num / r.den).toBeCloseTo(2 / 3, 12);
    expect(r.clusters.get("x")!.n).toBeCloseTo(1.8, 12);
    expect(r.clusters.get("x")!.y).toBeCloseTo(1.2, 12);
  });
  it("counts each item once without a weight, and drops zero-weight families", () => {
    const r = weightedClusters([
      { items: 4, passed: 1, families: { x: [4, 1] } },
      { weight: 0, items: 3, passed: 3, families: { z: [3, 3] } },
    ]);
    expect(r).toMatchObject({ num: 1, den: 4 });
    expect([...r.clusters.keys()]).toEqual(["x"]);
  });
});
```

Also add `expect(p?.clusters).toBe(5)` to the existing hand-computed `pairedDiff` test.

- [ ] **Step 3: Run it.** `npx vitest run src/stats` → FAIL, `weightedClusters` is not defined.

- [ ] **Step 4: Implement.** Skip cells with 0 items. Keep `weightedRate`'s arithmetic and order of additions exactly, because alpha's digest depends on the bits. `weightedRate` and `scopeRow` both call `weightedClusters`; delete `ratioSE` and `MIN_CLUSTERS` from `rows.ts`.

- [ ] **Step 5: Verify.** `npm test && npm run typecheck && npm run lint && npm --prefix webapp run build` → all pass.

- [ ] **Step 6: Prove no number changed.** Repeat the Step 1 report with `--output /tmp/rank-ranges-after`. Parse each dataset's snapshot from both directories and compare `rows`. Expected: identical for alpha and draft.

- [ ] **Step 7: Commit.** `refactor: share the cluster statistics between the report and the webapp`

---

### Task 2: Rank ranges

**Files:**
- Create: `src/stats/rank-ranges.ts`, `src/stats/rank-ranges.test.ts`

**Interfaces:**
- Consumes: `Cluster`, `pairedDiff` from Task 1.
- Produces:

```ts
export interface RankEntry { readonly id: string; readonly score: number; readonly clusters: Map<string, Cluster> }
export interface RankRange {
  readonly lo: number;       // clear losses + 1
  readonly hi: number;       // field − clear wins
  readonly wins: number;
  readonly losses: number;
  readonly position: number; // 1 + entries with a strictly higher score
  readonly field: number;
}
export const tTwoSidedP: (t: number, df: number) => number;
export const rankRanges: (entries: readonly RankEntry[]) => Map<string, RankRange>;
```

- [ ] **Step 1: Write the failing tests**

```ts
const fam = (id: string, k: number[]): RankEntry => ({
  id, score: k.reduce((s, x) => s + x, 0) / (10 * k.length),
  clusters: new Map(k.map((y, i) => [`f${i}`, { n: 10, y }])),
});

describe("tTwoSidedP", () => {
  it("matches Student's t", () => {
    expect(tTwoSidedP(2.776, 4)).toBeCloseTo(0.05, 4);
    expect(tTwoSidedP(-2.042, 30)).toBeCloseTo(0.05, 4);
    expect(tTwoSidedP(3.5, 197)).toBeCloseTo(0.000575, 5);
    expect(tTwoSidedP(0, 10)).toBe(1);
  });
});

describe("rankRanges", () => {
  const field = [fam("a", [10, 10, 10, 10, 9]), fam("b", [10, 9, 10, 10, 9]), fam("c", [9, 10, 9, 10, 9]), fam("d", [2, 3, 1, 2, 3]), fam("e", [2, 2, 1, 3, 2])];
  it("gives each entry the ranks its clear wins and losses allow", () => {
    const r = rankRanges(field);
    for (const id of ["a", "b", "c"]) expect(r.get(id)).toMatchObject({ lo: 1, hi: 3, wins: 2, losses: 0, field: 5 });
    for (const id of ["d", "e"]) expect(r.get(id)).toMatchObject({ lo: 4, hi: 5, wins: 0, losses: 3 });
  });
  it("corrects for the number of pairs", () => {
    // p ≈ 0.02 alone: clear in a field of two, not after four equal entries add pairs.
    const x = fam("x", [9, 9, 8, 9, 7]), y = fam("y", [8, 7, 5, 5, 6]);
    expect(rankRanges([x, y]).get("x")).toMatchObject({ lo: 1, hi: 1 });
    const crowd = ["p", "q", "r", "s"].map((id) => fam(id, [8, 8, 7, 7, 7]));
    expect(rankRanges([x, y, ...crowd]).get("x")!.wins).toBe(0);
  });
  it("shares a position between equal scores", () => {
    const r = rankRanges([fam("a", [9, 9, 9, 9, 9]), fam("b", [9, 9, 9, 9, 9]), fam("c", [1, 2, 1, 2, 1])]);
    expect([..."abc"].map((id) => r.get(id)!.position)).toEqual([1, 1, 3]);
  });
  it("ignores differences that are only float noise", () => {
    const a = fam("a", [3, 3, 3, 3, 3]);
    const b = { ...a, id: "b", clusters: new Map([...a.clusters].map(([k, c]) => [k, { n: c.n, y: c.y + 1e-15 }])) };
    expect(rankRanges([a, b]).get("b")).toMatchObject({ lo: 1, hi: 2 });
  });
  it("separates a constant nonzero difference", () => {
    expect(rankRanges([fam("a", [9, 9, 9, 9, 9]), fam("b", [2, 2, 2, 2, 2])]).get("a")).toMatchObject({ lo: 1, hi: 1 });
  });
  it("leaves the whole field open below 5 shared families", () => {
    expect(rankRanges([fam("a", [10, 10, 10, 10]), fam("b", [0, 0, 0, 0])]).get("b")).toMatchObject({ lo: 1, hi: 2 });
  });
  it("handles a field of one and an empty field", () => {
    expect(rankRanges([fam("a", [5, 5, 5, 5, 5])]).get("a")).toMatchObject({ lo: 1, hi: 1, position: 1, field: 1 });
    expect(rankRanges([]).size).toBe(0);
  });
});
```

- [ ] **Step 2: Run them.** `npx vitest run src/stats/rank-ranges.test.ts` → FAIL, module not found.

- [ ] **Step 3: Implement.** `tTwoSidedP` uses the regularized incomplete beta function, `I_{df/(df+t²)}(df/2, 1/2)`, by continued fraction. Treat a difference or standard error below 1e-12 as 0: a zero difference has p = 1, a nonzero one with zero error has p = 0. Holm counts only testable pairs. Scores within 1e-12 are equal.

- [ ] **Step 4: Run them.** Expected: PASS. Then `npm run typecheck && npm run lint`.

- [ ] **Step 5: Commit.** `feat: compute the range of possible ranks for a field of configs`

---

### Task 3: Model layer

**Files:**
- Modify: `webapp/src/lib/model.ts`, `webapp/src/lib/model.test.ts`, `webapp/src/lib/view-state.ts` (`applyView`)

**Interfaces:**
- Consumes: `rankRanges`, `RankRange` from Task 2.
- Produces:

```ts
export interface Standing {
  /** One entry per model's representative rowId: its range among models. */
  readonly models: Map<string, RankRange>;
  /** Every complete row: its range among its model's complete configs. */
  readonly configs: Map<string, RankRange>;
}
export const standing: (rows: readonly ScopedRow[], ranked: boolean) => Standing;
/** The rate a reader sees: `score` for a complete row, `running` otherwise. */
export const shownRate: (r: ScopedRow) => number | null;
export const groupRows: (sorted: ScopedRow[], by: GroupBy) => Group[]; // Group loses `tier`
/** Groups with a complete row, then the rest. */
export const splitGroups: (groups: Group[]) => { ranked: Group[]; unranked: Group[] };
```

- Removed: `Tier`, `Group.tier`, `ScopedRow.normalized`, `ScopedRow.sparse`, `ScopedRow.parts`, `scoreOn`, `rankByScore`.
- A representative is its model's complete row with the highest score, tie to the lower `rowId`.

- [ ] **Step 1: Write the failing tests.** Replace the `tiers` tests and the `normalized`/`sparse` cases. Reuse the file's `cell`, `missing`, `row` and `fam` helpers, letting `fam` take a `modelKey`.

```ts
describe("standing", () => {
  it("ranks one row per model, and a model's configs among themselves", () => {
    const s = standing([fam("a1", [10, 10, 10, 10, 9], "a"), fam("a2", [2, 3, 1, 2, 3], "a"), fam("b1", [9, 10, 9, 10, 9], "b")], true);
    expect([...s.models.keys()].sort()).toEqual(["a1", "b1"]);
    expect(s.models.get("a1")).toMatchObject({ lo: 1, hi: 2, field: 2 });
    expect(s.configs.get("a1")).toMatchObject({ lo: 1, hi: 1, field: 2 });
    expect(s.configs.get("a2")).toMatchObject({ lo: 2, hi: 2, field: 2 });
  });
  it("leaves out incomplete rows, even when their partial rate is higher", () => {
    const part = scopeRow(row("p", { c: cell({ items: 10, passed: 10 }), d: missing(10) }, { modelKey: "a" }), ALL);
    const full = scopeRow(row("f", { c: cell({ items: 10, passed: 5 }), d: cell({ items: 10, passed: 5 }) }, { modelKey: "a" }), ALL);
    const s = standing([part, full], true);
    expect([...s.models.keys()]).toEqual(["f"]);
    expect(s.configs.has("p")).toBe(false);
  });
  it("is empty for an unranked dataset", () => {
    const s = standing([fam("a", [9, 9, 9, 9, 9], "a")], false);
    expect(s.models.size + s.configs.size).toBe(0);
  });
});

it("score order: complete rows by score, then incomplete rows by the rate on what they ran", () => {
  const full = scopeRow(row("full", { c: cell({ items: 10, passed: 5 }), d: cell({ items: 10, passed: 5 }) }), ALL);
  const hi = scopeRow(row("hi", { c: cell({ items: 10, passed: 10 }), d: missing(10) }), ALL);
  const lo = scopeRow(row("lo", { c: cell({ items: 10, passed: 6 }), d: missing(10) }), ALL);
  expect(sortRows([lo, hi, full], "score").map((r) => r.row.rowId)).toEqual(["full", "hi", "lo"]);
  expect(shownRate(hi)).toBe(1);
  expect(hi).toMatchObject({ se: null, ci: null });
  const g = splitGroups(groupRows(sortRows([lo, hi, full], "score"), "model"));
  expect([g.ranked.map((x) => x.key), g.unranked.map((x) => x.key)]).toEqual([["full"], ["hi", "lo"]]);
});
```

- [ ] **Step 2: Run them.** `npx vitest run webapp/src/lib/model.test.ts` → FAIL.

- [ ] **Step 3: Implement.** `standing` passes each row's `paired` clusters to `rankRanges`. An incomplete row has `se` and `ci` null, because the zeros for missing suites aren't observations. `score` and the efficiency formula stay as they are. `applyView` reads `shownRate`.

- [ ] **Step 4: Run them.** `npx vitest run webapp/src/lib` → PASS. Components don't compile yet; Task 4 fixes them before anything is built.

- [ ] **Step 5: Commit.** `feat(webapp): rank models by range and stop ranking incomplete rows`

---

### Task 4: Ranking and drilldown

**Files:**
- Create: `webapp/src/components/RankBar.tsx`, `webapp/src/components/RankBar.module.css`
- Modify: `webapp/src/routes/__root.tsx`, `webapp/src/components/ModelList.tsx` and its CSS, `webapp/src/components/DrilldownPanel.tsx`, `webapp/src/components/RunSpread.tsx`

**Interfaces:**
- Consumes: `standing`, `splitGroups`, `shownRate` from Task 3.
- Produces: `RankBar({ range }: { range: RankRange })`, with `role="img"` and the label `possible ranks 1 to 4 of 22`.

- [ ] **Step 1: Wire the root.** Compute `standing` from `scopedIn`, before filters and zoom. The scatter plots `shownRate`, leaves incomplete rows out until the "missing suites" section is open, and shows no whisker for them.

- [ ] **Step 2: Build the list.** Columns before the cost figures: possible ranks (`1–4`, or `1` when `lo` equals `hi`), bar, model, pass rate with its margin always visible (`91.3 ±3.5`), beats, loses to.

| Row | Rank column |
|---|---|
| A model's representative | Its range from `standing.models` |
| Another config leading its group, because of a filter or sort | `—`, titled `This model is ranked by <configId>` |
| An expanded config of a model | Its range from `standing.configs`, titled `Among this model's N configs` |
| An incomplete row | `—`, muted `94.0`, and `16 of 24 suites` |

Under grouping `none`, the same rules apply to each row. Remove the tier rule and `†`. The collapsed section reads `Show N models with missing suites`, or `N configs` when ungrouped.

- [ ] **Step 3: Update the drilldown.** Replace the tier and "vs #" stats with `Possible ranks: 1–4 of 22 models`, `Clearly beats 18 · clearly loses to 0`, and, for a model with several complete configs, `1–2 of 6 configs`. Show `Pass rate` only for complete rows; incomplete rows keep `Partial pass rate`. The core and stretch split uses `scopeRow`'s weighted rates, as `render.ts` does.

- [ ] **Step 4: Fix two labels.** `RunSpread`'s "N complete runs" becomes `N configs of this model`, and its wording says "config" where it means a row. The efficiency header title becomes `Pass rate balanced against tokens, wall time, speed and memory`.

- [ ] **Step 5: Verify.** `npm test && npm --prefix webapp run build` → pass, and `grep -rn "tierRule\|normalized\|\.sparse\b" webapp/src --include='*.ts' --include='*.tsx'` prints nothing.

- [ ] **Step 6: Look at it.** Serve the webapp with the draft snapshot, at 1280 px and 390 px wide. Expected on the unfiltered draft: 22 ranked models; Caveling 2 Mini `1–4`, beats 18, loses to 0; Qwen4 35B `1–7`; Ling 3.0 Flash `2–13`. Then filter to `omlx`: ranges on the rows that remain don't change. Repeat with alpha.

- [ ] **Step 7: Commit.** `feat(webapp): show possible ranks, margins and clear wins in place of tiers`

---

### Task 5: Agent-facing pages and docs

**Files:**
- Modify: `webapp/src/llms/render.ts`, `webapp/src/llms/render.test.ts`, `docs/SCORING.md`, `docs/DEPLOY.md`, `docs/ARCHITECTURE.md`

**Interfaces:**
- Consumes: `standing`, `splitGroups`, `shownRate` from Task 3.

- [ ] **Step 1: Write the failing tests** in `render.test.ts`, using its existing fixture:
  - the leaderboard's header row starts `| Possible ranks | Beats | Loses to | Config |` and no page contains the word `Tier`;
  - a second config of a ranked model appears under `## Other configs`, with its range among that model's configs;
  - an incomplete row appears under `## Not ranked: missing suites`, with its partial rate and suites run, and without `±`;
  - with `ranked: false`, no page contains `Possible ranks`.

- [ ] **Step 2: Run them.** `npx vitest run webapp/src/llms` → FAIL.

- [ ] **Step 3: Implement.** The main table holds one representative per model. Config pages say `Possible ranks 1–4 of 22 models`. Methodology and `llms.txt` explain ranges with this text:

> Possible ranks are the positions the data allows. Every pair of models is compared on the same items, corrected for the number of pairs at 5%. A model's best possible rank is one more than the number that clearly beat it; its worst leaves out the ones it clearly beats. The width reflects how varied the items are and how close the rivals are, not consistency between runs.

- [ ] **Step 4: Update the docs.** In `SCORING.md`, rewrite "Ranking a mostly-complete row", "Rows with half or fewer run", "Uncertainty and statistical ties" and "Ranked". State the method, the two fields, and that a snapshot's `passRate` still counts missing suites as 0 while the webapp shows the rate on suites run. Point its code references at `src/stats/`. Remove tiers from `DEPLOY.md`. Add `src/stats/` to the module layout in `ARCHITECTURE.md`. Write in the present tense, with no history.

- [ ] **Step 5: Verify.** `npm test && npm run typecheck && npm run lint && npm --prefix webapp run build` → pass. `grep -n -i "tier" docs/SCORING.md` shows only the `pipeline` item difficulty line.

- [ ] **Step 6: Commit.** `feat: publish possible ranks in the agent-facing pages and docs`
