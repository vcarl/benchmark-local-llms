# Rank ranges, repeat runs and measured improvements

Status: draft for Carl's review. Nothing here is built.

## Why

The ranking should be meaningful and inspire confidence, and it should help find changes that measurably improve a model. A change can be to any lever: weights or quant, runtime or its version, sampling, reasoning settings, chat template, system prompt, context size, server flags. Three questions need three different answers:

| Question | Answer shown | What the uncertainty is about |
|---|---|---|
| How good is this config? | Score ± margin | Which items we happened to write, plus run noise |
| How does it compare with the others we've tried? | Range of possible ranks | The same, for every pair of configs |
| Did this change help? | Gain over a baseline, with a verdict | Run noise on the same items |

What is wrong today (draft snapshot `0b843af9`, code at `889e5fa2`):

- A cell counts the newest complete bundle and drops the others without trace (`v4RowsOf`, `src/report/v4-rows.ts`). A second Qwen4 run scores 89.0 against the counted 89.4, which alone would move it from second to third.
- Tiers compare each row only with the head of its tier and do not correct for the number of comparisons. The grouping felt arbitrary to Carl.
- 59 of 81 rows lack suites, and each missing suite scores 0.
- The headline formula exists twice: `src/legacy/rows.ts` and `webapp/src/lib/`.

## Goals

- Position is a range of possible ranks, shown first and drawn as a bar.
- Repeat runs are averaged, visible, and checked for agreement.
- A claimed improvement has to survive fresh runs, whichever lever produced it.
- Any recorded setting can be the thing under test. No lever gets its own rules.
- One implementation of every statistic.

## Non-goals

- Changing item scores, the pass rule, suite weights or the efficiency formula.
- Changing alpha's rows. They stay pinned by `rowsDigest`.
- Scheduling runs automatically.
- A page for "how does this run on hardware X". The snapshot records what it needs (see [Amendment](#amendment-scores-merge-across-submissions)); it is a filter, not a score.

## Anti-goals

- A config must not rise only because it was rerun more often.
- The best of many variants must not be presented as proven because it was the best.
- The rank bar must not be described as run-to-run consistency. Its width comes from the item set and from how close the rivals are.

## Approaches considered

- **Average score, with confidence shown beside it (picked).** Easy to explain and check. Repeats sharpen it without biasing it.
- **Cautious score (the lower end of the interval).** Rejected: a config could rise by being rerun, which would look like an improvement.
- **Fitted ability model.** Rejected: handles missing suites well but is hard to explain or check by hand.

For position, tiers were rejected in favour of ranges. Carl's reason: a range is less satisfying but more accurate, and carries more information.

## Design

### 1. Runs of a cell

The unit of repetition is the bundle. `run.id` is not usable: the 25 December rerun gave every suite its own.

A bundle is an **eligible run** of a cell when:

1. it is complete at the current prompts, as today;
2. it shares no execution with another eligible run (same item, sample, `executedAt` and output). Of bundles that share any, keep the most recently started, tie to the lower digest. Legacy conversion left 35 draft cells with such copies;
3. its **setup** matches that of the cell's most recently started bundle passing 1 and 2.

A setup is everything recorded that can shape output: the config object, plus the runtime version, context size, server flags, extra arguments and compute backend from `env`. Only the config object is in the digest today. Flags that only affect logging (`-lv`) are ignored. A field an older bundle didn't record matches anything here.

Row identity is unchanged: config digest × hardware × contributor.

**Errors count as failures**, timeouts included, as the project invariant requires. Dropping runs that errored would let a config rise by being rerun. A counted run with an error other than a timeout or a token-limit outcome marks the cell `harnessErrors`, which shows a warning and blocks confirmation. The remedy for a genuinely broken run is to take its bundle out of the dataset manifest, which leaves a record in git.

**An item's result** is the mean over eligible runs of its pass fraction in each run. Cell, family and scope counts sum those means, so every formula downstream is unchanged. Cost figures are likewise means over runs.

This replaces the rule that nothing is pooled across runs. Its purpose survives: a failed run still lowers the mean.

**Snapshot.** Each v4 cell gains `runs`, newest first: bundle digest, start time, runtime version, git SHA, and passes per family and scope. It also gains `flipVar`, defined in section 4, split by scope. `sourceAttempts` lists every counted bundle.

### 2. One statistics module

A new pure TypeScript module under `src/`, with no Effect or Node imports, holds the weighted rate, clustered standard error, paired difference, rank ranges, gain and agreement functions. The report and the webapp both import it. The webapp already imports `src/config/release-order` this way. `webapp/src/lib/stats.ts` and the copy in `src/legacy/rows.ts` go away.

The browser still recalculates, because readers can change the scope.

### 3. Score and rank range

**Score.** Weighted pass rate over the suites in scope, with the existing family-clustered 95% margin. The margin is always visible in the list.

**The field** is made of rows that have run all headline suites in scope. Row filters never change it, just as they never change the efficiency pool. Changing the scope or dataset does.

**Rank range.** For every pair in the field:

1. take the paired, family-clustered difference, as `pairedDiff` does today;
2. get a two-sided p-value from Student's t with (families − 1) degrees of freedom;
3. apply Holm's correction at 5% across all pairs in the field.

A pair that passes is **clearly different**. With `W` clear wins, `L` clear losses and `N` rows, the range is `L + 1` to `N − W`. A pair with fewer than 5 shared families is never clearly different.

On today's 22 complete rows, 117 of 231 pairs are clearly different, and the leader's range is 1–4.

**Two fields.** The main ranking compares models, each through its representative config (section 6). Inside a model, its configs are ranked against each other as a second field with its own correction. Otherwise five good variants of one model would push a rival from second to sixth, and every variant tried would widen everyone's range. Decided by Carl, 2026-12-25.

**Rows with missing suites** have no rank. They show their rate on the suites they ran, muted, with coverage such as `16 of 24 suites`. The `†` placement and the "half or fewer" group go away, because both exist to rank incomplete rows.

**Order.** Rows sort by score. Equal scores share a listed position.

### 4. Agreement between runs

This is the consistency signal, separate from the rank bar.

- `flipVar` for a cell is the sum over items of the sample variance of the item's results across runs. It needs at least 2 runs.
- A row's run noise combines its cells' `flipVar` with the usual weights.
- Pass `j` of a row is made of each cell's `j`th run by start time.
- Two passes are compared only on the suites both contain, so suite difficulty never looks like disagreement.
- Runs **disagree** when any two passes differ by more than run noise explains, at 1% after correcting for the number of pairs of passes.
- Noise treats items as independent. Repeated draws of fixed items are, even within a family, because each has its own seed.

The Evidence column reads `1 run`, `3 runs, agree` or `2 runs, disagree`.

A row is **confirmed** when it has every headline suite, at least 3 eligible runs of each, no `harnessErrors`, and runs that agree. Nothing is confirmed on day one.

Nemotron Nano 8B is the test case: 21.4 and 28.7 on the same 15 suites must be flagged. Qwen4's 89.4 and 89.0 must not. Nor may a row whose second pass holds a single hard suite, as Caveling 2 Mini's does during its rerun.

### 5. Measured improvements

A comparison is between two **setups** on the same items: a baseline and a candidate. It is declared before its confirming runs, in a new tracked file, `comparisons.yaml`:

```yaml
- id: qwen4-35b-a3b-llamacpp-b13665
  hardwareId: 771252e9…            # full ids and digests in the file
  contributor: local
  baseline:  { digest: 6969d352…, runtimeVersion: "llama.cpp b12986" }
  candidate: { digest: 6969d352…, runtimeVersion: "llama.cpp b13665" }
  changed: [runtimeVersion]
  goal: score                      # score | speed | time | tokens
  confirmFrom: 2026-12-28T00:00:00Z
  runs: 3
```

- **`changed` names the levers under test.** It can name any field of a setup, whether or not that field is in the config digest. A side names `env` fields only where they matter to the comparison.
- **Everything else must match.** The report compares the two sides' recorded setups and harness commits. An undeclared difference, or a field recorded on one side only, blocks the verdict and is named on the page. This is what stops a runtime upgrade from passing as a sampling gain, while still letting the upgrade itself be tested.
- **`goal` names the improvement being claimed**, before the confirming runs. Fixing it in advance avoids testing four measures and reporting whichever one moved.
- **Several levers may change together.** The verdict then belongs to the combination, not to any one of them, and the page says so. Gains from separate comparisons are never added up.
- **Any setup can be the baseline,** including the last proven improvement, so gains can build on each other.
- **Fresh runs only.** Runs started at or after `confirmFrom`, on both sides, count toward the verdict. Earlier runs are how the candidate was picked, so they can't also prove it.
- **The number of runs is fixed in advance.** The verdict uses exactly the first `runs` confirming runs of each suite, and is withheld until both sides have them. Checking after every run and stopping at the first success would raise false positives from 5% to about 13%. `runs` is at least 3.
- **The report computes the verdict**, over all headline suites, and writes it to the snapshot. It isn't recalculated for a narrower scope.

Performance and efficiency are improvements in their own right, alongside score (decided by Carl, 2026-12-25).

| Goal | Measure | Improvement means |
|---|---|---|
| `score` | Headline pass rate, difference in points | Higher, interval excludes 0 |
| `speed` | Generation tokens per second, ratio | At least 5% faster, interval excludes no change, no meaningful loss of score |
| `time` | Wall seconds per item, ratio | At least 5% less, same conditions |
| `tokens` | Output tokens per item, ratio | At least 5% fewer, same conditions |

**No meaningful loss** means we are 95% confident (one-sided) that the score fell by less than 2 points. By Qwen4's noise, 3 runs of each side usually show that when nothing was lost. A 1-point limit would take about 12.

**Margins** come from run noise on both sides, because the items are identical. Ratios are computed per suite on a log scale and combined with the suite weights.

| Verdict | Condition |
|---|---|
| Better | The goal is met after Holm's correction across the model's comparisons, and all checks pass |
| Possibly better | The goal is met, but a check fails |
| Trade-off | A speed, time or tokens goal is met, but a meaningful loss of score can't be ruled out |
| Worse | The goal measure moved the wrong way, and the interval excludes no change |
| No clear difference | The declared runs are in, and none of the above holds |
| Waiting for runs | The declared runs aren't all in. The change so far is shown without a verdict |

**Checks:** only the declared levers differ; each side's runs agree; and for every suite, the two sides' runs are interleaved rather than all of one before all of the other.

**Reach** is shown beside the verdict but doesn't gate it. A gain is *broad* when a sign test over item families favours it at 5%, and *narrow* otherwise, naming the suites that carry it. A corrected chat template can be a real improvement confined to `toolcall`. For wording tuned against our public items, narrow is a warning of overfitting.

**The other measures** are always shown beside the verdict, without a claim. A better score that costs 40% more tokens should be plain to see.

**Memory has no goal yet.** Peak memory is the server's peak since it started, so it depends on which suites ran earlier in the same session: Qwen4's `math` recorded 38.7 GB in one run and 21.3 GB in another. It needs a per-suite measurement first. The efficiency formula's memory term has the same flaw, at a small exponent.

From Qwen4's noise, 3 runs of each side usually catch a gain of 2.2 points, and 5 runs 1.7, before correcting for several comparisons. One Qwen4 pass takes about 5 hours.

**Gaps to close first.** `configs.yaml` can't pass extra server flags to llama.cpp (`extraArgs` is mlx/omlx only), so those levers can't be tested from a config yet. Older bundles often lack `env` fields: 533 of the draft's 1,631 record server flags and 318 a context size. They can count toward a score but not toward a verdict.

### 6. Which config represents a model

The list groups configs by `modelKey`. A model is represented by its best **proven** config: a declared baseline, or a candidate with `goal: score` whose verdict is Better and which is confirmed. A candidate proven faster or leaner doesn't take over the score ranking; the row carries a mark such as `faster setup proven`, linking to it. A model with no declared baseline is represented by its highest-scoring complete config, labelled `unproven, best of N`. That covers every model on day one.

When the lever is outside the config digest, both sides share a row. The row keeps counting its newest setup, and the verdict appears on the model page.

The row shows how many setups were tried. The other configs sit underneath with their own scores and ranges.

### 7. Screens

- **Ranking:** possible ranks, bar, config, score ± margin, clear wins, clear losses, evidence.
- **Model page:** each comparison's changed levers, gain drawn against zero, cost change, and the verdict in words.
- **Comparison:** the verdict first, then what changed, each run, the largest changes by suite, reach, cost and the checks.
- **Evidence:** every run of a config by suite, items that changed, and any disagreement warning. It replaces the "complete runs" panel, which shows sibling configs as if they were runs.

The agent-facing markdown in `webapp/src/llms/` shows the same figures and drops tiers.

## Alpha

Alpha's rows, formula and digest stay as they are. The webapp shows rank ranges for it, computed from its existing cells. It has no `runs`, so its evidence column shows samples per item.

## Order of work

Each step ships alone.

1. Shared statistics module. No number changes.
2. Rank ranges replace tiers, incomplete rows lose their rank, margins become visible.
3. `runs` in the snapshot and the evidence screen. Scores still come from the newest run.
4. Averaging and agreement. Scores change for cells with several eligible runs.
5. Comparisons, verdicts and proven representatives.

Measuring memory per suite is separate work, needed before memory can be a goal.

`docs/SCORING.md`, `docs/GUARANTEES.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOY.md` and the invariants in `CLAUDE.md` change with the step that affects them.

## Testing

- Rank ranges on a small hand-worked field, including ties and a pair with too few families.
- The averaging, copy-removal and matching-setup rules on fixture bundles.
- Agreement on the Nemotron and Qwen4 cases above.
- Verdicts: one case for each row of the table, plus a lever inside the digest, one outside it, two levers at once, and an undeclared difference.
- Step 1 leaves every snapshot row and alpha's `rowsDigest` unchanged.

## Left to the builder

Module and file names, the t and chi-square implementations, snapshot field layout beyond what is stated, and visual styling.

## Open

- The cause of Nemotron's 7.3-point gap. If a setting outside the config digest caused it, row identity needs its own fix.
- Sharper ranges need more independent item families. For Qwen4, run noise is about a quarter of the variance, so unlimited repeats would narrow its margin by only about 13%.

## Amendment: scores merge across submissions

Carl, 2026-12-25: "Run averages should be cross-contributor, with scores displaying an aggregate of accepted runs", merged "pretty widely across submissions"; "How will this run and perform on X hardware" is a UI filter rather than scoring. Where this section differs from section 1, it wins.

- **Row identity is the config digest.** A row merges every contributor and machine.
- **Every accepted complete run counts, equally.** Accepted means listed in the dataset manifest. Setup (runtime version, context size, flags, compute backend) no longer decides what counts. Copies still count once, stale prompts and incomplete bundles never count, and a failed answer is still a failure. The remedy for a broken run stays the same: take its bundle out of the manifest.
- **Tokens come from every run; wall time, speed and memory from one machine.** Tokens do not depend on the machine, so a cell averages them over all its runs, like the score. Averaging the others over different machines means nothing. The row's machine is the one whose runs cover the most headline suites (side suites never enter the headline cost), then the most suites of any kind, then the one with the most runs, then the one with the newest run. A suite that machine did not run keeps its tokens, and its wall time, speed and memory are unmeasured. The row's total wall time is then unknown, never a partial sum, and it has no efficiency.
- **Each run records its contributor, machine and cost**, so a hardware filter can be built from the snapshot alone.
- **Agreement matches runs within a contributor and machine.** Run `j` of one contributor on one machine is one pass. The label names the contributors when there are several: `5 runs, 3 contributors, agree`. Disagreement between machines or runtime versions shows as disagreement.
- **Confirmed** is unchanged: three runs of every headline suite, by anyone, that agree and have no server errors.
