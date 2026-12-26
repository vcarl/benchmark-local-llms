# qwen3.5-0.8b-omlx: Pre-release (draft)

> Qwen3.5-0.8B on omlx 4bit, Apple M5 Max 128GB. Partial pass rate 15.4% over the 15 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.5-0.8B (`mlx-community/Qwen3.5-0.8B-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime omlx · t0.7 · maxTokens 32768 · topP 0.8 · topK 20 · minP 0 · presencePenalty 1.5 · chatTemplateKwargs default · weights unknown
- Config hash: `ad7c36ff1c7b8c4363d19e3a527e9a398dfecc0a368fa6435a701b8eb7730547` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `unknown` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `2212237`, `37f9f14`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-10-23T06:46:23.276Z – 2026-11-19T06:57:56.188Z

## Evidence: 1–2 runs, agree

- Run 1 · 2026-11-17 – 2026-11-19 · omlx 0.6.3 · 15.2% · 15 of 24 suites
- Run 2 · 2026-11-19 · omlx 0.6.3 · 15.4% · 1 of 24 suites

Suites with the most changed answers:

- math: 1 → 2 of 13, 1 changed

## Score
- Partial pass rate 15.4% over the 15 of 24 suites run; not ranked until every suite is run
- Items passed: 117.5/583 of the items run; core 16.8%, stretch 18.1%
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 15/24, items 583/875
- Failures (sample lines, mean per run): wrong 420, no_answer 17.5, loop 15, near_miss 12, length_cutoff 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 74548 total, 128 per item
- Wall time: 590 s total, 1.0 s per item
- Generation speed: 284.4 tok/s
- Peak memory: 1.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 0/13 | 0.0% | 33 | 55 | 20.7 | 1.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 2/10 | 20.0% ± 30.2 | 372 | 2 | 181.9 | 1.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | not_run | — | — | — | — | — | — |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 9/35 | 25.7% ± 18.7 | 408 | 6 | 74.0 | 1.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 3/26 | 11.5% ± 13.2 | 506 | 4 | 117.6 | 1.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 3/12 | 25.0% | 1340 | 5 | 297.4 | 1.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | scored | 6/26 | 23.1% ± 14.2 | 15199 | 108 | 409.4 | 1.9 |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | scored | 2/36 | 5.6% | 2558 | 11 | 230.6 | 1.8 |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | scored | 5/12 | 41.7% | 927 | 3 | 265.1 | 1.8 |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | scored | 4/8 | 50.0% | 143 | 16 | 8.9 | 1.9 |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | scored | 1.5/13 | 11.5% ± 18.1 | 1492 | 5 | 302.5 | 1.8 |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | scored | 0/9 | 0.0% | 270 | 2 | 141.4 | 1.9 |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | scored | 0/29 | 0.0% ± 0.0 | 146 | 4 | 35.0 | 1.9 |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | scored | 76/316 | 24.1% ± 8.5 | 46774 | 245 | 308.8 | 1.9 |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | scored | 0/12 | 0.0% | 618 | 3 | 205.7 | 1.9 |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | scored | 6/26 | 23.1% ± 23.4 | 3762 | 121 | 346.2 | 1.9 |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | scored | 2/4 |
