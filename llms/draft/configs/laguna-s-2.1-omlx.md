# laguna-s-2.1-omlx: Pre-release (draft)

> Laguna-S-2.1 on omlx oQ4e, Apple M5 Max 128GB. Pass rate 63.3% ± 5.9 (95% CI). Possible ranks 15–26 of 43 models; clearly beats 17, clearly loses to 14. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Laguna-S-2.1 (`mlx-community/Laguna-S-2.1-oQ4e`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: oQ4e; temperature 1
- Config hash: `a04648276efdf08ff0b7f0e3da2baed2a0b89298e4db235909602201ca25e98e` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `60cac01449e205c0ce82239d9a5abfe32c9323cc`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-23T09:26:53.097Z – 2026-12-30T18:55:31.635Z

## Evidence: 1 run

- Run 1 · 2026-11-23 – 2026-12-30 · omlx 0.6.3, omlx 0.8.5 · 63.3%

## Score
- Pass rate 63.3% ± 5.9 (95% CI)
- Items passed: 609/875 of the items run; core 64.8%, stretch 62.0%
- Possible ranks 15–26 of 43 models; clearly beats 17, clearly loses to 14
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 193, no_answer 37, abstained 16, near_miss 13, thinking_truncated 4, length_cutoff 3

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 1569728 total, 1794 per item
- Wall time: 26999 s total, 30.9 s per item
- Generation speed: 60.2 tok/s
- Peak memory: 19.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 57/78 | 73.1% | 41912 | 695 | 62.4 | 17.6 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 18/48 | 37.5% | 33819 | 559 | 62.0 | 15.9 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 1/15 | 6.7% ± 15.6 | 50237 | 952 | 55.8 | 8.2 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 5/13 | 38.5% | 66266 | 1114 | 59.6 | 18.1 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 3/8 | 37.5% ± 43.3 | 72275 | 1357 | 54.2 | 9.0 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 5/12 | 41.7% ± 39.5 | 137432 | 2291 | 60.2 | 17.8 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 429 | 9 | 77.6 | 18.1 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 8/12 | 66.7% | 74280 | 1189 | 62.8 | 18.1 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 29/35 | 82.9% ± 16.9 | 38787 | 618 | 63.7 | 18.1 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 19/26 | 73.1% ± 18.3 | 588 | 15 | 56.8 | 18.1 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1564 | 30 | 67.9 | 18.1 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 21/26 | 80.8% ± 15.4 | 204575 | 3397 | 60.4 | 18.1 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 49/64 | 76.6% | 77674 | 1307 | 61.1 | 19.5 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 22/36 | 61.1% | 4792 | 102 | 67.1 | 18.1 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 10/12 | 83.3% | 1646 | 29 | 69.0 | 18.1 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 15/40 | 37.5% ± 17.2 | 109302 | 1754 | 62.8 | 17.9 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 382 | 189 | 3.6 | 18.2 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 11/13 | 84.6% ± 22.7 | 6441 | 105 | 63.3 | 18.3 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 7/15 | 46.7% | 290153 | 4894 | 59.6 | 17.7 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 55966 | 906 | 62.1 | 18.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 13/29 | 44.8% ± 33.4 | 171081 | 2837 | 60.5 | 18.3 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 253/316 | 80.1% ± 5.4 | 33497 | 1069 | 65.1 | 18.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 7/12 | 58.3% | 2754 | 51 | 65.9 | 18.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 22/26 | 84.6% ± 17.7 | 93876 | 1529 | 61.8 | 18.5 |

Closed-book: abstain knows it 64.6%, makes it up 13.3%; abstaincite knows it 0.0%, makes it up 25.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
