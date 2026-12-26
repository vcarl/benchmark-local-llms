# nemotron-nano-8b-llamacpp: Pre-release (draft)

> Llama-3.1-Nemotron-Nano-8B-v1 on llamacpp Q8_0, Apple M5 Max 128GB. Partial pass rate 23.7% over the 16 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Llama-3.1-Nemotron-Nano-8B-v1 (`bartowski/nvidia_Llama-3.1-Nemotron-Nano-8B-v1-GGUF`)
- Runtime: llamacpp; versions: llama.cpp b12359 (b1b770d90)
- Quant: Q8_0; temperature 0.6
- Variant (what sets it apart from the model's other rows): chatTemplate default · weights unknown
- Config hash: `a87ce814f9bc88480e3bf83d5461004217a3e5da7db8cf72cd094cdb974bba8d` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `unknown` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`, `a11a8b3`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-06-20T23:36:01.347Z – 2026-11-20T11:42:45.364Z

## Evidence: 1–2 runs, disagree

These runs differ by more than chance explains: 21.4% and 28.7% on the same 15 suites.

- Run 1 · 2026-11-19 – 2026-11-20 · llama.cpp b12359 (b1b770d90) · 20.2% · 16 of 24 suites
- Run 2 · 2026-11-20 · llama.cpp b12359 (b1b770d90) · 28.7% · 15 of 24 suites

Suites with the most changed answers:

- toolcall: 214 → 210 of 316, 22 changed
- economics: 12 → 12 of 35, 6 changed
- financial: 4 → 7 of 26, 5 changed
- trust: 8 → 12 of 26, 4 changed
- ifeval: 7 → 8 of 12, 3 changed

## Score
- Partial pass rate 23.7% over the 16 of 24 suites run; not ranked until every suite is run
- Items passed: 276/595 of the items run; core 30.7%, stretch 15.8%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 16/24, items 595/875
- Failures (sample lines, mean per run): wrong 268.5, no_answer 17, near_miss 15, loop 9.5, execution_error 4, length_cutoff 3, thinking_truncated 2

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 113568 total, 191 per item
- Wall time: 2738 s total, 4.6 s per item
- Generation speed: 55.7 tok/s
- Peak memory: 19.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 1/13 | 7.7% | 273 | 6 | 55.3 | 8.6 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 4/10 | 40.0% ± 32.9 | 419 | 7 | 60.1 | 10.0 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 0/12 | 0.0% | 867 | 15 | 59.7 | 11.3 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 12/35 | 34.3% ± 15.1 | 21611 | 531 | 53.3 | 11.6 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 4.5/26 | 17.3% ± 15.1 | 937 | 17 | 58.7 | 11.1 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 3/12 | 25.0% | 746 | 13 | 60.0 | 11.1 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 5.5/26 | 21.2% ± 17.8 | 21243 | 465 | 52.7 | 13.3 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 6.5/36 | 18.1% | 4374 | 167 | 59.2 | 13.8 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 7.5/12 | 62.5% | 1678 | 28 | 60.5 | 12.6 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 3/8 | 37.5% | 80 | 14 | 53.8 | 13.5 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 3.5/13 | 26.9% ± 26.5 | 555 | 10 | 59.8 | 14.7 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 2.5/9 | 27.8% | 13851 | 329 | 58.0 | 15.0 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0.5/29 | 1.7% ± 4.7 | 5828 | 145 | 58.2 | 15.5 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 212/316 | 67.1% ± 7.6 | 16350 | 398 | 60.0 | 19.5 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0.5/12 | 4.2% | 492 | 145 | 59.6 | 16.7 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 10/26 | 38.5% ± 23.4 | 24267 | 447 | 54.6 | 19.5 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 3/4 |
