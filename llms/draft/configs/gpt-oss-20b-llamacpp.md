# gpt-oss-20b-llamacpp: Pre-release (draft)

> gpt-oss-20b on llamacpp Q8_0, Apple M5 Max 128GB. Pass rate 72.8% ± 7.1 (95% CI). Possible ranks 8–26 of 43 models; clearly beats 17, clearly loses to 7. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: gpt-oss-20b (`unsloth/gpt-oss-20b-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: Q8_0; temperature 0.6
- Config hash: `4803f96ef98d892db3b15bca4a2f33919039e365bfee38e1ef28816f9851834d` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `1ac5f98`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T13:03:28.529Z – 2026-12-12T20:33:45.701Z

## Evidence: 1 run

- Run 1 · 2026-11-20 – 2026-12-12 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 72.8%

## Score
- Pass rate 72.8% ± 7.1 (95% CI)
- Items passed: 698/875 of the items run; core 71.8%, stretch 73.3%
- Possible ranks 8–26 of 43 models; clearly beats 17, clearly loses to 7
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 126, thinking_truncated 26, abstained 18, length_cutoff 3, no_answer 3, near_miss 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 907777 total, 1037 per item
- Wall time: 7036 s total, 8.0 s per item
- Generation speed: 133.7 tok/s
- Peak memory: 22.2 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 39/78 | 50.0% | 70334 | 513 | 138.5 | 14.4 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 17/48 | 35.4% | 56370 | 408 | 139.3 | 15.3 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 2/15 | 13.3% ± 20.3 | 64574 | 535 | 125.3 | 16.8 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 11/13 | 84.6% | 24806 | 186 | 134.2 | 13.3 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 0/8 | 0.0% ± 0.0 | 57835 | 458 | 128.3 | 17.9 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 6/12 | 50.0% ± 57.5 | 63890 | 480 | 133.4 | 18.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 5311 | 39 | 139.0 | 13.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 10/12 | 83.3% | 25468 | 187 | 136.7 | 14.1 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 34/35 | 97.1% ± 6.0 | 13582 | 100 | 138.9 | 14.6 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 18/26 | 69.2% ± 19.0 | 9603 | 71 | 138.8 | 14.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 3856 | 29 | 138.7 | 14.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 20/26 | 76.9% ± 31.1 | 57401 | 430 | 134.0 | 15.8 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 50/64 | 78.1% | 53018 | 397 | 138.3 | 20.5 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 34/36 | 94.4% | 21315 | 158 | 138.6 | 16.5 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 11072 | 81 | 138.9 | 16.7 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 26/40 | 65.0% ± 16.3 | 91378 | 672 | 136.5 | 21.5 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 5/8 | 62.5% | 21665 | 272 | 98.9 | 18.3 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1556 | 12 | 137.4 | 18.3 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 7/15 | 46.7% | 70928 | 538 | 133.1 | 22.1 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 4632 | 34 | 138.5 | 18.8 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 23/29 | 79.3% ± 57.0 | 72124 | 536 | 135.1 | 20.1 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 305/316 | 96.5% ± 2.4 | 67219 | 608 | 135.8 | 22.2 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 11/12 | 91.7% | 11506 | 85 | 138.4 | 22.2 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 24/26 | 92.3% ± 11.2 | 28334 | 208 | 137.4 | 22.2 |

Closed-book: abstain knows it 60.4%, makes it up 66.7%; abstaincite knows it 0.0%, makes it up 29.2%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
