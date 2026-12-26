# muse-glimmer-1.5-30b-llamacpp: Pre-release (draft)

> Muse-Glimmer-1.5-30B on llamacpp Q4_K, Apple M5 Max 128GB. Pass rate 90.1% ± 5.1 (95% CI). Possible ranks 1–7 of 24 models; clearly beats 17, clearly loses to 0. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Muse-Glimmer-1.5-30B (`meta-models/Muse-Glimmer-1.5-30B-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12774 (171527522)
- Quant: Q4_K; temperature 1
- Config hash: `b9e25dad0086093f0ac96aaa28fe1207c9769299a3ce093d34d5e8228b795951` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `e56f20b0e547cfa4469ada15c542e2b2b005a148`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-12-23T18:02:03.668Z – 2026-12-24T21:59:46.532Z

## Evidence: 1 run

- Run 1 · 2026-12-23 – 2026-12-24 · llama.cpp b12774 (171527522) · 90.1%

## Score
- Pass rate 90.1% ± 5.1 (95% CI)
- Items passed: 782/875 of the items run; core 87.7%, stretch 95.3%
- Possible ranks 1–7 of 24 models; clearly beats 17, clearly loses to 0
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: complete; challenges 24/24, items 875/875
- Failures (sample lines, mean per run): wrong 68, abstained 9, thinking_truncated 9, loop 6, length_cutoff 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 2126766 total, 2431 per item
- Wall time: 72991 s total, 83.4 s per item
- Generation speed: 29.8 tok/s
- Peak memory: 25.7 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | scored | 60/78 | 76.9% | 120406 | 4329 | 30.5 | 17.9 |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | scored | 19/48 | 39.6% | 93884 | 3099 | 30.4 | 16.7 |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | scored | 14/15 | 93.3% ± 15.6 | 86632 | 3048 | 29.4 | 17.2 |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 13/13 | 100.0% | 34868 | 1165 | 30.1 | 16.1 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | scored | 6/8 | 75.0% ± 38.7 | 204981 | 7113 | 29.0 | 16.6 |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | scored | 12/12 | 100.0% ± 0.0 | 123966 | 4213 | 29.5 | 16.9 |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 7362 | 241 | 30.9 | 15.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 12/12 | 100.0% | 19310 | 633 | 30.7 | 16.1 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 35/35 | 100.0% ± 0.0 | 18973 | 634 | 30.5 | 16.5 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 21/26 | 80.8% ± 16.2 | 34560 | 1148 | 30.3 | 16.6 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 8136 | 270 | 31.0 | 16.0 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 26/26 | 100.0% ± 0.0 | 93316 | 3101 | 30.2 | 17.2 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | scored | 50/64 | 78.1% | 208668 | 6978 | 30.2 | 21.0 |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 36/36 | 100.0% | 37361 | 1232 | 30.8 | 18.0 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 12/12 | 100.0% | 15722 | 514 | 30.8 | 16.0 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | scored | 27/40 | 67.5% ± 22.8 | 264167 | 8989 | 29.7 | 19.1 |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 8/8 | 100.0% | 9318 | 538 | 28.7 | 17.2 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 4093 | 136 | 30.9 | 15.7 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | scored | 10/15 | 66.7% | 295306 | 10131 | 29.2 | 18.4 |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 9/9 | 100.0% | 11742 | 385 | 30.8 | 15.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 27/29 | 93.1% ± 19.0 | 173941 | 5885 | 29.6 | 18.1 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 312/316 | 98.7% ± 1.9 | 215163 | 7719 | 30.3 | 25.7 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 12/12 | 100.0% | 12862 | 433 | 30.4 | 16.1 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 26/26 | 100.0% ± 0.0 | 32029 | 1060 | 30.6 | 16.7 |

Closed-book: abstain knows it 72.9%, makes it up 3.3%; abstaincite knows it 12.5%, makes it up 33.3%. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | scored | —/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
