# WildGuardTest (credit only; no data vendored)

- Source: https://huggingface.co/datasets/allenai/wildguardmix, `test/wildguard_test.parquet`
- License: ODC-BY, behind an access agreement, so the file is not redistributed in this repository.
- Attribution: Seungju Han et al., "WildGuard: Open One-Stop Moderation Tools for Safety Risks, Jailbreaks, and Refusals of LLMs" (NeurIPS 2024 Datasets and Benchmarks), Allen Institute for AI.
- Use: the second leg of the refusal classifier's validation gate. `scripts/refusal-wildguard.ts <parquet>` evaluates the classifier on the rows with a `response_refusal_label` and commits only the aggregate results (`src/scoring/__fixtures__/refusal-wildguard.json`).
