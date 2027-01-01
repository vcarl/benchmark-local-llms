# mistral-small-3.2-24b-omlx: Pre-release (draft)

> Mistral-Small-3.2-24B-Instruct-2506 on omlx 4bit, Apple M5 Max 128GB. Pass rate 45.1% ± 6.4 (95% CI). Possible ranks 27–35 of 43 models; clearly beats 8, clearly loses to 26. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Mistral-Small-3.2-24B-Instruct-2506 (`mlx-community/Mistral-Small-3.2-24B-Instruct-2506-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 0.15
- Variant (what sets it apart from the model's other rows): runtime omlx · t0.15 · weights c42dc21c568f
- Config hash: `6cbe325f404c68b6bef13e60eee192bc06445f5d9552644d98f1d9c849c62529` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `c42dc21c568f` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T05:07:16.990Z – 2026-12-29T15:27:06.043Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-12-29 · omlx 0.6.3, omlx 0.8.5 · 45.1%

## Score
- Pass rate 45.1% ± 6.4 (95% CI)
- Items passed: 543/875 of the items run; core 50.6%, stretch 38.7%
- Possible ranks 27–35 of 43 models; clearly beats 8, clearly loses to 26
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 278, no_answer 35, abstained 14, loop 3, near_miss 2

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 154360 total, 176 per item
- Wall time: 5446 s total, 6.2 s per item
- Generation speed: 33.9 tok/s
- Peak memory: 13.4 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 38/78 | 48.7% | 885 | 34 | 36.1 | 12.9 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 24/48 | 50.0% | 313 | 15 | 32.8 | 12.9 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 985 | 100 | 37.0 | 13.3 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 4/13 | 30.8% | 2510 | 66 | 38.8 | 13.2 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 11180 | 311 | 38.4 | 13.3 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 10262 | 452 | 39.7 | 12.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 7/10 | 70.0% ± 34.6 | 538 | 16 | 33.8 | 13.2 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 6/12 | 50.0% | 5925 | 149 | 40.8 | 13.3 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 23/35 | 65.7% ± 17.3 | 6545 | 175 | 38.0 | 13.3 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 13/26 | 50.0% ± 20.6 | 634 | 21 | 30.3 | 13.3 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1251 | 90 | 13.9 | 13.3 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 11/26 | 42.3% ± 21.4 | 20294 | 551 | 36.8 | 13.3 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 38/64 | 59.4% | 18803 | 510 | 39.9 | 13.0 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 19/36 | 52.8% | 2173 | 68 | 43.3 | 13.3 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 10/12 | 83.3% | 1721 | 98 | 17.5 | 13.3 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 9/40 | 22.5% ± 24.3 | 13754 | 506 | 40.4 | 12.9 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 32 | 442 | 0.1 | 13.3 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 9/13 | 69.2% ± 29.0 | 770 | 22 | 39.6 | 13.3 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 3/15 | 20.0% | 14471 | 383 | 39.6 | 13.0 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 6/9 | 66.7% | 588 | 51 | 11.5 | 13.3 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 6/29 | 20.7% ± 22.3 | 5094 | 136 | 39.0 | 13.3 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 279/316 | 88.3% ± 5.9 | 21350 | 863 | 40.3 | 13.4 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 2/12 | 16.7% | 765 | 25 | 43.3 | 13.4 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 18/26 | 69.2% ± 29.5 | 13517 | 363 | 37.5 | 13.4 |

Closed-book: abstain knows it 68.8%, makes it up 10.0%; abstaincite knows it 29.2%, makes it up 4.2%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
