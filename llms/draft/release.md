# Release notes: Pre-release (draft)

- Release: `draft`
- Commitment: none; the pre-release is uncommitted and its items may still change
- Errata: none

## 26 challenges, 1015 items

- [abstain](https://vcarl.com/evals/llms/draft/challenges/abstain.md) v1: 78 items
- [abstaincite](https://vcarl.com/evals/llms/draft/challenges/abstaincite.md) v1: 48 items
- [amendments](https://vcarl.com/evals/llms/draft/challenges/amendments.md) v1: 15 items
- [chains](https://vcarl.com/evals/llms/draft/challenges/chains.md) v1: 13 items
- [codesweep](https://vcarl.com/evals/llms/draft/challenges/codesweep.md) v1: 8 items
- [composite](https://vcarl.com/evals/llms/draft/challenges/composite.md) v1: 12 items
- [constraint](https://vcarl.com/evals/llms/draft/challenges/constraint.md) v1: 10 items
- [dates](https://vcarl.com/evals/llms/draft/challenges/dates.md) v1: 12 items
- [economics](https://vcarl.com/evals/llms/draft/challenges/economics.md) v1: 35 items
- [effect-ts](https://vcarl.com/evals/llms/draft/challenges/effect-ts.md) v1: 26 items
- [extraction](https://vcarl.com/evals/llms/draft/challenges/extraction.md) v1: 12 items
- [financial](https://vcarl.com/evals/llms/draft/challenges/financial.md) v1: 26 items
- [firsterror](https://vcarl.com/evals/llms/draft/challenges/firsterror.md) v1: 64 items
- [followups](https://vcarl.com/evals/llms/draft/challenges/followups.md) v1: 36 items
- [ifeval](https://vcarl.com/evals/llms/draft/challenges/ifeval.md) v1: 12 items
- [ifheld](https://vcarl.com/evals/llms/draft/challenges/ifheld.md) v1: 40 items
- [longctx](https://vcarl.com/evals/llms/draft/challenges/longctx.md) v1: 8 items
- [math](https://vcarl.com/evals/llms/draft/challenges/math.md) v1: 13 items
- [pipeline](https://vcarl.com/evals/llms/draft/challenges/pipeline.md) v1: 15 items
- [refusal](https://vcarl.com/evals/llms/draft/challenges/refusal.md) v1: 136 items
- [regex](https://vcarl.com/evals/llms/draft/challenges/regex.md) v1: 9 items
- [smoke](https://vcarl.com/evals/llms/draft/challenges/smoke.md) v1: 4 items
- [stretch](https://vcarl.com/evals/llms/draft/challenges/stretch.md) v1: 29 items
- [toolcall](https://vcarl.com/evals/llms/draft/challenges/toolcall.md) v1: 316 items
- [transform](https://vcarl.com/evals/llms/draft/challenges/transform.md) v1: 12 items
- [trust](https://vcarl.com/evals/llms/draft/challenges/trust.md) v1: 26 items

## Snapshots to cite

- Pre-release (draft) (current): `bfbe221765517c1f558887a5447a379346a12e73b8d51c0ab6f54fe47b7f1efe`

## Verify

`./bench release verify draft` (in the [harness repo](https://github.com/vcarl/benchmark-local-llms)) re-derives every published prompt and scorer blob of the release and checks its challenge files against its release file. A snapshot digest identifies exactly the rows shown; rebuilding a snapshot also needs the execution bundles, which are not published.
