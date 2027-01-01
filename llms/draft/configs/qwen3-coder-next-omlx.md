# qwen3-coder-next-omlx: Pre-release (draft)

> Qwen3-Coder-Next on omlx 4bit, Apple M5 Max 128GB. Pass rate 49.2% ± 7.5 (95% CI). Possible ranks 27–35 of 43 models; clearly beats 8, clearly loses to 26. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen3-Coder-Next (`mlx-community/Qwen3-Coder-Next-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · t1 · topP 0.95 · topK 40 · weights 3b2bbfdca6c5
- Config hash: `397ceb33c21861f4deca2bb01d8951fcf4cab2febea056a7db4296b2df162fe8` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `3b2bbfdca6c5` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `bfb5743`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-27T02:02:27.966Z – 2026-12-30T06:25:43.552Z

## Evidence: 1 run

- Run 1 · 2026-11-19 – 2026-12-30 · omlx 0.6.3, omlx 0.8.5 · 49.2%

## Score
- Pass rate 49.2% ± 7.5 (95% CI)
- Items passed: 565/875 of the items run; core 56.5%, stretch 39.2%
- Possible ranks 27–35 of 43 models; clearly beats 8, clearly loses to 26
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 259, length_cutoff 19, no_answer 18, near_miss 11, abstained 3

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 453578 total, 518 per item
- Wall time: 6544 s total, 7.5 s per item
- Generation speed: 72.4 tok/s
- Peak memory: 42.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 46/78 | 59.0% | 807 | 23 | 65.5 | 42.5 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 21/48 | 43.8% | 771 | 17 | 74.6 | 42.5 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 968 | 30 | 86.9 | 42.5 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 5/13 | 38.5% | 9355 | 121 | 77.5 | 42.7 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 27642 | 343 | 82.3 | 28.2 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 2/12 | 16.7% ± 27.1 | 50536 | 866 | 58.6 | 41.5 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 8/10 | 80.0% ± 30.2 | 490 | 7 | 75.2 | 34.4 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 31241 | 322 | 98.1 | 42.7 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 19/35 | 54.3% ± 26.6 | 2987 | 38 | 79.2 | 34.4 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 15/26 | 57.7% ± 20.4 | 522 | 9 | 55.5 | 34.4 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 1179 | 16 | 75.0 | 42.6 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 12/26 | 46.2% ± 17.9 | 41814 | 430 | 97.2 | 41.0 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 47/64 | 73.4% | 111406 | 1744 | 64.6 | 35.5 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 15/36 | 41.7% | 3063 | 46 | 66.1 | 13.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 11/12 | 91.7% | 1454 | 18 | 81.7 | 42.6 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 8/40 | 20.0% ± 23.3 | 22665 | 311 | 74.3 | 14.8 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 32 | 95 | 0.3 | 42.8 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 10/13 | 76.9% ± 26.5 | 610 | 8 | 74.6 | 20.7 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 2/15 | 13.3% | 95129 | 1357 | 70.5 | 14.7 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 6/9 | 66.7% | 596 | 11 | 55.5 | 42.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 2/29 | 6.9% ± 19.0 | 1825 | 28 | 65.8 | 42.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 280/316 | 88.6% ± 5.8 | 16902 | 372 | 96.6 | 41.3 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 3/12 | 25.0% | 1307 | 22 | 59.5 | 42.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 23/26 | 88.5% ± 11.8 | 30277 | 311 | 97.7 | 41.3 |

Closed-book: abstain knows it 62.5%, makes it up 26.7%; abstaincite knows it 8.3%, makes it up 12.5%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
