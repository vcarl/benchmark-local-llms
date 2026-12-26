# qwen3.8-27b-mlx: Alpha challenge set

> Qwen3.8-27B on mlx 4bit, Apple M5 Max 128GB. Partial pass rate 46.2% over the 1 of 10 suites run; not ranked until every suite is run. Snapshot `b9a1f98c6930e584c08477d0b1fed301f83fd09688d743558190f276c83376aa`: Alpha challenge set, eval version 0.7, executed 2026-06-19 – 2026-11-20.

## Config
- Model: Qwen3.8-27B (`mlx-community/Qwen3.8-27B-4bit`)
- Runtime: mlx; versions: unknown
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime mlx · t0.7
- Config hash: `151c61534ad0` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfe`)
- Harness commits: `unknown`
- Samples per item: 1; submitters: local
- Executed: 2026-08-27T03:34:11.172Z – 2026-08-27T04:28:11.514Z

## Score
- Partial pass rate 46.2% over the 1 of 10 suites run; not ranked until every suite is run
- Items passed: 12/26 of the items run; core —, stretch 46.2%
- Leaderboard: https://vcarl.com/evals/llms/alpha/leaderboard.md
- Completeness: partial; challenges 1/10, items 26/169
- Failures (sample lines): loop 6, thinking_truncated 5, execution_error 3

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone.

- Generation tokens: 54570 total, 2099 per item
- Wall time: 3240 s total, 124.6 s per item
- Generation speed: 22.9 tok/s
- Peak memory: 15.5 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [code](https://vcarl.com/evals/llms/alpha/challenges/code.md) | interrupted | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/alpha/challenges/constraint.md) | not_run | — | — | — | — | — | — |
| [economics](https://vcarl.com/evals/llms/alpha/challenges/economics.md) | not_run | — | — | — | — | — | — |
| [effect-ts](https://vcarl.com/evals/llms/alpha/challenges/effect-ts.md) | not_run | — | — | — | — | — | — |
| [factual](https://vcarl.com/evals/llms/alpha/challenges/factual.md) | not_run | — | — | — | — | — | — |
| [financial](https://vcarl.com/evals/llms/alpha/challenges/financial.md) | scored | 12/26 | 46.2% ± 43.1 | 54570 | 3240 | 22.9 | 15.5 |
| [logic](https://vcarl.com/evals/llms/alpha/challenges/logic.md) | not_run | — | — | — | — | — | — |
| [math](https://vcarl.com/evals/llms/alpha/challenges/math.md) | not_run | — | — | — | — | — | — |
| [smoke](https://vcarl.com/evals/llms/alpha/challenges/smoke.md) | not_run | — | — | — | — | — | — |
| [trust](https://vcarl.com/evals/llms/alpha/challenges/trust.md) | not_run | — | — | — | — | — | — |
