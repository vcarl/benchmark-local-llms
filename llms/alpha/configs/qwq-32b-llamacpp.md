# qwq-32b-llamacpp: Alpha challenge set

> QwQ-32B on llamacpp Q6_K, Apple M5 Max 128GB. Pass rate 74.6% ± 8.9 (95% CI). Possible ranks 1–4 of 4 configs of this model. This model is ranked by [qwq-32b-mlx](https://vcarl.com/evals/llms/alpha/configs/qwq-32b-mlx.md). Snapshot `b9a1f98c6930e584c08477d0b1fed301f83fd09688d743558190f276c83376aa`: Alpha challenge set, eval version 0.7, executed 2026-06-19 – 2026-11-20.

## Config
- Model: QwQ-32B (`Qwen/QwQ-32B-GGUF`)
- Runtime: llamacpp; versions: unknown
- Quant: Q6_K; temperature 0.6
- Variant (what sets it apart from the model's other rows): quant Q6_K
- Config hash: `a0051e15714a` (covers weights, chat template, system prompt and sampler settings)
- Weights digest: not shown in the snapshot; the config hash covers it
- Hardware: Apple M5 Max (18 CPU cores, 40 GPU cores), 128 GB, macOS 27.0.1 (`771252e96dfe`)
- Harness commits: `unknown`
- Samples per item: 1; submitters: local
- Executed: 2026-06-23T01:09:08.766Z – 2026-06-29T10:02:37.287Z

## Score
- Pass rate 74.6% ± 8.9 (95% CI)
- Items passed: 126/169 of the items run; core 81.7%, stretch 67.8%
- Possible ranks 1–4 of 4 configs of this model
- This model is ranked by [qwq-32b-mlx](https://vcarl.com/evals/llms/alpha/configs/qwq-32b-mlx.md)
- Leaderboard: https://vcarl.com/evals/llms/alpha/leaderboard.md
- Completeness: complete; challenges 10/10, items 169/169
- Failures (sample lines): execution_error 27, wrong 1

## Cost
Wall time, speed and memory measured on Apple M5 Max 128GB; they describe that machine and runtime, not the model alone.

- Generation tokens: 147983 total, 876 per item
- Wall time: 18603 s total, 110.1 s per item
- Generation speed: 14.2 tok/s
- Peak memory: 53.0 GB

## Challenges

| Challenge | Status | Passed / items | Pass rate ± 95% CI | Gen tokens | Wall s | tok/s | Peak GB |
|---|---|---|---|---|---|---|---|
| [code](https://vcarl.com/evals/llms/alpha/challenges/code.md) | scored | 11/12 | 91.7% ± 18.3 | 14778 | 1066 | 13.9 | 43.5 |
| [constraint](https://vcarl.com/evals/llms/alpha/challenges/constraint.md) | scored | 9/10 | 90.0% ± 22.6 | 5155 | 360 | 14.4 | 44.5 |
| [economics](https://vcarl.com/evals/llms/alpha/challenges/economics.md) | scored | 34/35 | 97.1% ± 6.0 | 50325 | 3842 | 14.3 | 47.9 |
| [effect-ts](https://vcarl.com/evals/llms/alpha/challenges/effect-ts.md) | scored | 13/26 | 50.0% ± 20.6 | 11392 | 759 | 15.1 | 47.4 |
| [factual](https://vcarl.com/evals/llms/alpha/challenges/factual.md) | scored | 7/7 | 100.0% ± 0.0 | 1718 | 115 | 15.2 | 47.7 |
| [financial](https://vcarl.com/evals/llms/alpha/challenges/financial.md) | scored | 9/26 | 34.6% ± 29.9 | 19150 | 6507 | 13.9 | 53.0 |
| [logic](https://vcarl.com/evals/llms/alpha/challenges/logic.md) | scored | 10/10 | 100.0% ± 0.0 | 6914 | 457 | 15.2 | 50.0 |
| [math](https://vcarl.com/evals/llms/alpha/challenges/math.md) | scored | 13/13 | 100.0% ± 0.0 | 10159 | 706 | 14.5 | 50.8 |
| [smoke](https://vcarl.com/evals/llms/alpha/challenges/smoke.md) | scored | 4/4 | 100.0% | 3313 | 250 | 13.3 | 50.8 |
| [trust](https://vcarl.com/evals/llms/alpha/challenges/trust.md) | scored | 16/26 | 61.5% ± 32.4 | 25079 | 4541 | 13.8 | 53.0 |
