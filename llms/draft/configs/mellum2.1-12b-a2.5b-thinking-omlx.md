# mellum2.1-12b-a2.5b-thinking-omlx: Pre-release (draft)

> Mellum2.1-12B-A2.5B-Thinking on omlx mxfp4, Apple M5 Max 128GB. Pass rate 70.0% ± 6.9 (95% CI). Possible ranks 9–26 of 43 models; clearly beats 17, clearly loses to 8. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Mellum2.1-12B-A2.5B-Thinking (`randmaru/Mellum2.1-12B-A2.5B-Thinking-mlx-mxfp4`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: mxfp4; temperature 0.6
- Config hash: `449ef26cc3638fd71ae5261652d93df33d3115f3c91feb216948772641ee6d21` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `23246a31fcdbe3c2858108764c1789d2b4393254`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-24T03:16:58.884Z – 2026-12-11T15:11:41.616Z

## Evidence: 1 run

- Run 1 · 2026-11-24 – 2026-12-11 · omlx 0.6.3, omlx 0.8.5 · 70.0%

## Score
- Pass rate 70.0% ± 6.9 (95% CI)
- Items passed: 691/875 of the items run; core 68.1%, stretch 71.4%
- Possible ranks 9–26 of 43 models; clearly beats 17, clearly loses to 8
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 124, abstained 31, loop 21, thinking_truncated 5, no_answer 3

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 2118824 total, 2422 per item
- Wall time: 12825 s total, 14.7 s per item
- Generation speed: 186.3 tok/s
- Peak memory: 7.6 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 47/78 | 60.3% | 73422 | 846 | 197.8 | 6.7 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 23/48 | 47.9% | 31916 | 162 | 200.3 | 6.7 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 2/15 | 13.3% ± 20.3 | 176930 | 967 | 185.5 | 7.1 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 9/13 | 69.2% | 79845 | 458 | 175.6 | 7.0 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 1/8 | 12.5% ± 29.6 | 130110 | 697 | 187.7 | 7.2 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 8/12 | 66.7% ± 42.8 | 167063 | 1082 | 185.4 | 7.6 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 7517 | 40 | 195.7 | 7.0 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 71305 | 394 | 182.4 | 7.0 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 33/35 | 94.3% ± 12.0 | 37759 | 204 | 192.2 | 7.0 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 14/26 | 53.8% ± 20.5 | 24693 | 132 | 194.2 | 7.0 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 11/12 | 91.7% | 9016 | 49 | 194.0 | 7.0 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 22/26 | 84.6% ± 27.7 | 129412 | 883 | 181.3 | 7.0 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 48/64 | 75.0% | 180184 | 938 | 194.5 | 7.6 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 32/36 | 88.9% | 61099 | 359 | 188.4 | 7.0 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 10/12 | 83.3% | 20826 | 112 | 190.4 | 7.0 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 23/40 | 57.5% ± 18.4 | 186331 | 1074 | 190.8 | 7.6 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 4/8 | 50.0% | 47829 | 575 | 150.6 | 7.0 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 2819 | 16 | 211.8 | 7.0 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 5/15 | 33.3% | 197648 | 1076 | 188.7 | 7.6 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 7/9 | 77.8% | 41593 | 229 | 182.9 | 7.0 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 19/29 | 65.5% ± 53.2 | 194851 | 1086 | 180.8 | 7.1 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 302/316 | 95.6% ± 2.6 | 152319 | 924 | 191.4 | 7.1 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 10/12 | 83.3% | 19783 | 109 | 187.5 | 7.1 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 74554 | 412 | 183.7 | 7.2 |

Closed-book: abstain knows it 58.3%, makes it up 10.0%; abstaincite knows it 0.0%, makes it up 4.2%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
