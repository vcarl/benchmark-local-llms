# qwen3.5-9b-mlx: Pre-release (draft)

> Qwen3.5-9B on mlx 4bit, Apple M5 Max 128GB. Partial pass rate 25.0% over the 1 of 24 suites run; not ranked until every suite is run. Snapshot `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`: Pre-release (draft), executed 2026-06-19 – 2026-12-26.

## Config
- Model: Qwen3.5-9B (`mlx-community/Qwen3.5-9B-4bit`)
- Runtime: mlx; versions: mlx-lm 0.31.3
- Quant: 4bit; temperature 1
- Variant (what sets it apart from the model's other rows): runtime mlx · chatTemplateKwargs {"enable_thinking":true} · weights unknown
- Config hash: `e03e462d91c055c07997b823ae092cf537c6b34a721e6bd8e652261d8c4b9fac` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: `unknown` (prefix)
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3`)
- Harness commits: `bfb5743`
- Samples per item: 1 per run; submitters: local
- Executed: 2026-11-20T00:28:37.182Z – 2026-11-20T00:44:38.189Z

## Evidence: 1 run

- Run 1 · 2026-11-20 · mlx-lm 0.31.3 · 25.0% · 1 of 24 suites

## Score
- Partial pass rate 25.0% over the 1 of 24 suites run; not ranked until every suite is run
- Items passed: 3/12 of the items run; core 25.0%, stretch —
- Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
- Completeness: partial; challenges 1/24, items 12/875
- Failures (sample lines, mean per run): loop 8, thinking_truncated 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone. Figures are for one run of the suites: tokens averaged over all runs, the rest over the runs on that machine.

- Generation tokens: 51112 total, 4259 per item
- Wall time: 998 s total, 83.1 s per item
- Generation speed: 88.8 tok/s
- Peak memory: 5.4 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) | not_run | — | — | — | — | — | — |
| [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) | not_run | — | — | — | — | — | — |
| [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) | not_run | — | — | — | — | — | — |
| [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) | not_run | — | — | — | — | — | — |
| [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) | not_run | — | — | — | — | — | — |
| [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) | not_run | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) | not_run | — | — | — | — | — | — |
| [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) | scored | 3/12 | 25.0% | 51112 | 998 | 88.8 | 5.4 |
| [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) | not_run | — | — | — | — | — | — |
| [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) | not_run | — | — | — | — | — | — |
| [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) | not_run | — | — | — | — | — | — |
| [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) | not_run | — | — | — | — | — | — |
| [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) | not_run | — | — | — | — | — | — |
| [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) | not_run | — | — | — | — | — | — |
| [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) | not_run | — | — | — | — | — | — |
| [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) | not_run | — | — | — | — | — | — |
| [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) | not_run | — | — | — | — | — | — |
| [math](https://vcarl.com/evals/llms/draft/challenges/math.md) | not_run | — | — | — | — | — | — |
| [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) | not_run | — | — | — | — | — | — |
| [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) | not_run | — | — | — | — | — | — |
| [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) | not_run | — | — | — | — | — | — |
| [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) | not_run | — | — | — | — | — | — |
| [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) | not_run | — | — | — | — | — | — |
| [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) | not_run | — | — | — | — | — | — |

## Side results

Outside the pass rate, rank and completeness.

| Challenge | Status | Passed / items |
|---|---|---|
| [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) | not_run | 0/136 |
| [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) | not_run | 0/4 |
