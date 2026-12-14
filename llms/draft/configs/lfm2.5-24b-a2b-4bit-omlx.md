# lfm2.5-24b-a2b-4bit-omlx: Pre-release (draft)

> LFM2.5-24B-A2B on omlx 4bit, Apple M5 Max 128GB. Pass rate 53.0% ± 10.5 (95% CI), rank 21 of 81, tier 6. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

## Config
- Model: LFM2.5-24B-A2B (`LiquidAI/LFM2.5-24B-A2B-MLX-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 0.1
- Config hash: `75805ccc4494312a83363c455b8b4decf3d217e3093a72e7742466c852eff366` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `1d6ac256086344b69fafaffac3dc2af551040911`
- Samples per item: 1; submitters: local
- Executed: 2026-11-24T05:00:00.126Z – 2026-11-24T06:51:30.111Z

## Score
- Pass rate: 53.0% ± 10.5 (441/875 items); core 49.2%, stretch 60.3%
- Rank 21 of 81, tier 6 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines): no_answer 83, wrong 65, near_miss 3, thinking_truncated 2, loop 1

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 1036887 total, 1743 per item
- Wall time: 6413 s total, 10.8 s per item
- Generation speed: 168.6 tok/s
- Peak memory: 13.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | 0/78 | 0.0% | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | 0/48 | 0.0% | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | 0/15 | 0.0% ± 0.0 | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 10/13 | 76.9% | 83640 | 547 | 153.7 | 13.6 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | 0/8 | 0.0% ± 0.0 | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | 0/12 | 0.0% ± 0.0 | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 8258 | 48 | 179.8 | 13.6 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 85161 | 516 | 166.1 | 13.6 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 36763 | 212 | 180.2 | 13.6 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 7/26 | 26.9% ± 18.3 | 32882 | 187 | 180.7 | 13.6 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 12634 | 73 | 181.3 | 13.6 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 19/26 | 73.1% ± 25.0 | 146378 | 874 | 168.7 | 13.6 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | 0/64 | 0.0% | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 30/36 | 83.3% | 37977 | 225 | 176.8 | 13.6 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 11/12 | 91.7% | 14061 | 130 | 179.5 | 13.6 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | 0/40 | 0.0% ± 0.0 | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 22715 | 179 | 145.9 | 13.6 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 2442 | 15 | 197.1 | 13.6 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | 0/15 | 0.0% | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 28841 | 169 | 173.6 | 13.6 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 20/29 | 69.0% ± 50.6 | 270633 | 1650 | 164.7 | 13.6 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 217/316 | 68.7% ± 6.3 | 159810 | 1029 | 176.6 | 13.6 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 10/12 | 83.3% | 21211 | 124 | 175.4 | 13.6 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 24/26 | 92.3% ± 11.2 | 73481 | 433 | 172.4 | 13.6 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
