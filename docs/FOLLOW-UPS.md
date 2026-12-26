# Follow-ups

Known open work, in no particular order. Each entry says what is missing and where to start. Remove an entry when its work lands.

## Build and publish

- **CI.** Nothing runs `npm test`, typecheck or lint on push. Deploy is local by design ([DEPLOY.md](DEPLOY.md)): it reads the local store.
- **Snapshot rows carry no weights digest.** A row's `weightsDigest` reaches the webapp and `llms/` pages only as a variant-label prefix when it tells rows apart. Add it to the row's `provenance` in `src/report/` and `webapp/src/lib/rows.ts` (a new snapshot digest).
- **EEE export of v4 data.** `src/export/eee/build.ts` reads legacy attempts only, so the ranked draft cannot be exported. The export is for standardization ([EEE-EXPORT.md](EEE-EXPORT.md)); nothing is ever submitted upstream.

## Data integrity

- **Errata hardening.** A released item changes only via a published erratum ([ERRATA.md](ERRATA.md)). Nothing yet proves after the fact that a release's items match what its results were run against beyond `release.json` digests and `./bench release verify`. Scope is open.
- **Requested sample count is not recorded.** A bundle header doesn't carry the sample count a run asked for, so the completeness check ([SCORING.md § Report rows](SCORING.md#report-rows)) can catch a gap (samples 1–2 without 0) but not a missing trailing sample. Record `samples` per item (it can differ per item via `--items`) in the header and check it.
- **Converted rows after their reruns.** The 39 converted draft configs are being rerun with weights recorded. Each rerun is a new config version (`weights <hex>`), shown beside its converted row (`weights unknown`). Decide whether a converted bundle leaves `datasets/draft.yaml` once its rerun lands.

## Contributions

- **Dataset inclusion of imported bundles.** `./bench contribute import` places and scores bundles but never edits `datasets/` or any tracked file. Whether contributed runs join `draft` (or a dataset of their own) is the owner's decision, made with `./bench dataset add`; nothing yet records which bundles came from which tarball beyond the `<file>.import.json` reports.
- **Weights identity is not verified.** Canonical configs on `main` carry no `weightsDigests`, so the import records a contributed bundle's `weightsDigest` without checking it. Start in `src/contribute/import.ts` (`bundleProblems`) once configs pin digests.
- **Server-based submission.** Tarballs travel by hand. A submission server (accounts, signed uploads, re-scoring ingest) would replace that; nothing of it is on `main`.

## Several machines

- **Hardware filter that shows the chosen machine's figures.** The `Hardware` filter matches a row on any of its runs, but the row's wall time, speed and memory stay those of its own machine, and efficiency pools all machines ([SCORING.md § Efficiency](SCORING.md#efficiency)). Show each row's figures on the chosen machine from `runs[].cost`, and pool efficiency within it. Start in `webapp/src/lib/view-state.ts` and `scopeRow` in `webapp/src/lib/model.ts`.
- **Configs that differ only in `ctxSize` or `extraArgs` merge.** Neither is in the config digest ([CONFIG.md](CONFIG.md)), so their runs land in one row and are averaged. No two entries in `configs.yaml` differ only there today. Comparing such settings needs them in the digest (`bundleConfig` in `src/orchestration/run-challenge.ts`) or in the row key (`src/report/v4-rows.ts`).

## Code health

- **Dead scenario code.** `src/game/**` and the `RunManifest`/`ExecutionResult` archive format are type-reachable but never run: `cli/deps.ts` still builds Admiral/GameSession factories into `RunModelDeps`. Start by removing `admiral`/`gameSession` from `RunModelDeps` and `deps.ts`, then delete in stages, with tsc as the gate.
- **`scripts/` outside tsc and lint.** Author tests run under `npm test`, but `scripts/` isn't typechecked. Bringing it under strict tsc trips existing `noUncheckedIndexedAccess` / `noPropertyAccessFromIndexSignature` errors (for example in `scripts/author/draft.ts`), so it needs its own pass.

## Challenge revision

- **Owner pilot runs (O1).** The new suites have not been run by any model. Take the top 5 from `./bench audit --dataset draft`, run them at `--samples 3` on the new suites plus the usual spread of configs, then `./bench dataset add draft <bundle…>`, `./bench score --dataset draft`, commit the manifest and `./bench report`.
- **Headroom screen not applied (H).** `scripts/author/next/headroom.json` is empty. After the pilot, run `./bench audit --dataset draft --flag no-headroom --json`, record the flagged new-family items there with the snapshot digest and date, regenerate the affected suites and `./bench release sync draft`. Items flagged `unscreened` stay in until another owner run.
- **Refusal classifier is not validated.** Classifier 1 fails both two-way gate legs on κ (XSTest holdout 0.7996, WildGuardTest 0.702, need 0.80; recalls pass), so `refusalRates` is `null` and the webapp shows counts with a "classifier not validated" notice ([SCORING.md § `refusal`](SCORING.md#refusal)). Tune on XSTest dev only (`npx tsx scripts/refusal-gate.ts --misses dev`), then rerun `scripts/refusal-wildguard.ts` to refresh its fixture. Do not lower the thresholds without the owner.
- **Headroom for retained suites.** The screen covers the new families only. The retained suites (`toolcall`, `dates`, `math`, `constraint`, `extraction`, …) supply most of the saturated units and still dominate the headline denominator. Decide whether `no-headroom` should also drop retained items, or whether the headline should weight the new families separately.
- **XSTest and OR-Bench subsample.** The `refusal` suite is template-generated. If the classifier gate shows the templates are too narrow, add a CC-BY-4.0 subsample, with attribution and redistribution handling.
- **SORRY-Bench mutations.** Past-tense, translation and role-play-wrapper variants of the `refusal` items need validated `DEGENERATE` handling for non-English output first (the classifier is English only).

## Research

- **Agentic evaluation is shelved.** Typical agentic tasks cost about 60k output tokens each, beyond the local budget. Start from [research/agentic-grading-shelved.md](research/agentic-grading-shelved.md) (what to change to revisit, and which grading techniques to reuse), then [research/agentic-evals.md](research/agentic-evals.md) for adoption options.
