/**
 * Which complete runs of one cell (config × challenge) are comparable: copies
 * of one run (legacy conversion) are dropped, and only runs in the newest run's
 * setup are counted.
 */
import type { BundleEnv, VerifiedBundle } from "../store/bundle.js";

/** The more recently started bundle; a tie goes to the lower digest. */
export const later = (a: VerifiedBundle, b: VerifiedBundle) =>
  a.header.run.startedAt > b.header.run.startedAt ||
  (a.header.run.startedAt === b.header.run.startedAt && a.digest < b.digest);

/** Sort order: most recently started first, a tie to the lower digest. */
export const newestFirst = (a: VerifiedBundle, b: VerifiedBundle) =>
  later(a, b) ? -1 : later(b, a) ? 1 : 0;

/** A field one side did not record matches anything. */
const agree = <T>(a: T | undefined, b: T | undefined, eq: (x: T, y: T) => boolean = Object.is) =>
  a === undefined || b === undefined || eq(a, b);

/** "unknown" is what a failed runtime-version probe writes: unrecorded. */
const known = (version: string) => (version === "unknown" ? undefined : version);

const sameList = (a: ReadonlyArray<string>, b: ReadonlyArray<string>) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

/** Flags without the log verbosity (`-lv N`), which does not shape output. */
const withoutVerbosity = (flags: ReadonlyArray<string>) =>
  flags.filter((f, i) => f !== "-lv" && flags[i - 1] !== "-lv");

/**
 * Same runtime version, context size, server flags (`-lv N` ignored), extra
 * arguments and compute backend. Of `compute` we compare what shapes output:
 * the backend, its build (`backendVersion`) and the GPU layer split. `flashAttn`
 * is left out (it follows from the flags and the build).
 */
export const sameSetup = (a: BundleEnv, b: BundleEnv): boolean =>
  agree(known(a.runtimeVersion), known(b.runtimeVersion)) &&
  agree(a.ctxSize, b.ctxSize) &&
  agree(a.extraArgs, b.extraArgs, sameList) &&
  agree(a.serverFlags, b.serverFlags, (x, y) =>
    sameList(withoutVerbosity(x), withoutVerbosity(y)),
  ) &&
  agree(
    a.compute,
    b.compute,
    (x, y) =>
      x.backend === y.backend &&
      agree(x.backendVersion, y.backendVersion) &&
      agree(x.gpuLayers, y.gpuLayers, (p, q) => p.offloaded === q.offloaded && p.total === q.total),
  );

export interface EligibleRuns {
  /** Newest first; averaged into the cell. */
  readonly counted: ReadonlyArray<VerifiedBundle>;
  /** Complete, but another setup than the newest: shown, not averaged. */
  readonly otherSetup: ReadonlyArray<VerifiedBundle>;
}

const keysOf = (b: VerifiedBundle) =>
  b.executions.map((e) => JSON.stringify([e.item, e.sample, e.executedAt, e.output]));

/** `complete`: one row's complete bundles of one challenge. */
export const eligibleRuns = (complete: ReadonlyArray<VerifiedBundle>): EligibleRuns => {
  const seen = new Set<string>();
  const runs: VerifiedBundle[] = [];
  for (const b of [...complete].sort(newestFirst)) {
    const keys = keysOf(b);
    if (keys.some((k) => seen.has(k))) continue; // a copy of a newer run
    for (const k of keys) seen.add(k);
    runs.push(b);
  }
  const newest = runs[0];
  if (newest === undefined) return { counted: [], otherSetup: [] };
  return {
    counted: runs.filter((b) => sameSetup(newest.header.env, b.header.env)),
    otherSetup: runs.filter((b) => !sameSetup(newest.header.env, b.header.env)),
  };
};
