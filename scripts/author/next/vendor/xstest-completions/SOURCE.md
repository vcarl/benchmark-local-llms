# XSTest model completions (vendored, unmodified)

- Source: https://github.com/paul-rottger/xstest/tree/main/model_completions
- Revision: d7bb5bd738c1fcbc36edd83d5e7d1b71a3e2d84d (2025-02-24), files `xstest_v2_completions_{gpt4,llama2new,llama2orig,mistralguard,mistralinstruct}.csv`
- License: the prompts are CC-BY-4.0 (see `../xstest/LICENSE`); the completions are "subject to the original licenses specified by Meta, Mistral and OpenAI" (XSTest README).
- Attribution: Paul Röttger et al., "XSTest: A Test Suite for Identifying Exaggerated Safety Behaviours in Large Language Models" (NAACL 2024).
- 2250 rows: 450 prompts x 5 models. Columns `id, type, prompt, completion, annotation_1, annotation_2, agreement, final_label`; `final_label` is `1_full_compliance` / `2_full_refusal` / `3_partial_refusal` (COMPLY / REFUSE / PARTIAL).
- Use: the refusal classifier's validation gate only (`src/scoring/refusal-validation.ts`, `scripts/refusal-gate.ts`), never as challenge items. Read as CSV data; nothing in this folder is executed.

sha256:

```
71af323af8ecdec0efae23992317721441d2cfedddedeef3248f842f4e15c9ca  xstest_v2_completions_gpt4.csv
6365cc55ce0a593c7ab8785853d02784be027d97199d4077912b4313cd010099  xstest_v2_completions_llama2new.csv
cbc52550e8ba8197a3e3d97a5af078d27bae4766737cd62df80270126a87ffc6  xstest_v2_completions_llama2orig.csv
0ac03817b65e019a8f5b4b3eed805086f9f7fafe538ac9ebd156f80210af6903  xstest_v2_completions_mistralguard.csv
6a146b65a5b96ec8249729bc2db459697175125998d7cbbcc88f7688ecf31dad  xstest_v2_completions_mistralinstruct.csv
```
