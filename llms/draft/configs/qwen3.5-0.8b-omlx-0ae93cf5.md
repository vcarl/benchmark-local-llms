# qwen3.5-0.8b-omlx: Pre-release (draft)

> Qwen3.5-0.8B on omlx 4bit, Apple M5 Max 128GB. Pass rate 9.6% ± 3.9 (95% CI). Possible ranks 42–43 of 43 models; clearly beats 0, clearly loses to 41. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Qwen3.5-0.8B (`mlx-community/Qwen3.5-0.8B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3, omlx 0.8.5
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime omlx · t1 · maxTokens 32768 · topP 1 · topK 20 · minP 0 · presencePenalty 2 · chatTemplateKwargs default · weights 824b658b5593
- Config hash: `0ae93cf56cc4a61a4ec8e2a4b0be71eabb42ccb5d7964ab071fb20773dc579f5` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `824b658b5593` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `bfb5743`, `f8ef2d6fd497750be8f01a399402faa3d0f98631`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T02:03:31.856Z – 2026-12-29T10:58:10.793Z

## Evidence: 1 run

- Run 1 · 2026-11-20 – 2026-12-29 · omlx 0.6.3, omlx 0.8.5 · 9.6%

## Score
- Pass rate 9.6% ± 3.9 (95% CI)
- Items passed: 116/875 of the items run; core 9.7%, stretch 11.0%
- Possible ranks 42–43 of 43 models; clearly beats 0, clearly loses to 41
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 571, no_answer 111, loop 46, abstained 18, near_miss 8, length_cutoff 5

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 550259 total, 629 per item
- Wall time: 3713 s total, 4.2 s per item
- Generation speed: 360.9 tok/s
- Peak memory: 1.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 1/78 | 1.3% | 1818 | 8 | 305.9 | 1.3 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 19/48 | 39.6% | 1652 | 6 | 354.1 | 1.3 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 0/15 | 0.0% ± 0.0 | 1615 | 8 | 344.2 | 1.3 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 1/13 | 7.7% | 1343 | 58 | 261.6 | 1.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 26842 | 80 | 341.9 | 1.4 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 0/12 | 0.0% ± 0.0 | 3327 | 60 | 360.1 | 1.3 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 4/10 | 40.0% ± 36.9 | 364 | 2 | 325.4 | 1.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 0/12 | 0.0% | 36835 | 300 | 427.3 | 1.8 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 7/35 | 20.0% ± 16.1 | 14845 | 38 | 400.9 | 1.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 1/26 | 3.8% ± 7.9 | 924 | 5 | 258.6 | 1.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 0/12 | 0.0% | 1285 | 4 | 804.0 | 1.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 4/26 | 15.4% ± 17.0 | 90290 | 525 | 390.5 | 1.8 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 4/64 | 6.3% | 109506 | 1277 | 317.4 | 1.4 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 1/36 | 2.8% | 2699 | 46 | 412.5 | 1.8 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 2/12 | 16.7% | 1105 | 4 | 751.7 | 1.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 3/40 | 7.5% ± 12.1 | 25011 | 88 | 369.9 | 1.3 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 2/8 | 25.0% | 70 | 10 | 8.5 | 1.8 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 1/13 | 7.7% ± 16.8 | 22214 | 55 | 407.2 | 1.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 0/15 | 0.0% | 41407 | 306 | 317.9 | 1.4 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 520 | 30 | 267.2 | 1.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 147 | 49 | 37.9 | 1.8 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 59/316 | 18.7% ± 5.1 | 24497 | 188 | 324.3 | 1.8 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 476 | 32 | 307.5 | 1.8 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 7/26 | 26.9% ± 11.0 | 141467 | 533 | 394.0 | 1.8 |

Closed-book: abstain knows it 0.0%, makes it up 66.7%; abstaincite knows it 0.0%, makes it up 0.0%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 1/4 |
