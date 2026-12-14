# qwen3.5-9b-mlx: Pre-release (draft)

> Qwen3.5-9B on mlx 4bit, Apple M5 Max 128GB. Pass rate 1.0% ± 1.9 (95% CI), rank 81 of 81. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

## Config
- Model: Qwen3.5-9B (`mlx-community/Qwen3.5-9B-4bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime mlx · chatTemplateKwargs {"enable_thinking":true} · weights unknown
- Config hash: `e03e462d91c055c07997b823ae092cf537c6b34a721e6bd8e652261d8c4b9fac` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `unknown` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `bfb5743`
- Samples per item: 1; submitters: local
- Executed: 2026-11-20T00:28:37.182Z – 2026-11-20T00:44:38.189Z

## Score
- Pass rate: 1.0% ± 1.9 (3/875 items); core 1.5%, stretch 0.0%
- Rank 81 of 81 on the [leaderboard](https://vcarl.com/evals/llms/draft/leaderboard.md)
- Completeness: partial; challenges 1/24, items 12/875
- Failures (sample lines): loop 8, thinking_truncated 1

## Cost
Measured on the hardware above; wall time and speed describe this machine and runtime, not the model alone.

- Generation tokens: 51112 total, 4259 per item
- Wall time: 998 s total, 83.1 s per item
- Generation speed: 88.8 tok/s
- Peak memory: 5.4 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | 0/78 | 0.0% | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | 0/48 | 0.0% | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | 0/15 | 0.0% ± 0.0 | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | not_run | 0/13 | 0.0% | — | — | — | — |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | 0/8 | 0.0% ± 0.0 | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | 0/12 | 0.0% ± 0.0 | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | not_run | 0/10 | 0.0% ± 0.0 | — | — | — | — |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 3/12 | 25.0% | 51112 | 998 | 88.8 | 5.4 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | not_run | 0/35 | 0.0% ± 0.0 | — | — | — | — |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | not_run | 0/26 | 0.0% ± 0.0 | — | — | — | — |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | not_run | 0/12 | 0.0% | — | — | — | — |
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
