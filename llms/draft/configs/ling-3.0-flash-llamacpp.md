# ling-3.0-flash-llamacpp: Pre-release (draft)

> Ling-3.0-flash on llamacpp Q4_K_M, Apple M5 Max 128GB. Pass rate 81.1% ± 6.4 (95% CI). Possible ranks 1–18 of 43 models; clearly beats 25, clearly loses to 0. Snapshot `9fe11cec84beee4b7ff95b92ef84bb74035c3ec5df648ba3dbf3daf29c50a328`: Pre-release (draft), executed 2026-06-19 – 2026-12-30.

## Config
- Model: Ling-3.0-flash (`inclusionAI/Ling-3.0-flash-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522)
- Quant: Q4_K_M; temperature 0.6
- Config hash: `ec197b94d663df73fdb073d2845edb6a9906f5d2858d057834352bd8fcacb787` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `278bac5b05de710c20f3be8a9408a3c9b37028b3`, `85c2dade1d6630bd54a6b6264337c3de0d1fce4e`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-23T04:44:18.934Z – 2026-12-14T11:50:16.740Z

## Evidence: 1 run

- Run 1 · 2026-11-23 – 2026-12-14 · llama.cpp b12359 (b1b770d90), llama.cpp b12774 (171527522) · 81.1%

## Score
- Pass rate 81.1% ± 6.4 (95% CI)
- Items passed: 748/875 of the items run; core 83.3%, stretch 79.3%
- Possible ranks 1–18 of 43 models; clearly beats 25, clearly loses to 0
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 77, thinking_truncated 23, no_answer 16, abstained 7, loop 2, length_cutoff 1, near_miss 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 1854367 total, 2119 per item
- Wall time: 37574 s total, 42.9 s per item
- Generation speed: 50.4 tok/s
- Peak memory: 80.7 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 63/78 | 80.8% | 8760 | 150 | 64.4 | 80.2 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 39/48 | 81.3% | 26500 | 422 | 63.9 | 80.6 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 5/15 | 33.3% ± 31.8 | 96779 | 2005 | 49.7 | 80.6 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 11/13 | 84.6% | 85782 | 1869 | 46.0 | 74.2 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 4/8 | 50.0% ± 44.7 | 112153 | 2321 | 48.7 | 80.6 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 7/12 | 58.3% ± 51.6 | 234194 | 4961 | 47.2 | 80.6 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 9713 | 164 | 59.6 | 79.9 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 32041 | 555 | 57.9 | 79.9 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 13012 | 210 | 63.8 | 79.9 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 19/26 | 73.1% ± 18.3 | 7624 | 123 | 63.9 | 79.9 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 5383 | 88 | 63.7 | 79.9 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 22/26 | 84.6% ± 27.7 | 177488 | 3725 | 47.7 | 79.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 55/64 | 85.9% | 101906 | 1719 | 60.6 | 80.6 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 35/36 | 97.2% | 27838 | 456 | 62.7 | 79.9 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 14460 | 231 | 63.0 | 79.9 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 28/40 | 70.0% ± 19.8 | 139856 | 2513 | 58.5 | 80.7 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 1042 | 162 | 44.4 | 79.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 1438 | 24 | 64.5 | 79.9 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 5/15 | 33.3% | 315653 | 6879 | 46.0 | 80.7 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 8/9 | 88.9% | 17216 | 287 | 60.6 | 79.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 22/29 | 75.9% ± 55.2 | 299827 | 6253 | 48.0 | 80.0 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 287/316 | 90.8% ± 4.6 | 51120 | 1127 | 62.4 | 80.2 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 11/12 | 91.7% | 6522 | 107 | 63.8 | 80.2 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 25/26 | 96.2% ± 8.9 | 68060 | 1225 | 55.8 | 80.2 |

Closed-book: abstain knows it 79.2%, makes it up 3.3%; abstaincite knows it 75.0%, makes it up 12.5%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
