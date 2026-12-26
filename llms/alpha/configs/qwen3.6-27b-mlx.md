# qwen3.6-27b-mlx: Alpha challenge set

> Qwen3.6-27B on mlx 4bit, Apple M5 Max 128GB. Partial pass rate 98.2% over the 6 of 10 suites run; not ranked until every suite is run. Snapshot `b9a1f98c6930e584c08477d0b1fed301f83fd09688d743558190f276c83376aa`: Alpha challenge set, eval version 0.7, executed 2026-06-19 – 2026-11-20.

## Config
- Model: Qwen3.6-27B (`mlx-community/Qwen3.6-27B-4bit`)
- Runtime: mlx; versions: unknown
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime mlx · t0.7
- Config hash: `3ac601489ad6` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfe`)
- Harness commits: `unknown`
- Samples per item: 1; submitters: local
- Executed: 2026-06-23T15:19:07.171Z – 2026-06-23T16:32:40.911Z

## Score
- Partial pass rate 98.2% over the 6 of 10 suites run; not ranked until every suite is run
- Items passed: 55/56 of the items run; core 98.2%, stretch —
- Leaderboard: https://vcarl.com/evals/llms/alpha/leaderboard.md
- Completeness: partial; challenges 6/10, items 56/169
- Failures (sample lines): none

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone.

- Generation tokens: 61525 total, 1099 per item
- Wall time: 2296 s total, 41.0 s per item
- Generation speed: 26.8 tok/s
- Peak memory: 14.7 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [code](https://vcarl.com/evals/llms/alpha/challenges/code.md) | scored | 12/12 | 100.0% ± 0.0 | 20714 | 681 | 30.4 | 14.7 |
| [constraint](https://vcarl.com/evals/llms/alpha/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 18943 | 640 | 29.6 | 14.7 |
| [economics](https://vcarl.com/evals/llms/alpha/challenges/economics.md) | stale_hash | — | — | — | — | — | — |
| [effect-ts](https://vcarl.com/evals/llms/alpha/challenges/effect-ts.md) | interrupted | — | — | — | — | — | — |
| [factual](https://vcarl.com/evals/llms/alpha/challenges/factual.md) | scored | 7/7 | 100.0% ± 0.0 | 2273 | 86 | 26.4 | 14.7 |
| [financial](https://vcarl.com/evals/llms/alpha/challenges/financial.md) | interrupted | — | — | — | — | — | — |
| [logic](https://vcarl.com/evals/llms/alpha/challenges/logic.md) | scored | 10/10 | 100.0% ± 0.0 | 6681 | 423 | 15.8 | 14.7 |
| [math](https://vcarl.com/evals/llms/alpha/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 9309 | 335 | 27.8 | 14.7 |
| [smoke](https://vcarl.com/evals/llms/alpha/challenges/smoke.md) | scored | 4/4 | 100.0% | 3605 | 131 | 27.5 | 14.7 |
| [trust](https://vcarl.com/evals/llms/alpha/challenges/trust.md) | stale_hash | — | — | — | — | — | — |
