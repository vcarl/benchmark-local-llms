# qwen3.6-27b-llamacpp-q8: Alpha challenge set

> Qwen3.6-27B on llamacpp Q8_0, Apple M5 Max 128GB. Partial pass rate 95.0% over the 5 of 10 suites run; not ranked until every suite is run. Snapshot `b9a1f98c6930e584c08477d0b1fed301f83fd09688d743558190f276c83376aa`: Alpha challenge set, eval version 0.7, executed 2026-06-19 – 2026-11-20.

## Config
- Model: Qwen3.6-27B (`unsloth/Qwen3.6-27B-GGUF`)
- Runtime: llamacpp; versions: unknown
- Quant: Q8_0; temperature 0.7
- Config hash: `c13dbba16afb` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfe`)
- Harness commits: `unknown`
- Samples per item: 1; submitters: local
- Executed: 2026-06-23T23:15:41.386Z – 2026-06-24T00:25:18.765Z

## Score
- Partial pass rate 95.0% over the 5 of 10 suites run; not ranked until every suite is run
- Items passed: 57/60 of the items run; core 95.0%, stretch —
- Leaderboard: https://vcarl.com/evals/llms/alpha/leaderboard.md
- Completeness: partial; challenges 5/10, items 60/169
- Failures (sample lines): none

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone.

- Generation tokens: 50481 total, 841 per item
- Wall time: 3391 s total, 56.5 s per item
- Generation speed: 15.0 tok/s
- Peak memory: 46.1 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [code](https://vcarl.com/evals/llms/alpha/challenges/code.md) | interrupted | — | — | — | — | — | — |
| [constraint](https://vcarl.com/evals/llms/alpha/challenges/constraint.md) | interrupted | — | — | — | — | — | — |
| [economics](https://vcarl.com/evals/llms/alpha/challenges/economics.md) | stale_hash | — | — | — | — | — | — |
| [effect-ts](https://vcarl.com/evals/llms/alpha/challenges/effect-ts.md) | scored | 24/26 | 92.3% ± 11.0 | 31910 | 2143 | 14.9 | 45.0 |
| [factual](https://vcarl.com/evals/llms/alpha/challenges/factual.md) | scored | 7/7 | 100.0% ± 0.0 | 1828 | 118 | 15.8 | 45.0 |
| [financial](https://vcarl.com/evals/llms/alpha/challenges/financial.md) | interrupted | — | — | — | — | — | — |
| [logic](https://vcarl.com/evals/llms/alpha/challenges/logic.md) | scored | 9/10 | 90.0% ± 22.6 | 5898 | 385 | 15.5 | 46.1 |
| [math](https://vcarl.com/evals/llms/alpha/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 7155 | 520 | 13.9 | 46.1 |
| [smoke](https://vcarl.com/evals/llms/alpha/challenges/smoke.md) | scored | 4/4 | 100.0% | 3690 | 226 | 16.4 | 46.1 |
| [trust](https://vcarl.com/evals/llms/alpha/challenges/trust.md) | stale_hash | — | — | — | — | — | — |
