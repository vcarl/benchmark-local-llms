# qwen2.5-7b-omlx: Alpha challenge set

> Qwen2.5-7B-Instruct on omlx 4bit, Apple M5 Max 128GB. Pass rate 48.5% ± 8.9 (95% CI). Possible ranks 1–2 of 2 configs of this model. This model is ranked by [qwen2.5-7b-mlx](https://vcarl.com/evals/llms/alpha/configs/qwen2.5-7b-mlx.md). Snapshot `b9a1f98c6930e584c08477d0b1fed301f83fd09688d743558190f276c83376aa`: Alpha challenge set, eval version 0.7, executed 2026-06-19 – 2026-11-20.

## Config
- Model: Qwen2.5-7B-Instruct (`mlx-community/Qwen2.5-7B-Instruct-4bit`)
- Runtime: omlx; versions: omlx 0.6.3
- Quant: 4bit; temperature 0.7
- Variant (what sets it apart from the model's other rows): runtime omlx · topP 0.8 · topK 20 · repetitionPenalty 1.05
- Config hash: `629dccbef9e8` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfe`)
- Harness commits: `6805db5`
- Samples per item: 1; submitters: local
- Executed: 2026-10-27T02:16:34.234Z – 2026-10-27T02:21:30.470Z

## Score
- Pass rate 48.5% ± 8.9 (95% CI)
- Items passed: 82/169 of the items run; core 64.6%, stretch 33.3%
- Possible ranks 1–2 of 2 configs of this model
- This model is ranked by [qwen2.5-7b-mlx](https://vcarl.com/evals/llms/alpha/configs/qwen2.5-7b-mlx.md)
- Leaderboard: https://vcarl.com/evals/llms/alpha/leaderboard.md
- Completeness: complete; challenges 10/10, items 169/169
- Failures (sample lines): wrong 66

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone.

- Generation tokens: 25306 total, 150 per item
- Wall time: 253 s total, 1.5 s per item
- Generation speed: 100.0 tok/s
- Peak memory: 4.9 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [code](https://vcarl.com/evals/llms/alpha/challenges/code.md) | scored | 12/12 | 100.0% ± 0.0 | 972 | 10 | 98.2 | 4.8 |
| [constraint](https://vcarl.com/evals/llms/alpha/challenges/constraint.md) | scored | 7/10 | 70.0% ± 34.6 | 301 | 4 | 76.8 | 4.8 |
| [economics](https://vcarl.com/evals/llms/alpha/challenges/economics.md) | scored | 11/35 | 31.4% ± 21.4 | 2446 | 26 | 93.2 | 4.8 |
| [effect-ts](https://vcarl.com/evals/llms/alpha/challenges/effect-ts.md) | scored | 8/26 | 30.8% ± 19.0 | 477 | 7 | 66.3 | 4.8 |
| [factual](https://vcarl.com/evals/llms/alpha/challenges/factual.md) | scored | 7/7 | 100.0% ± 0.0 | 47 | 1 | 37.9 | 4.8 |
| [financial](https://vcarl.com/evals/llms/alpha/challenges/financial.md) | scored | 7/26 | 26.9% ± 18.6 | 9367 | 90 | 103.8 | 4.8 |
| [logic](https://vcarl.com/evals/llms/alpha/challenges/logic.md) | scored | 9/10 | 90.0% ± 22.6 | 582 | 6 | 91.7 | 4.8 |
| [math](https://vcarl.com/evals/llms/alpha/challenges/math.md) | scored | 7/13 | 53.8% ± 31.4 | 506 | 6 | 86.0 | 4.8 |
| [smoke](https://vcarl.com/evals/llms/alpha/challenges/smoke.md) | scored | 3/4 | 75.0% | 455 | 4 | 105.0 | 4.8 |
| [trust](https://vcarl.com/evals/llms/alpha/challenges/trust.md) | scored | 11/26 | 42.3% ± 26.9 | 10153 | 98 | 103.9 | 4.9 |
