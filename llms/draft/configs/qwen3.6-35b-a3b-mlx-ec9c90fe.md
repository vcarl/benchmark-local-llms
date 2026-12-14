# qwen3.6-35b-a3b-mlx: Pre-release (draft)

> Qwen3.6-35B-A3B on mlx 4bit, Apple M5 Max 128GB. Pass rate 14.9% ± 5.7 (95% CI), rank 80 of 81. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

## Config
- Model: Qwen3.6-35B-A3B (`mlx-community/Qwen3.6-35B-A3B-4bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime mlx · t0.7 · maxTokens 8192 · topP default · topK default · minP default · presencePenalty default · chatTemplateKwargs default · weights unknown
- Config hash: `ec9c90fe8b1ea51461f9d2ccd9ebe9daa3796e3e4f59e5ad598131cbfa163963` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `unknown` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `37f9f14`
- Samples per item: 1; submitters: local
- Executed: 2026-06-21T02:27:20.216Z – 2026-11-19T17:09:46.534Z

## Score
- Pass rate: 14.9% ± 5.7 (66/875 items); core 15.2%, stretch 12.9%
- Rank 80 of 81 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: partial; challenges 5/24, items 96/875
- Failures (sample lines): thinking_truncated 14, loop 12, wrong 4

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 250804 total, 2613 per item
- Wall time: 2391 s total, 24.9 s per item
- Generation speed: 126.7 tok/s
- Peak memory: 18.8 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | 0/78 | 0.0% | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | 0/48 | 0.0% | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | 0/15 | 0.0% ± 0.0 | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | scored | 9/13 | 69.2% | 30127 | 384 | 107.7 | 18.8 |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | 0/8 | 0.0% ± 0.0 | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | 0/12 | 0.0% ± 0.0 | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | scored | 10/10 | 100.0% ± 0.0 | 13621 | 110 | 124.0 | 18.8 |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | not_run | 0/12 | 0.0% | — | — | — | — |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | scored | 21/35 | 60.0% ± 23.0 | 124411 | 1117 | 133.5 | 18.8 |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | scored | 14/26 | 53.8% ± 20.5 | 60537 | 574 | 134.2 | 18.8 |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | scored | 12/12 | 100.0% | 22108 | 206 | 107.2 | 18.8 |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | not_run | 0/26 | 0.0% ± 0.0 | — | — | — | — |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | 0/64 | 0.0% | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | not_run | 0/36 | 0.0% | — | — | — | — |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | not_run | 0/12 | 0.0% | — | — | — | — |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | 0/40 | 0.0% ± 0.0 | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | not_run | 0/8 | 0.0% | — | — | — | — |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | not_run | 0/13 | 0.0% ± 0.0 | — | — | — | — |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | 0/15 | 0.0% | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | not_run | 0/9 | 0.0% | — | — | — | — |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | not_run | 0/29 | 0.0% ± 0.0 | — | — | — | — |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | not_run | 0/316 | 0.0% ± 0.0 | — | — | — | — |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | not_run | 0/12 | 0.0% | — | — | — | — |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | not_run | 0/26 | 0.0% ± 0.0 | — | — | — | — |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | not_run | 0/4 |
