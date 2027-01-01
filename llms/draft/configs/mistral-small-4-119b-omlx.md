# mistral-small-4-119b-omlx: Pre-release (draft)

> Mistral-Small-4-119B-2603 on omlx 4bit, Apple M5 Max 128GB. Pass rate 72.7% ± 6.0 (95% CI). Possible ranks 8–25 of 43 models; clearly beats 18, clearly loses to 7. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Mistral-Small-4-119B-2603 (`mlx-community/Mistral-Small-4-119B-2603-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 0.7
- Config hash: `0875bcbc64794d92f39ce9b1636e3f16b0d6fb0eda64ea74c0f504fff460891a` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`, `f423a936dbf47fbd8483dbba9d46d3f9e05e6b24`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-26T17:39:41.417Z – 2026-12-14T05:38:09.374Z

## Evidence: 1 run

- Run 1 · 2026-11-26 – 2026-12-14 · omlx 0.6.3, omlx 0.8.5 · 72.7%

## Score
- Pass rate 72.7% ± 6.0 (95% CI)
- Items passed: 706/875 of the items run; core 72.4%, stretch 73.4%
- Possible ranks 8–25 of 43 models; clearly beats 18, clearly loses to 7
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 144, near_miss 13, thinking_truncated 7, abstained 3, no_answer 1, scorer_error 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 1811222 total, 2070 per item
- Wall time: 35672 s total, 40.8 s per item
- Generation speed: 52.4 tok/s
- Peak memory: 10.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 59/78 | 75.6% | 21319 | 244 | 95.1 | 9.2 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 36/48 | 75.0% | 20869 | 231 | 95.1 | 9.2 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 1/15 | 6.7% ± 15.6 | 52714 | 1081 | 50.1 | 9.2 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 10/13 | 76.9% | 48183 | 933 | 53.0 | 10.5 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 1/8 | 12.5% ± 29.6 | 108827 | 2339 | 47.0 | 9.2 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 8/12 | 66.7% ± 42.8 | 201079 | 4901 | 41.3 | 9.2 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 6740 | 77 | 91.9 | 10.5 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 11/12 | 91.7% | 33275 | 416 | 81.9 | 10.5 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 47150 | 617 | 79.1 | 10.5 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 17/26 | 65.4% ± 19.6 | 10288 | 141 | 79.2 | 10.5 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 5571 | 87 | 72.1 | 10.5 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 23/26 | 88.5% ± 28.2 | 187854 | 5086 | 37.5 | 10.5 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 39/64 | 60.9% | 219130 | 3653 | 60.8 | 9.2 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 31/36 | 86.1% | 40574 | 564 | 78.0 | 10.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 9/12 | 75.0% | 12158 | 152 | 83.8 | 10.5 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 15/40 | 37.5% ± 27.9 | 148735 | 2107 | 71.3 | 9.2 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 6/8 | 75.0% | 2641 | 216 | 30.6 | 10.5 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 5029 | 146 | 82.5 | 10.5 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 8/15 | 53.3% | 237259 | 5105 | 46.7 | 9.2 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 49465 | 874 | 57.4 | 10.5 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 14/29 | 48.3% ± 44.3 | 172230 | 3810 | 45.9 | 10.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 305/316 | 96.5% ± 1.9 | 100403 | 1712 | 74.4 | 10.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 23070 | 330 | 72.9 | 10.5 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 23/26 | 88.5% ± 18.1 | 56659 | 849 | 68.8 | 10.5 |

Closed-book: abstain knows it 85.4%, makes it up 36.7%; abstaincite knows it 54.2%, makes it up 4.2%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
