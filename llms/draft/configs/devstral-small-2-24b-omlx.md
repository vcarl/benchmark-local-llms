# devstral-small-2-24b-omlx: Pre-release (draft)

> Devstral-Small-2-24B-Instruct-2512 on omlx 4bit, Apple M5 Max 128GB. Pass rate 45.5% ± 7.0 (95% CI). Possible ranks 27–36 of 43 models; clearly beats 7, clearly loses to 26. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Devstral-Small-2-24B-Instruct-2512 (`mlx-community/Devstral-Small-2-24B-Instruct-2512-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 0.15
- Variant (what sets it apart from the model's other rows): runtime omlx · t0.15 · weights 005c35b95c4f
- Config hash: `02c624f0c9f0df7c1c196c6211f012f4f8bfc277beba7e4dd697711c7905a873` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `005c35b95c4f` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `d9568bc18058b904f584d6a1423a26e745d63b22`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-24T22:23:54.120Z – 2026-12-29T20:16:06.290Z

## Evidence: 1 run

- Run 1 · 2026-11-24 – 2026-12-29 · omlx 0.6.3, omlx 0.8.5 · 45.5%

## Score
- Pass rate 45.5% ± 7.0 (95% CI)
- Items passed: 543/875 of the items run; core 53.7%, stretch 34.5%
- Possible ranks 27–36 of 43 models; clearly beats 7, clearly loses to 26
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 283, no_answer 20, abstained 12, near_miss 10, length_cutoff 6, loop 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 213963 total, 245 per item
- Wall time: 7023 s total, 8.0 s per item
- Generation speed: 35.4 tok/s
- Peak memory: 15.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 45/78 | 57.7% | 648 | 30 | 31.8 | 14.8 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 24/48 | 50.0% | 434 | 19 | 32.3 | 14.8 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 1015 | 104 | 34.0 | 15.3 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 5/13 | 38.5% | 3057 | 87 | 35.7 | 15.2 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 13625 | 404 | 35.5 | 15.0 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 1/12 | 8.3% ± 21.4 | 22764 | 644 | 35.7 | 14.8 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 470 | 15 | 40.0 | 15.2 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 6/12 | 50.0% | 5602 | 155 | 37.0 | 15.2 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 14/35 | 40.0% ± 22.6 | 3367 | 101 | 34.4 | 15.2 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 14/26 | 53.8% ± 20.5 | 654 | 23 | 36.5 | 15.2 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1250 | 39 | 38.1 | 15.2 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 10/26 | 38.5% ± 25.7 | 26899 | 761 | 35.6 | 15.2 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 41/64 | 64.1% | 22714 | 786 | 36.7 | 15.1 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 18/36 | 50.0% | 2172 | 76 | 39.2 | 15.2 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 8/12 | 66.7% | 1556 | 44 | 38.5 | 15.2 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 8/40 | 20.0% ± 30.9 | 35597 | 996 | 36.0 | 15.1 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 32 | 183 | 0.3 | 15.3 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 8/13 | 61.5% ± 30.6 | 524 | 18 | 32.8 | 15.3 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 2/15 | 13.3% | 21500 | 620 | 35.7 | 15.1 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 526 | 17 | 39.3 | 15.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 4/29 | 13.8% ± 22.9 | 6025 | 175 | 36.7 | 15.3 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 280/316 | 88.6% ± 5.6 | 19017 | 912 | 35.0 | 15.3 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 3/12 | 25.0% | 768 | 27 | 38.9 | 15.3 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 17/26 | 65.4% ± 29.7 | 23747 | 787 | 36.5 | 15.5 |

Closed-book: abstain knows it 81.3%, makes it up 26.7%; abstaincite knows it 20.8%, makes it up 20.8%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
