/**
 * Which complete runs a row counts (every one but copies of one run, which
 * legacy conversion makes), and which machine its wall time, speed and memory come from.
 */
import type { VerifiedBundle } from "../store/bundle.js";

/** The more recently started bundle; a tie goes to the lower digest. */
const later = (a: VerifiedBundle, b: VerifiedBundle) =>
  a.header.run.startedAt > b.header.run.startedAt ||
  (a.header.run.startedAt === b.header.run.startedAt && a.digest < b.digest);

/** Sort order: most recently started first, a tie to the lower digest. */
export const newestFirst = (a: VerifiedBundle, b: VerifiedBundle) =>
  later(a, b) ? -1 : later(b, a) ? 1 : 0;

const keysOf = (b: VerifiedBundle) =>
  b.executions.map((e) => JSON.stringify([e.item, e.sample, e.executedAt, e.output]));

/** The separate runs among one row's complete bundles of one challenge, newest first. */
export const distinctRuns = (complete: ReadonlyArray<VerifiedBundle>): VerifiedBundle[] => {
  const seen = new Set<string>();
  const runs: VerifiedBundle[] = [];
  for (const b of [...complete].sort(newestFirst)) {
    const keys = keysOf(b);
    if (keys.some((k) => seen.has(k))) continue; // a copy of a newer run
    for (const k of keys) seen.add(k);
    runs.push(b);
  }
  return runs;
};

/**
 * The machine (`hardwareId`) a row's wall time, speed and memory come from:
 * its runs cover the most headline challenges (side challenges never enter the
 * headline cost), then the most challenges of any kind, then are the most, then
 * include the newest. Undefined without runs.
 */
export const costMachine = (
  runs: ReadonlyArray<VerifiedBundle>,
  headline: ReadonlySet<string>,
): string | undefined => {
  const byMachine = new Map<string, VerifiedBundle[]>();
  for (const b of [...runs].sort(newestFirst)) {
    const id = b.header.env.hardwareId;
    byMachine.set(id, [...(byMachine.get(id) ?? []), b]);
  }
  const suites = (bs: ReadonlyArray<VerifiedBundle>, keep: (id: string) => boolean = () => true) =>
    new Set(bs.map((b) => b.header.challenge).filter(keep)).size;
  const inHeadline = (id: string) => headline.has(id);
  // The map holds the machine of the newest run first, and the sort is stable.
  return [...byMachine].sort(
    ([, a], [, b]) =>
      suites(b, inHeadline) - suites(a, inHeadline) || suites(b) - suites(a) || b.length - a.length,
  )[0]?.[0];
};
