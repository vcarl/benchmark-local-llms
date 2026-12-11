# Agentic evaluation: grading techniques and why it is shelved

Research date: 2026-12-04. Companion to [agentic-evals.md](agentic-evals.md) (2026-11-18), which covers which benchmarks to adopt and how to integrate them; this doc does not repeat that. Sources are primary papers, blogs and READMEs. "[unverified]" marks claims the research pass did not confirm against a primary source.

## 1. Status

Agentic evaluation is shelved for this benchmark as of 2026-12-04. The reason is cost. Artificial Analysis reports that its median output per Index task rose from 35k tokens (v4.3) to 59k (v5), and that Terminal-Bench-Science, Terminal-Bench 4.0, AA-Briefcase and FrontierCode 2.0 carry 55% of the weight but about 90% of the output tokens ([AA Index v5](https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5)). A typical agentic task therefore costs about 60k output tokens, which is beyond the current local budget of one model in memory and sequential runs on one Mac.

What would have to change to revisit:

- **Token budget per item.** Output per item must fall by roughly an order of magnitude, or generation speed must rise by the same factor. Short-episode formats are the candidates: BFCL multi-turn caps a turn at 20 steps ([BFCL v3](https://gorilla.cs.berkeley.edu/blogs/13_bfcl_v3_multi_turn.html)) and AutomationBench caps an episode at 50 steps ([AutomationBench](https://arxiv.org/html/2604.18934v1)), against 500 and 1,000 steps for the Terminal-Bench variants ([AA methodology](https://artificialanalysis.ai/methodology/intelligence-benchmarking)).
- **Turn cap.** Set 20 to 50 turns, force-failed at the cap, recorded as a failure.
- **Wall time per item.** Decide a ceiling on one Mac, then measure. No source gives Mac-class runtimes for these suites, so the earlier estimates are unmeasured. The only published runtime found is Toolathlon's ~70 minutes for 108 tasks on one frontier model at 10 parallel processes on 16 CPU / 64 GB ([Toolathlon](https://arxiv.org/html/2510.25726)); the harness runs sequentially.
- **Samples.** pass^k needs n >= k trials per task, which multiplies every figure above by k.

## 2. Grading techniques worth reusing

| Technique | Source | What it does | Judge needed |
|---|---|---|---|
| Expected/allowed diff sets | [AppWorld](https://arxiv.org/pdf/2407.18901) | Final DB diff must satisfy C_expect ⊆ diff ⊆ C_expect ∪ C_allow; anything else is collateral damage and fails | No |
| Product reward | [tau-bench](https://arxiv.org/pdf/2406.12045) | r = r_action × r_output; r_action = final DB equals the ground-truth DB, r_output = required substrings appear in agent messages | No |
| Must-pass / must-not-occur | [AutomationBench](https://arxiv.org/html/2604.18934v1) | End-state assertions, e.g. 5 must-pass + 6 must-not in one task; decoys (similar names, DRAFT/SUPERSEDED emails, timezone traps) trigger the negatives | No |
| Per-turn state check + abstention | [BFCL v3](https://gorilla.cs.berkeley.edu/blogs/13_bfcl_v3_multi_turn.html) | Every turn must pass a state check and, for read-only turns, an ordered-subset call check; categories for missing parameters and missing functions test asking instead of guessing | No |
| Atomic self-verifying composition | [tau2](https://arxiv.org/pdf/2506.07982) | Subtask = init + solution + assertion functions; 15 atomic groups gave 2,285 telecom tasks, sampled to 114; subtask count is the difficulty proxy | No (telecom) |
| Oracle = 1, no-op = 0 | [Terminal-Bench-Science](https://github.com/harbor-framework/terminal-bench-science), [Harbor example](https://huggingface.co/datasets/penfever/terminal-bench-2/blob/main/fix-code-vulnerability/tests/test.sh) | Reference solution must score exactly 1, an empty agent exactly 0; the science repo also asks for 5 oracle runs | No |
| pass^k and checkpoint credit | [tau-bench](https://arxiv.org/pdf/2406.12045), [TheAgentCompany](https://arxiv.org/html/2412.14161v3) | pass^k = E[C(c,k)/C(n,k)]; S_partial = 0.5 × (points earned / total) + 0.5 × S_full | No (29% of TheAgentCompany tasks use an LLM) |
| Scripted users | [BFCL v3](https://gorilla.cs.berkeley.edu/blogs/13_bfcl_v3_multi_turn.html) | Fixed pre-written user turns per step, plus a withheld tool injected in a later turn | No |
| Blocker gates, trajectory scan | [FrontierCode 2.0](https://cognition.com/blog/frontier-code-2.0) | Failing a blocking criterion scores 0; "fix every instance" thoroughness blockers; a trajectory scanner flags edits | Rubric |
| Validity audit | [OpenAI audit of SWE-bench Verified](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/) | Of 138 problems audited, 59.4% had material issues (35.5% narrow tests, 18.8% wide tests) | n/a |

Notes on the less obvious rows:

- **tau-bench reward.** The paper itself says r = 1 is necessary but not sufficient, since an agent can skip a policy-required confirmation. Read-only requests stay gradeable only because of the substring half.
- **AutomationBench scoring.** The harness gives zero on a guardrail violation and uses no LLM judge ([AA methodology](https://artificialanalysis.ai/methodology/intelligence-benchmarking)). Negative assertions stop shotgun strategies. Its repo reports a partial-credit fraction but the official score is strict. 72%, 91% and 84% of Opus, Gemini and GPT-5.4 failures declared success, so a "done" claim is worthless as evidence.
- **Hint-sheet solvability.** AutomationBench checks solvability by giving a hint sheet; Haiku reached 80-100% with hints.
- **Calibrated tolerance.** Terminal-Bench-Science requires every gating metric to be named in the instruction but not its threshold, and the README must explain how any tolerance was calibrated.
- **User-simulator variance.** On tau-bench retail with GPT-4o as agent, success ranged from 67.0% to 75.9% across user LLMs, a swing of about 9 points ([Lost in Simulation](https://arxiv.org/html/2601.17087v2)). tau2's own audit found simulator errors in 47% of airline and 40% of retail conversations versus 16% in telecom, where the user has tools over observable state ([tau2](https://arxiv.org/pdf/2506.07982)). No source tested a fully scripted user beyond BFCL's fixed turns. A keyed-fact-table responder is an untested idea [unverified].
- **FrontierCode scanner.** Only a figure caption was found; its mechanics are [unverified]. Scope criteria were loosened after calibration (scope failure 9.0% to 3.8%), a useful reminder that strict gates need a false-positive check. The top-score figure differs between text (47.3%) and chart (50.2%) [unverified which is right] ([FrontierCode 2.0](https://cognition.com/blog/frontier-code-2.0)).
- **Verified audit.** Contamination was also reported: frontier models reproduced gold patches. The lesson for a judge-free harness is that every asserted behavior must be derivable from the prompt; an automatic check (every asserted identifier appears in the prompt) is an untested proposal [unverified].

## 3. Cost and budget data

| Figure | Value | Source |
|---|---|---|
| Median output tokens per Index task | 35k (v4.3) to 59k (v5) | [AA Index v5](https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5) |
| Weight vs output share of Terminal-Bench-Science, Terminal-Bench 4.0, AA-Briefcase, FrontierCode 2.0 | 55% of weight, ~90% of output tokens | same |
| Step cap, Terminal-Bench (mini-swe-agent) | 500 | [AA methodology v5.0.2](https://artificialanalysis.ai/methodology/intelligence-benchmarking) |
| Step cap and shell timeout, Terminal-Bench-Science | 1,000 steps, 30 s per command | same |
| Turn cap, AutomationBench-AA | 50 | same |
| Harness and sandboxes | [Stirrup](https://github.com/ArtificialAnalysis/Stirrup), E2B | same |
| Terminal-Bench-Science agent timeout | up to 28,800 s per task | [CONTRIBUTING](https://raw.githubusercontent.com/harbor-framework/terminal-bench-science/main/CONTRIBUTING.md) |
| BFCL multi-turn step cap | 20, force-fail | [BFCL v3](https://gorilla.cs.berkeley.edu/blogs/13_bfcl_v3_multi_turn.html) |
| Toolathlon full run, 108 tasks | ~70 min, 10 processes, 16 CPU / 64 GB | [Toolathlon](https://arxiv.org/html/2510.25726) |
| AutomationBench public set | 600 tasks plus 200 simple tasks excluded from score | [AutomationBench](https://arxiv.org/html/2604.18934v1) |

Scores show how hard the cheap-to-grade formats still are: Opus 4.7 scored 9.9% and Gemini 3.1 Pro 9.6% on AutomationBench in the paper, while the repo page lists 50.3% for Opus 5 on the public set. Which is current is [unverified]. A local model on a 20-50 turn cap would likely sit near the floor, which limits what the item can discriminate.

Token cost scales with the number of tasks, the turn count and k. At 59k tokens per task, 100 tasks at k = 3 is about 17.7M output tokens per config, before prompt processing, which dominates on Apple silicon with growing contexts [unverified; arithmetic on AA's median, not a measured local figure].

## 4. What carries into the non-agentic draft revision

Three techniques need no agent loop and are planned for the 2026-12 draft revision ([design](../superpowers/specs/2026-12-04-challenge-revision-design.md)): the oracle-scores-1 / no-op-scores-0 release gate (Harbor, Terminal-Bench-Science), "fix every instance" code items (FrontierCode), and composite answers that need every component right (CritPt, [arXiv 2509.26574](https://arxiv.org/abs/2509.26574)). Must-not-occur assertions, end-state diffs and pass^k are left for when agentic evaluation is revisited.
