# lfm2.5-1.2b-instruct-q4km-llamacpp: Pre-release (draft)

> LFM2.5-1.2B-Instruct on llamacpp Q4_K_M, Apple M5 Max 128GB. Partial pass rate 22.0% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: LFM2.5-1.2B-Instruct (`LiquidAI/LFM2.5-1.2B-Instruct-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90)
- Quant: Q4_K_M; temperature 0.1
- Variant (what sets it apart from the model's other rows): quant Q4_K_M · weights b1b3de114215
- Config hash: `543109608b3f64a6f08f26e83ef2fb9bd90a4a6ddad9927d5d28bf34809520ba` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `b1b3de114215` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `e77223a`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T22:52:48.064Z – 2026-11-20T23:02:05.270Z

## Evidence: 1 run

- Run 1 · 2026-11-20 · llama.cpp b12359 (b1b770d90) · 22.0% · 16 of 24 suites

## Score
- Partial pass rate 22.0% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 198/595 of the items run; core 28.0%, stretch 15.6%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 331, near_miss 43, length_cutoff 13, no_answer 10

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 94700 total, 159 per item
- Wall time: 288 s total, 0.5 s per item
- Generation speed: 400.4 tok/s
- Peak memory: 5.2 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 0/13 | 0.0% | 1941 | 5 | 398.0 | 1.6 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 6/10 | 60.0% ± 36.9 | 340 | 1 | 399.0 | 1.6 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 0/12 | 0.0% | 15534 | 39 | 401.3 | 1.7 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 7/35 | 20.0% ± 17.6 | 2685 | 8 | 399.4 | 1.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 3/26 | 11.5% ± 13.2 | 541 | 2 | 394.9 | 1.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 6/12 | 50.0% | 1197 | 3 | 402.4 | 1.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 6/26 | 23.1% ± 21.4 | 23777 | 60 | 401.2 | 2.0 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 4/36 | 11.1% | 2380 | 7 | 404.4 | 2.1 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 9/12 | 75.0% | 824 | 2 | 401.4 | 2.1 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 3/8 | 37.5% | 36 | 13 | 199.0 | 2.2 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 6/13 | 46.2% ± 31.4 | 609 | 2 | 400.9 | 2.2 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 1/9 | 11.1% | 375 | 1 | 401.0 | 2.2 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 1/29 | 3.4% ± 9.5 | 134 | 1 | 377.5 | 3.1 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 139/316 | 44.0% ± 9.9 | 23318 | 88 | 399.2 | 5.1 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 937 | 3 | 404.6 | 5.1 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 7/26 | 26.9% ± 22.3 | 20072 | 51 | 401.0 | 5.2 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 4/4 |
