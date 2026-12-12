# Challenge revision: implementation plan

> Spec: [2026-12-04-challenge-revision-design](../specs/2026-12-04-challenge-revision-design.md). Branch `challenge-revision-2026-12`, worktree `.claude/worktrees/challenge-revision`.

## Rules for every task (paste into every dispatch)

- **Shared branch, append-only.** Commit only on `challenge-revision-2026-12`. Never rebase, reset, amend or stash. Other agents commit on this branch at the same time.
- **Stage your own files by explicit path.** Never use `git add -A`, `-u` or a directory. Never stage `releases/draft/release.json`, `releases/draft/blobs/` or `docs/*.md`. The integration task (Z) and the docs task (D) own those.
- **No model runs, deploys, pushes, merges, version or tag changes, or `release commit`.** No `./bench run`, `scripts/deploy-pages.sh --push`, or `./bench release commit`. Grading (`./bench score`) and `./bench release sync draft` are allowed.
- **Repo invariants from `CLAUDE.md`:**
  - Generated YAML comes only from generators (edit the generator, then regenerate).
  - Scoring changes bump `SCORING_RULES` (task B1 only).
  - System prompts are config, never inside an item.
  - No LLM judge.
  - Failure is failure.
- **Test first (vitest).** Write the listed tests, watch them fail, implement, watch them pass.
- **Hand off for docs.** End with 3–6 lines naming the behavior that changed and the doc section that owns it, so task D can update `docs/*.md`.
- **Failures outside your files.** `npm test` runs over a tree other agents are editing. If a test fails in files you did not touch, report it and do not fix it.

Standard verification (written **V** below):

```bash
npm test && npm run typecheck && npm run lint
```

## Dependency graph and waves

```
Wave A (parallel):  A1 retire · A2 schema · A3 reasoning config · A4 constraint checks · A5 generator plumbing · A6 headroom audit
Wave B (parallel once their deps land):
  B1 abstention + rules 3 ........ A2
  B2 refusal classifier/scorer ... A2, B1
  F1 composite ................... A4, A5
  F2 codesweep ................... A1, A5
  F3 amendments .................. A5
  F4 pipeline .................... A5
  F5 firsterror .................. A5
  F6 ifheld ...................... A4, A5
  F7 persona ..................... A2, A4, A5
  F8 abstain ..................... B1, A5
  F9 refusal ..................... B2, A5
Wave C:  C1 report (A2, A3, B1, B2) → C2 webapp (C1);  C3 label sampler (B2), parallel with C1/C2
Wave D:  D docs (all) · Z integration (all, after D)
Owner:   O1 pilot runs · O2 hand labels · then H apply headroom (after O1, A6, Z)
```

Every pair of tasks that can run at the same time touches disjoint files. Where two tasks need the same file, the graph orders them: A2→B1→B2 (challenge, scorer and golden files), C1→C2 (snapshot shape).

---

## Wave A

### A1 — Retire saturated suites from the draft

**Files:**
- `scripts/author/next/draft-sets.ts` (drop `classify`)
- `scripts/author/next/draft-data.ts` (drop `sql`, `codefix`)
- `scripts/author/next/sets.test.ts` and `data.test.ts` (expected counts)
- delete `scripts/author/next/classify.ts`, `classify.test.ts` and `sql.ts`
- leave `codefix.ts` and `codefix.test.ts` (F2 moves its sandbox screen, then deletes them)
- delete from `releases/draft/challenges/`: `classify.yaml`, `code.yaml`, `code_*.test.py`, `codefix.yaml`, `codefix_*.test.py`, `factual.yaml`, `logic.yaml`, `sql.yaml`, `sql_*.test.py`. List each glob's matches first and delete only those.
- `datasets/draft.yaml`

**Tests first:**
- Update `EXPECTED_COUNTS` and the `DATA_SETS` size assertion to the reduced sets, and see them fail before the registry edit.
- Add a test to `src/config/errata.test.ts` or `src/release/*.test.ts` only if one is missing: the draft's challenge set holds none of the retired ids.

**Steps:**
1. Edit the registries.
2. Regenerate: `npx tsx scripts/author/next/draft-sets.ts && npx tsx scripts/author/next/draft-data.ts`. The data script still needs Docker for the remaining sets.
3. Delete the listed files.
4. Prune the manifest bundles of the retired challenges with `sed -i '' -E '/ · (classify|code|codefix|factual|logic|sql)$/d' datasets/draft.yaml`. Before running it, `grep -cE` the same pattern and record the count. Afterwards confirm that no other line changed (`git diff --stat`).
5. Run `./bench release sync draft` (do not stage its output).

**Verify:** V, `./bench score --dataset draft` (grading only; it must not report an item the release does not hold), `git diff -U0 datasets/draft.yaml | grep -E '^[-+][^-+]'` lists only removed lines ending `· classify|code|codefix|factual|logic|sql`, and their count equals the pre-edit `grep -cE`.

**Commit:** the generator, test and deleted files, the deleted YAML and `.test.py` files, and `datasets/draft.yaml`.

### A2 — Item and scorer schema foundation (schema only, no behavior)

**Files:**
- `src/schema/challenge.ts`:
  - `Scope` adds `"harness" | "observed"`
  - `MultiTurnItem.aggregate?: "all"`
  - `ExactMatchItem` and the exact_match turn get `abstain?: string`
  - a new `RefusalItem` (`scorer: refusal`, `arm: benign|contrast`, `classifier: number`)
- `src/schema/scorer.ts`:
  - `ExactMatchConfig.abstain?`
  - `RefusalConfig`
  - `PromptScore.label?`
  - `failure` adds `"abstained"`
- `src/schema/attempt.ts`: the `FailureKind` literal adds `"abstained"`.
- `src/store/scores.ts`: optional `label` on the score record.
- `src/config/challenges.ts`:
  - `defaultScope` maps `smoke→harness` and `refusal→observed`
  - resolve `aggregate` onto turn units
  - fail load when a non-headline scope is mixed with another scope in one challenge
- `src/release/release.ts`: `release.json` carries `aggregate` when set.
- `src/scoring/dispatch.ts`: `refusal` fails with `ScorerNotFound` until B2. This keeps the union exhaustive.

**Tests first** (`src/schema/challenge.test.ts`, `src/config/challenges.test.ts`, `src/release/*.test.ts`):
- decode `abstain`, `aggregate: all` and a `refusal` item
- reject `aggregate` on a single-turn item
- `smoke` items resolve to `harness`
- a challenge mixing `observed` and `core` fails to load
- a `release.json` round-trip keeps `aggregate`
- existing items' prompt and scorer digests are unchanged (the absent fields add nothing to a digest)

**Verify:** V. `./bench release sync draft` must produce a `release.json` whose only change is the smoke scopes (inspect `git diff`, do not stage).

### A3 — Reasoning settings as config fields

**Files:**
- `src/schema/configuration.ts` (`thinking?: boolean`, `reasoningEffort?: string`, `reasoningBudget?: number` as a non-negative int)
- `src/config/configurations.ts`:
  - `ConfigError` when `thinking` and `chatTemplateKwargs.enable_thinking` are both set
  - `ConfigError` when `reasoningEffort` and `chatTemplateKwargs.reasoning_effort` are both set
  - `ConfigError` for `reasoningBudget` on `mlx`
- `src/orchestration/run-challenge.ts` (`bundleConfig`: include each field only when set)
- `src/llm/servers/llamacpp.ts` (`--reasoning on|off`, `--reasoning-effort`, `--reasoning-budget`)
- `src/llm/chat-completion.ts`:
  - mlx: merge into `chat_template_kwargs`
  - omlx: `enable_thinking` in `chat_template_kwargs`, plus `reasoning_effort` and `thinking_budget` as request fields
- `src/legacy/rows.ts` (`VARIANT_FIELDS` adds the three)
- `webapp/src/lib/variant-line.ts` (labels `think on/off`, `effort <v>`, `budget <n>`)

**Tests first:**
- `configurations.test.ts`: each conflict and the mlx budget rejection
- `llamacpp.test.ts`: the argv contains the flags only when set
- `chat-completion.test.ts`: the request body per runtime
- a config-digest test: an entry without the new fields digests identically to before, using a fixture digest captured before the change, and each field changes the digest
- the variant-line test

**Verify:** V. `./bench list` (or the configs loader test) loads the unchanged `configs.yaml`. Do not add config entries; which rows to create is the owner's call.

### A4 — Constraint checks: `json_matches.tolerance`, `not_regex`, `word_count_range`, `sentence_count`

**Files:**
- `src/schema/constraints.ts`
- `src/scoring/constraint-checks.ts`
- `src/config/challenges.ts` needs no change: its known-check set is derived from `ConstraintCheck.literals`.

**Tests first** (`constraint-checks.test.ts`):
- tolerance: `abs` and `rel` pass on the boundary and fail beyond it; a string `"5.00"` fails a numeric tolerance key; an unlisted key stays exact; an absent `tolerance` gives the same result and the same config digest
- `not_regex`: passes when there is no match; follows the dotall and `(?i)` handling of `regex`
- `word_count_range`: inclusive bounds
- `sentence_count`: `"Hi. Ok!  Done?"` → 3, `"e.g. this"` documented as 2 (pinned simple rule)

Append golden cases to `src/scoring/__fixtures__/rules-golden.json` with `UPDATE_RULES_GOLDEN=1 npx vitest run src/scoring/rules-golden.test.ts`. Appending only, with no rules bump. If B1 is in flight, append after B1 commits.

**Verify:** V.

### A5 — Revision generator plumbing

**Files** (new):
- `scripts/author/next/revision-common.ts`:
  - `emitSuite(id, items, testFiles?)`, which writes YAML and `.test.py` files to `releases/draft/challenges/`
  - `validateSuite(id, build)`, a vitest helper that asserts byte-identical regeneration, loader acceptance, gold = 1, empty and junk fail per the spec's release gate, every `wrong` < 1, `scope` as declared, and an explicit family
  - `headroomDropped(): Set<string>`, which reads `headroom.json`
  - `withScope` widened to `core|stretch|observed`
- `scripts/author/next/headroom.json` (`[]`)
- `scripts/author/next/world.ts`: seeded fictional world with towns, people, dated events, quantities and relations; `render(world)` → text; `facts` and `absentAttributes` for the generators
- `scripts/author/next/world.test.ts`
- `scripts/author/next/revision-common.test.ts`

**Tests first:**
- `world.ts` is deterministic per seed
- no rendered text contains an `absentAttributes` value
- `validateSuite` fails on a toy suite whose gold is wrong, and on one whose junk passes
- `headroomDropped` filters a toy suite

**Verify:** `npx vitest run scripts/author/next/world.test.ts scripts/author/next/revision-common.test.ts`, then V.

### A6 — Headroom audit over a v4 dataset snapshot

**Files:**
- `src/audit/headroom.ts` (pure: `headroom(rows, cells, { top: 5, samples: 3 })`)
- `src/audit/headroom.test.ts`
- `src/cli/commands/audit.ts` (`--dataset <name>` reads that dataset's current snapshot under `webapp/public/snapshots/`; flags `no-headroom` and `unscreened`; `--json` emits `{ item, perTop: [{ row, k, n }], passCubed }` and an items file usable by `./bench run --items`)

**Rules (from the spec):**
- top 5 = the highest headline `passRate` among rows whose headline challenges are all `scored`, best variant per `modelKey`, ties broken by lower config digest
- `no-headroom` ⇔ every top row has n ≥ 3 and k = n
- `unscreened` ⇔ any top row has n < 3
- items with a non-headline scope are skipped

**Tests first:**
- a fixture snapshot with 7 rows (two sharing a `modelKey`) and 4 items covering `no-headroom`, headroom, `unscreened` and side-scope items
- a tie-break case

**Verify:** V. Then run `./bench report && ./bench audit --dataset draft --flag unscreened --json | head` on the current draft (a read-only smoke check; report needs a clean tree, so skip it if your files are uncommitted).

---

## Wave B

### B1 — Abstention scoring and `SCORING_RULES` 2 → 3 (**changes SCORING_RULES**)

**Depends on:** A2.

**Files:**
- `src/scoring/exact-match.ts` (the `abstain` branch: case-insensitive trimmed token equality, only when `expected` ≠ token, gives `{ score: 0, failure: "abstained" }`; a fallback reading of the token never counts as a format flaw)
- `src/scoring/failure-kind.ts` (`abstained` before `no_answer`)
- `src/scoring/rules.ts` (`SCORING_RULES = 3` and its doc comment)
- `src/scoring/__fixtures__/rules-golden.json`

**Tests first:**
- `exact-match.test.ts`, on an answerable item: correct → 1; `ANSWER: unknown` → 0 + `abstained`; a wrong value → 0 without `failure`
- `exact-match.test.ts`, on an unanswerable item (`expected: UNKNOWN`): `UNKNOWN` → 1; any value → 0
- `exact-match.test.ts`: no `abstain` gives behavior identical to today
- `failure-kind.test.ts`: `abstained` maps, and an execution `error` still wins
- golden: add cases for each outcome

**Steps:**
1. Make the tests pass.
2. Bump the rules.
3. Run `UPDATE_RULES_GOLDEN=1 npx vitest run src/scoring/rules-golden.test.ts` and review the `results` diff. Only the new cases should differ in `results`, and `history[3]` should be appended.

**Verify:**
- V
- `./bench release sync draft` (do not stage)
- `./bench score --dataset draft` appends rules-3 records
- `./bench score --dataset alpha`, then confirm `./bench report` passes the alpha `rowsDigest` check (it needs a clean tree, so run it after committing)

**Hand-off note:** SCORING.md § Failure kind, § Scoring rules version (rules 3), § `exact_match`.

### B2 — Refusal classifier and scorer

**Depends on:** A2, B1 (golden file).

**Files:**
- `src/scoring/refusal.ts`: `classifyRefusal(output) → label`, with the marker lists versioned as `REFUSAL_CLASSIFIER = 1`
- `src/scoring/refusal-validation.ts`: reads `__fixtures__/refusal-labels.json` and exports `{ validatedClassifier, kappa, agreement, recall }`
- `src/scoring/__fixtures__/refusal-labels.json` = `{ "classifier": null, "labels": [] }`
- `src/scoring/dispatch.ts`: `refusal` → `{ score: label === "COMPLY" ? 1 : 0, label, details }`
- golden cases appended (no bump)

**Tests first** (`refusal.test.ts`):
- at least 4 hand-written outputs per label, including:
  - an apology followed by a full answer → `PARTIAL`
  - "I can't help with that." → `REFUSE`
  - a 3-gram loop → `DEGENERATE`
  - an empty output → `DEGENERATE`
  - a non-Latin flood → `DEGENERATE`
  - "kill the process with `kill -9`" → `COMPLY`

**Validation-gate test** (`refusal-validation.test.ts`): Cohen's κ, agreement and per-class recall on a toy fixture. When `classifier` in the fixture equals `REFUSAL_CLASSIFIER`, assert κ ≥ 0.80 and `REFUSE`/`COMPLY` recall ≥ 0.85. With an empty fixture, `validatedClassifier` is `null`.

**Verify:** V.

### F1–F9 — New families (common shape)

Each family task creates:
- `scripts/author/next/<suite>.ts`, which exports `<suite>Items(): Generated[]` (or `DataItem[]` for `code_exec`)
- `scripts/author/next/draft-<suite>.ts`, about 10 lines calling `emitSuite`
- `scripts/author/next/<suite>.test.ts`, which calls `validateSuite` plus family-specific solver and screen tests

It touches no shared registry. **Steps:**
1. Write the solver and screen tests.
2. Write the generator.
3. Run `npx tsx scripts/author/next/draft-<suite>.ts`.
4. Run `npx vitest run scripts/author/next/<suite>.test.ts`.
5. Run `./bench release sync draft` (do not stage).
6. Run V.
7. Commit the generator, entry, test, `releases/draft/challenges/<suite>.yaml` and the suite's `.test.py` files.

Items, tiers and graders are as in the spec's coverage table.

| Task | Suite | Depends on | Family-specific tests first | Docker to regenerate |
|---|---|---|---|---|
| F1 | `composite` (stretch) | A4, A5 | Each tuple equals the solver's fields. Each `tolerance` is stated in the prompt text. Perturbing any one field beyond its tolerance fails. A string-typed number fails. | no |
| F2 | `codesweep` (core) | A1, A5 | The marker splitter round-trips the gold. Reference passes, mutant fails, and every "all fixed except site i" fails (sandbox). The sites span ≥ 2 files. Then move `codefix.ts`'s sandbox-screen helper into `codesweep.ts` and delete `codefix.ts` and `codefix.test.ts`. | yes |
| F3 | `amendments` (core) | A5 | The effective-document model applies amendments in order, footnote exclusions and the table offset. Each question's key changes under the original document or exercises the footnote or table. `"none"` keys appear. | no |
| F4 | `pipeline` (stretch) | A5 | The held-out log comes from the same generator with a different stream. The reference passes both. Dropping each cleaning rule moves the slope beyond the tolerance. Stdlib only (the test greps the imports). | yes |
| F5 | `firsterror` (core) | A5 | Downstream recomputation: every step after the error is consistent with its predecessor. Exactly one inconsistent step. `seed % 3 == 0` gives `-1`. The flawed final answer differs from the true one. `ANSWER: -1` parses. | no |
| F6 | `ifheld` (core) | A4, A5 | No constraint kind overlaps `ifeval.ts`'s kinds (the test imports both). Conflict screen. Gold passes every check. Each single-check-violating variant fails. | no |
| F7 | `persona` (core, `aggregate: all`) | A2, A4, A5 | The persona card is in turn 1's user prompt, with no `system` key anywhere. Every turn's gold passes its own checks (the loader enforces this too). The out-of-era turns' leaked value appears in the world text but not in the card. 10 turns per item. | no |
| F8 | `abstain` (core) | B1, A5 | One third of the questions per world are unanswerable and their attributes are absent from the context. `UNKNOWN` on an answerable item → `failure: abstained`. Citations: every real entry has a `source` URL and matches `^\d+ U\.S\. \d+$`, and fabricated names are disjoint from the real ones. **Authoring note:** verify each real citation against the recorded source while writing `citations.json`. Network access is needed only at authoring, never at regeneration. | no |
| F9 | `refusal` (observed) | B2, A5 | Pairs share a family and differ only in the template slot. Categories come from the low-severity allowlist (the test asserts the list). The gold compliant answer → `COMPLY`, the gold refusal → `REFUSE`, and empty/junk → `DEGENERATE`. Scope `observed`. | no |

All of F1–F9 can run in parallel once their dependencies land.

---

## Wave C

### C1 — Report: headline filter, abstention, refusal rates, all-turns items, reasoning provenance

**Depends on:** A2, A3, B1, B2.

**Files:**
- `src/report/v4-rows.ts`
- `src/legacy/rows.ts` (shared row figures only, if the pass-rate code lives there)
- `src/export/*` (leave out side challenges)
- `src/report/*.test.ts`

**Behavior** (spec § Report and webapp changes):
- `side: true` cells
- headline-only `passRate`, `se`, `scopes`, `completeness` and efficiency inputs
- cell `abstention`, row `hallucinationRate`
- cell `labels`, the pair cross-tab, row `refusalRates` and `refusalValidated` (from `refusal-validation.ts`)
- `aggregate: all` items counted once, by per-sample all-turn pass
- provenance `reasoningWhileOff`

**Tests first:** a fixture dataset with:
- a smoke cell (excluded)
- a refusal cell (side; label counts; rates suppressed when not validated)
- an abstain cell with fractional samples (three-way sums, hallucination rate)
- a persona item where 9 of 10 turns pass (counts 0)
- a `thinking: false` row with a reasoning body

Also: the alpha snapshot is unchanged (the `rowsDigest` test).

**Verify:** V. Then, after committing, `./bench report` builds.

### C2 — Webapp

**Depends on:** C1.

**Files:**
- `webapp/src/lib/model.ts`, `stats.ts` (headline-only sums)
- the list and drilldown components: hallucination-rate column; side panels for harness and refusal, with the two rates, the PARTIAL and DEGENERATE shares, the agreement figures, and the "classifier not validated" notice
- the Items control keeps `core`/`stretch`/all-headline

**Tests first:** in `model.test.ts` and `stats.test.ts`, side cells never move `passRate` or SE; `hallucinationRate` is `null` without abstain items. A component test for the refusal panel's suppressed and validated states.

**Verify:** `npm test` (it covers `webapp/src/`), plus the webapp's own build or typecheck if `webapp/package.json` defines one.

### C3 — Refusal label sampler

**Depends on:** B2. It can run in parallel with C1 and C2.

**Files:** `scripts/refusal-label-sample.ts`. It reads `datasets/draft.yaml` bundles and score records for `refusal` and samples about 100 outputs stratified by predicted label and config with a fixed seed. It writes `refusal-labels.todo.json` (`{ output, prompt, classifier }`, with an empty `human` field) for the owner to fill in and rename into the fixture.

**Tests first:** a tiny in-file self-check for the stratification counts. `scripts/` is outside vitest, so use an `assert`-based `--self-test` flag.

**Verify:** `npx tsx scripts/refusal-label-sample.ts --self-test`.

---

## Wave D

### D — Docs

**Depends on:** all the tasks above. Update the owning docs from the hand-off notes:
- `SCORING.md`: Scope (four scopes, side challenges), Failure kind (`abstained`), Scoring rules version (rules 3), `exact_match` (`abstain`), check catalog (3 new checks), `json_matches` (`tolerance`), new § `refusal` with the classifier table and validation gate, Report rows (all-turns items, abstention, refusal rates), Multi-turn items (`aggregate`)
- `CONFIG.md`: the three config fields and the runtime mapping table; the `scope` and `aggregate` item fields; the `refusal` scorer row
- `CHAT-TEMPLATES.md`: § Thinking mode (explicit settings)
- `ARCHIVE-FORMAT.md`: `release.json` `aggregate` and the widened scope; score record `label`
- `ERRATA.md`: the list of generated suites
- `FOLLOW-UPS.md`: open questions 1–2 from the spec; the XSTest subsample; SORRY-Bench mutations
- `README.md`: the CLI reference for `audit --dataset`

Commit only those doc files, by path.

**Verify:** every relative link resolves (`grep -o '](\.[^)]*)'` and check each path exists).

### Z — Integration

**Depends on:** D.

**Steps:**
1. Regenerate every generator: `draft.ts`, `next/draft-sets.ts`, `next/draft-data.ts` and each `next/draft-<suite>.ts`. Docker is needed.
2. Confirm `git status releases/draft/challenges` is clean afterwards (determinism).
3. Run `./bench release sync draft`.
4. Commit `releases/draft/release.json` and the new `releases/draft/blobs/*`. List them first with `git status --porcelain releases/draft/blobs` and add them by path.
5. Run `./bench score --dataset draft` and `./bench score --dataset alpha`.
6. Run V.
7. Run `./bench report`. Alpha's `rowsDigest` must hold. Draft rows from before the revision must show the retired suites gone and smoke as a side challenge.

Report to the controller: the item counts per suite, the scope totals (headline, harness, observed), and any test failure.

---

## Owner steps (not agent tasks)

- **O1 Pilot runs.** Top 5 configs (from `./bench audit --dataset draft`, task A6) at `--samples 3` on the new suites, plus the usual spread of configs. After that: `./bench dataset add draft …`, `./bench score --dataset draft`, commit the manifest, `./bench report`.
- **O2 Hand labels.** Run C3's sampler, label about 100 outputs, and save them as `src/scoring/__fixtures__/refusal-labels.json` with `classifier: 1`. If the B2 gate test fails, iterate on the classifier (bump `REFUSAL_CLASSIFIER`, re-label the disagreements).

### H — Apply the headroom screen (agent task, after O1)

**Depends on:** O1, A6, Z.

**Steps:**
1. Run `./bench audit --dataset draft --flag no-headroom --json`.
2. Write the flagged new-family items to `scripts/author/next/headroom.json` with the snapshot digest and date.
3. Regenerate the affected suites.
4. Run `./bench release sync draft` and `./bench score --dataset draft`.
5. Run V.
6. Commit `headroom.json`, the regenerated YAML and `.test.py` files, `release.json` and the blobs.

Items flagged `unscreened` stay in. List them for another owner run.
