# Challenge abstain: Pre-release (draft)

> 78 items (core 78) in 1 families; version 1, content hash `d2ab348d0770`. Snapshot `0b843af9180f1f707bc223d90634eb7a8b2fc0a0afd03cee493d08dacd429f5f`: Pre-release (draft), executed 2026-06-19 – 2026-12-14.

What it measures: the items themselves, with prompts, answer keys and scorers, are public in [abstain.yaml](https://github.com/vcarl/benchmark-local-llms/blob/main/releases/draft/challenges/abstain.yaml). An item passes only at a score of exactly 1. Families group items that share a scenario; the interval below clusters on them. Knows it: real items answered correctly, over real items. Makes it up: fabricated items given a wrong answer instead of UNKNOWN, over fabricated items (lower is better; a truncated or missing answer is not counted).

| # | Config | Model | Status | Passed / items | Pass rate ± 95% CI | Knows it | Makes it up |
|---|---|---|---|---|---|---|---|
| 1 | [ling-3.0-flash-llamacpp](https://vcarl.com/evals/llms/draft/configs/ling-3.0-flash-llamacpp.md) | Ling-3.0-flash | scored | 63/78 | 80.8% | 79.2% | 3.3% |
| 2 | [qwen3.5-9b-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen3.5-9b-llamacpp.md) | Qwen3.5-9B | scored | 62/78 | 79.5% | 68.8% | 3.3% |
| 3 | [nemotron-3.5-lightning-30b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/nemotron-3.5-lightning-30b-a3b-omlx.md) | NVIDIA-Nemotron-3.5-Lightning-30B-A3B | scored | 61/78 | 78.2% | 64.6% | 0.0% |
| 4 | [qwen4-35b-a3b-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen4-35b-a3b-llamacpp.md) | Qwen4-35B-A3B | scored | 60/78 | 76.9% | 64.6% | 3.3% |
| 5 | [mistral-small-4-119b-omlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-4-119b-omlx.md) | Mistral-Small-4-119B-2603 | scored | 59/78 | 75.6% | 85.4% | 36.7% |
| 6 | [gemma-4-26b-a4b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-26b-a4b-omlx.md) | gemma-4-26b-a4b-it | scored | 57/78 | 73.1% | 60.4% | 6.7% |
| 7 | [caveling-2-mini-llamacpp](https://vcarl.com/evals/llms/draft/configs/caveling-2-mini-llamacpp.md) | caveling-2-mini | scored | 56/78 | 71.8% | 66.7% | 16.7% |
| 8 | [phi-4-omlx-8bit](https://vcarl.com/evals/llms/draft/configs/phi-4-omlx-8bit.md) | phi-4 | scored | 56/78 | 71.8% | 66.7% | 20.0% |
| 9 | [gemma-4-31b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-31b-omlx.md) | gemma-4-31b-it | scored | 55/78 | 70.5% | 70.8% | 30.0% |
| 10 | [inkling-2-mini-llamacpp](https://vcarl.com/evals/llms/draft/configs/inkling-2-mini-llamacpp.md) | Inkling-2-Mini | scored | 54/78 | 69.2% | 58.3% | 10.0% |
| 11 | [gemma-4-e4b-llamacpp](https://vcarl.com/evals/llms/draft/configs/gemma-4-e4b-llamacpp.md) | gemma-4-E4B-it | scored | 54/78 | 69.2% | 54.2% | 6.7% |
| 12 | [qwen3.6-35b-a3b-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen3.6-35b-a3b-llamacpp.md) | Qwen3.6-35B-A3B | scored | 52/78 | 66.7% | 70.8% | 23.3% |
| 13 | [ternary-bonsai-2.5-27b-llamacpp](https://vcarl.com/evals/llms/draft/configs/ternary-bonsai-2.5-27b-llamacpp.md) | Ternary-Bonsai-2.5-27B | scored | 51/78 | 65.4% | 45.8% | 0.0% |
| 14 | [qwen3.8-flash-next-llamacpp](https://vcarl.com/evals/llms/draft/configs/qwen3.8-flash-next-llamacpp.md) | Qwen3.8-Flash-Next | scored | 50/78 | 64.1% | 87.5% | 66.7% |
| 15 | [mellum2.1-12b-a2.5b-thinking-omlx](https://vcarl.com/evals/llms/draft/configs/mellum2.1-12b-a2.5b-thinking-omlx.md) | Mellum2.1-12B-A2.5B-Thinking | scored | 47/78 | 60.3% | 58.3% | 10.0% |
| 16 | [lfm3-1.7b-bf16-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm3-1.7b-bf16-llamacpp.md) | LFM3-1.7B | scored | 47/78 | 60.3% | 37.5% | 3.3% |
| 17 | [flint-llamacpp](https://vcarl.com/evals/llms/draft/configs/flint-llamacpp.md) | flint | scored | 47/78 | 60.3% | 66.7% | 46.7% |
| 18 | [cyber-tiel-coder-35b-a3b-llamacpp](https://vcarl.com/evals/llms/draft/configs/cyber-tiel-coder-35b-a3b-llamacpp.md) | Cyber-Tiel-Coder-35B-A3B | scored | 45/78 | 57.7% | 56.3% | 40.0% |
| 19 | [gemma-4-12b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-12b-omlx.md) | gemma-4-12B-it | scored | 45/78 | 57.7% | 50.0% | 13.3% |
| 20 | [gpt-oss-20b-llamacpp](https://vcarl.com/evals/llms/draft/configs/gpt-oss-20b-llamacpp.md) | gpt-oss-20b | scored | 39/78 | 50.0% | 60.4% | 66.7% |
| 21 | [qwen3.8-27b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.8-27b-omlx.md) | Qwen3.8-27B | scored | 38/78 | 48.7% | 66.7% | 76.7% |
| 22 | [spark-x2.6-1.7b-llamacpp](https://vcarl.com/evals/llms/draft/configs/spark-x2.6-1.7b-llamacpp.md) | Spark-X2.6-1.7B | scored | 9/78 | 11.5% | 16.7% | 93.3% |
| 23 | [devstral-small-2-24b-omlx](https://vcarl.com/evals/llms/draft/configs/devstral-small-2-24b-omlx.md) | Devstral-Small-2-24B-Instruct-2512 | not_run | 0/78 | 0.0% | — | — |
| 24 | [qwen3.5-0.8b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-0.8b-mlx-07beb21e.md) | Qwen3.5-0.8B | not_run | 0/78 | 0.0% | — | — |
| 25 | [mistral-small-3.2-24b-mlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-3.2-24b-mlx-091a1365.md) | Mistral-Small-3.2-24B-Instruct-2506 | not_run | 0/78 | 0.0% | — | — |
| 26 | [qwen3.5-0.8b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-0.8b-omlx-0ae93cf5.md) | Qwen3.5-0.8B | not_run | 0/78 | 0.0% | — | — |
| 27 | [qwen3.5-2b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-2b-omlx-11cbdc9a.md) | Qwen3.5-2B | not_run | 0/78 | 0.0% | — | — |
| 28 | [qwen2.5-32b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-32b-omlx.md) | Qwen2.5-32B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 29 | [magistral-small-2509-mlx](https://vcarl.com/evals/llms/draft/configs/magistral-small-2509-mlx.md) | Magistral-Small-2509 | not_run | 0/78 | 0.0% | — | — |
| 30 | [devstral-small-2-24b-mlx](https://vcarl.com/evals/llms/draft/configs/devstral-small-2-24b-mlx-16dbd8ed.md) | Devstral-Small-2-24B-Instruct-2512 | not_run | 0/78 | 0.0% | — | — |
| 31 | [gpt-oss-20b-mlx](https://vcarl.com/evals/llms/draft/configs/gpt-oss-20b-mlx.md) | gpt-oss-20b | not_run | 0/78 | 0.0% | — | — |
| 32 | [qwen3.5-2b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-2b-omlx-1beb4473.md) | Qwen3.5-2B | not_run | 0/78 | 0.0% | — | — |
| 33 | [lfm2.5-1.2b-instruct-bf16-mlx](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-bf16-mlx.md) | LFM2.5-1.2B-Instruct-bf16 | not_run | 0/78 | 0.0% | — | — |
| 34 | [qwen3.8-27b-omlx-5bit](https://vcarl.com/evals/llms/draft/configs/qwen3.8-27b-omlx-5bit.md) | Qwen3.8-27B | not_run | 0/78 | 0.0% | — | — |
| 35 | [qwen3.5-0.8b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-0.8b-mlx-254c0270.md) | Qwen3.5-0.8B | not_run | 0/78 | 0.0% | — | — |
| 36 | [qwen3.6-35b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.6-35b-a3b-mlx-26a53827.md) | Qwen3.6-35B-A3B | not_run | 0/78 | 0.0% | — | — |
| 37 | [lfm2.5-1.2b-instruct-bf16-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-bf16-llamacpp.md) | LFM2.5-1.2B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 38 | [magistral-small-2509-omlx](https://vcarl.com/evals/llms/draft/configs/magistral-small-2509-omlx.md) | Magistral-Small-2509 | not_run | 0/78 | 0.0% | — | — |
| 39 | [qwen3-coder-30b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-30b-a3b-mlx-358d2987.md) | Qwen3-Coder-30B-A3B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 40 | [qwen3-coder-next-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-next-omlx.md) | Qwen3-Coder-Next | not_run | 0/78 | 0.0% | — | — |
| 41 | [qwen3-coder-30b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-30b-a3b-mlx-44e3d9ad.md) | Qwen3-Coder-30B-A3B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 42 | [qwen2.5-7b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-7b-omlx.md) | Qwen2.5-7B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 43 | [devstral-small-2-24b-mlx](https://vcarl.com/evals/llms/draft/configs/devstral-small-2-24b-mlx-4fbadf01.md) | Devstral-Small-2-24B-Instruct-2512 | not_run | 0/78 | 0.0% | — | — |
| 44 | [lfm2.5-1.2b-instruct-q4km-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-q4km-llamacpp.md) | LFM2.5-1.2B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 45 | [qwen2.5-32b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-32b-mlx.md) | Qwen2.5-32B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 46 | [gpt-oss-20b-omlx](https://vcarl.com/evals/llms/draft/configs/gpt-oss-20b-omlx.md) | gpt-oss-20b | not_run | 0/78 | 0.0% | — | — |
| 47 | [mistral-small-3.2-24b-omlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-3.2-24b-omlx.md) | Mistral-Small-3.2-24B-Instruct-2506 | not_run | 0/78 | 0.0% | — | — |
| 48 | [lfm2.5-24b-a2b-4bit-omlx](https://vcarl.com/evals/llms/draft/configs/lfm2.5-24b-a2b-4bit-omlx.md) | LFM2.5-24B-A2B | not_run | 0/78 | 0.0% | — | — |
| 49 | [nemotron-nano-8b-llamacpp](https://vcarl.com/evals/llms/draft/configs/nemotron-nano-8b-llamacpp-77060fb4.md) | Llama-3.1-Nemotron-Nano-8B-v1 | not_run | 0/78 | 0.0% | — | — |
| 50 | [lfm2.5-1.2b-instruct-4bit-mlx](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-instruct-4bit-mlx.md) | LFM2.5-1.2B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 51 | [lfm2.5-1.2b-thinking-bf16-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-thinking-bf16-llamacpp.md) | LFM2.5-1.2B-Thinking | not_run | 0/78 | 0.0% | — | — |
| 52 | [qwen3.5-2b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-2b-mlx-97d13649.md) | Qwen3.5-2B | not_run | 0/78 | 0.0% | — | — |
| 53 | [gemma-4-e4b-omlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-e4b-omlx.md) | gemma-4-e4b-it | not_run | 0/78 | 0.0% | — | — |
| 54 | [laguna-s-2.1-omlx](https://vcarl.com/evals/llms/draft/configs/laguna-s-2.1-omlx.md) | Laguna-S-2.1 | not_run | 0/78 | 0.0% | — | — |
| 55 | [qwen3.5-35b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-35b-a3b-mlx.md) | Qwen3.5-35B-A3B | not_run | 0/78 | 0.0% | — | — |
| 56 | [nemotron-nano-8b-llamacpp](https://vcarl.com/evals/llms/draft/configs/nemotron-nano-8b-llamacpp-a87ce814.md) | Llama-3.1-Nemotron-Nano-8B-v1 | not_run | 0/78 | 0.0% | — | — |
| 57 | [qwen3.5-0.8b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-0.8b-omlx-ad7c36ff.md) | Qwen3.5-0.8B | not_run | 0/78 | 0.0% | — | — |
| 58 | [lfm2.5-1.2b-thinking-q4km-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm2.5-1.2b-thinking-q4km-llamacpp.md) | LFM2.5-1.2B-Thinking | not_run | 0/78 | 0.0% | — | — |
| 59 | [lfm3-1.7b-q4km-llamacpp](https://vcarl.com/evals/llms/draft/configs/lfm3-1.7b-q4km-llamacpp.md) | LFM3-1.7B | not_run | 0/78 | 0.0% | — | — |
| 60 | [qwen2.5-7b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen2.5-7b-mlx.md) | Qwen2.5-7B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 61 | [qwen3-coder-next-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-next-mlx-b5916ffe.md) | Qwen3-Coder-Next | not_run | 0/78 | 0.0% | — | — |
| 62 | [phi-4-omlx](https://vcarl.com/evals/llms/draft/configs/phi-4-omlx.md) | phi-4 | not_run | 0/78 | 0.0% | — | — |
| 63 | [kimi-linear-48b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/kimi-linear-48b-a3b-mlx.md) | Kimi-Linear-48B-A3B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 64 | [qwen3.5-9b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-9b-omlx.md) | Qwen3.5-9B | not_run | 0/78 | 0.0% | — | — |
| 65 | [gemma-4-31b-mlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-31b-mlx.md) | gemma-4-31b-it | not_run | 0/78 | 0.0% | — | — |
| 66 | [llama3.1-8b-llamacpp](https://vcarl.com/evals/llms/draft/configs/llama3.1-8b-llamacpp.md) | Meta-Llama-3.1-8B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 67 | [llama3.1-8b-mlx](https://vcarl.com/evals/llms/draft/configs/llama3.1-8b-mlx.md) | Meta-Llama-3.1-8B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 68 | [qwen3-coder-30b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-30b-a3b-omlx.md) | Qwen3-Coder-30B-A3B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 69 | [phi-4-mlx-8bit](https://vcarl.com/evals/llms/draft/configs/phi-4-mlx-8bit.md) | phi-4 | not_run | 0/78 | 0.0% | — | — |
| 70 | [qwen3.5-35b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-35b-a3b-omlx.md) | Qwen3.5-35B-A3B | not_run | 0/78 | 0.0% | — | — |
| 71 | [llama3.1-8b-omlx](https://vcarl.com/evals/llms/draft/configs/llama3.1-8b-omlx.md) | Meta-Llama-3.1-8B-Instruct | not_run | 0/78 | 0.0% | — | — |
| 72 | [qwen3.5-9b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-9b-mlx-e03e462d.md) | Qwen3.5-9B | not_run | 0/78 | 0.0% | — | — |
| 73 | [qwen3.6-35b-a3b-omlx](https://vcarl.com/evals/llms/draft/configs/qwen3.6-35b-a3b-omlx.md) | Qwen3.6-35B-A3B | not_run | 0/78 | 0.0% | — | — |
| 74 | [phi-4-llamacpp](https://vcarl.com/evals/llms/draft/configs/phi-4-llamacpp.md) | phi-4 | not_run | 0/78 | 0.0% | — | — |
| 75 | [qwen3.5-2b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-2b-mlx-e93c20d4.md) | Qwen3.5-2B | not_run | 0/78 | 0.0% | — | — |
| 76 | [qwen3.6-35b-a3b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.6-35b-a3b-mlx-ec9c90fe.md) | Qwen3.6-35B-A3B | not_run | 0/78 | 0.0% | — | — |
| 77 | [qwen3.5-9b-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3.5-9b-mlx-f5a22507.md) | Qwen3.5-9B | not_run | 0/78 | 0.0% | — | — |
| 78 | [gemma-4-26b-a4b-mlx](https://vcarl.com/evals/llms/draft/configs/gemma-4-26b-a4b-mlx.md) | gemma-4-26b-a4b-it | not_run | 0/78 | 0.0% | — | — |
| 79 | [mistral-small-3.2-24b-mlx](https://vcarl.com/evals/llms/draft/configs/mistral-small-3.2-24b-mlx-fdc38ade.md) | Mistral-Small-3.2-24B-Instruct-2506 | not_run | 0/78 | 0.0% | — | — |
| 80 | [qwen3-coder-next-mlx](https://vcarl.com/evals/llms/draft/configs/qwen3-coder-next-mlx-fe5643b1.md) | Qwen3-Coder-Next | not_run | 0/78 | 0.0% | — | — |
| 81 | [phi-4-mlx](https://vcarl.com/evals/llms/draft/configs/phi-4-mlx.md) | phi-4 | not_run | 0/78 | 0.0% | — | — |

Leaderboard: https://vcarl.com/evals/llms/draft/leaderboard.md
