/**
 * `audit` subcommand — per-item quality statistics over completed attempt
 * archives (each config's latest result per challenge). Read-only; never
 * rewrites an archive. Stats live in `src/audit/stats.ts`.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { Command, Options } from "@effect/cli";
import { Effect, Option } from "effect";
import { type HeadroomRow, headroom, type ItemSamples, topRows } from "../../audit/headroom.js";
import {
  type AuditOptions,
  auditItems,
  byDiscrimination,
  defaultAuditOptions,
  type ItemAudit,
  latestPerConfig,
  toObservations,
} from "../../audit/stats.js";
import { ConfigError } from "../../errors/index.js";
import { loadAttemptArchives } from "../../legacy/load-attempts.js";
import { makeLoggerLayer } from "../logger.js";

const archiveDir = Options.directory("archive-dir").pipe(
  Options.withDescription("Legacy attempt archive directory to scan"),
  Options.withDefault("./benchmark-archive"),
);
const challenge = Options.text("challenge").pipe(
  Options.optional,
  Options.withDescription("Only items of this challenge id"),
);
const dataset = Options.text("dataset").pipe(
  Options.optional,
  Options.withDescription(
    "Headroom screen over this dataset's snapshot (--snapshots-dir) instead of legacy archives; --flag no-headroom | unscreened",
  ),
);
const snapshotsDir = Options.directory("snapshots-dir").pipe(
  Options.withDefault("webapp/public/snapshots"),
  Options.withDescription("Snapshot directory (index.json, <digest>.json, details/)"),
);
const itemsOut = Options.text("items-out").pipe(
  Options.optional,
  Options.withDescription(
    "With --dataset and --flag: write the flagged items to this file, one challengeId/item per line (for ./bench run --items)",
  ),
);
const flag = Options.text("flag").pipe(
  Options.optional,
  Options.withDescription(
    "Only items carrying this flag: suspect-key | saturated | edge | zero-failure (--dataset: no-headroom | unscreened)",
  ),
);
const json = Options.boolean("json").pipe(
  Options.withDefault(false),
  Options.withDescription("Emit JSON instead of a table"),
);
const minN = Options.integer("min-n").pipe(
  Options.withDefault(defaultAuditOptions.minN),
  Options.withDescription("Minimum configs per item for suspect-key / edge flags"),
);
const edgeTop = Options.integer("edge-top").pipe(
  Options.withDefault(defaultAuditOptions.edgeTop),
  Options.withDescription("Number of highest-discrimination items flagged edge"),
);
const verbose = Options.boolean("verbose").pipe(Options.withAlias("v"), Options.withDefault(false));

const fmt = (x: number | null): string => (x === null ? "  -  " : x.toFixed(2).padStart(5));

/** Plain tab-free table: one line per item, sorted as given. */
export const formatTable = (rows: ReadonlyArray<ItemAudit>): string => {
  const head = "challenge/item\tn\tp\tspread\tdisc\tflags\ttop-wrong";
  const lines = rows.map((r) =>
    [
      `${r.challengeId}/${r.itemId}`,
      r.n,
      fmt(r.p),
      fmt(r.spread),
      fmt(r.discrimination),
      r.flags.join(",") || "-",
      r.modalWrong.map((w) => `${w.answer}x${w.count}`).join(" | ") || "-",
    ].join("\t"),
  );
  return [head, ...lines].join("\n");
};

export const selectRows = (
  rows: ReadonlyArray<ItemAudit>,
  filters: { challenge?: string | undefined; flag?: string | undefined },
): ItemAudit[] =>
  rows
    .filter((r) => filters.challenge === undefined || r.challengeId === filters.challenge)
    .filter((r) => filters.flag === undefined || r.flags.some((f) => f === filters.flag))
    .sort(byDiscrimination);

const readJson = (file: string) =>
  Effect.try({
    try: () => JSON.parse(fs.readFileSync(file, "utf8")),
    catch: (e) => new ConfigError({ path: file, message: String(e) }),
  });

/** Headroom screen over the dataset's current snapshot; k/n per item from the top rows' detail files. */
const headroomOf = (
  name: string,
  dir: string,
  args: { flag?: string | undefined; json: boolean; itemsOut?: string | undefined },
) =>
  Effect.gen(function* () {
    const index = yield* readJson(path.join(dir, "index.json"));
    const entry = index.snapshots.find((s: { dataset: string }) => s.dataset === name);
    if (entry === undefined)
      return yield* Effect.fail(
        new ConfigError({ path: dir, message: `no snapshot of dataset ${name}` }),
      );
    const snap = yield* readJson(path.join(dir, `${entry.digest}.json`));
    const rows: HeadroomRow[] = snap.rows;
    const samples = new Map<string, Map<string, readonly [number, number]>>();
    for (const r of topRows(rows, 5)) {
      const m = new Map<string, readonly [number, number]>();
      for (const [cid, c] of Object.entries(r.cells) as [string, { sourceAttempts: string[] }][])
        for (const id of c.sourceAttempts.slice(0, 1)) {
          const d = yield* readJson(path.join(dir, "details", `${id}.json`));
          for (const i of d.items as {
            item_id: string;
            score: number;
            samples?: [number, number];
          }[])
            m.set(`${cid}/${i.item_id}`, i.samples ?? [i.score === 1 ? 1 : 0, 1]);
        }
      samples.set(r.rowId, m);
    }
    const out = headroom(rows, samples as ItemSamples, { top: 5, samples: 3 }).filter(
      (o) => args.flag === undefined || o.flag === args.flag,
    );
    yield* Effect.sync(() => {
      if (args.itemsOut !== undefined)
        fs.writeFileSync(args.itemsOut, `${out.map((o) => o.item).join("\n")}\n`);
      console.log(
        args.json
          ? JSON.stringify(
              out.map(({ item, perTop, passCubed }) => ({ item, perTop, passCubed })),
              null,
              2,
            )
          : [
              "item\tflag\tk/n per top row",
              ...out.map(
                (o) => `${o.item}\t${o.flag}\t${o.perTop.map((p) => `${p.k}/${p.n}`).join(" ")}`,
              ),
            ].join("\n"),
      );
    });
  });

export const auditCommand = Command.make(
  "audit",
  { archiveDir, challenge, flag, json, minN, edgeTop, verbose, dataset, snapshotsDir, itemsOut },
  (args) =>
    Effect.gen(function* () {
      if (Option.isSome(args.dataset))
        return yield* headroomOf(args.dataset.value, args.snapshotsDir, {
          flag: Option.getOrUndefined(args.flag),
          json: args.json,
          itemsOut: Option.getOrUndefined(args.itemsOut),
        });
      const { attempts } = yield* loadAttemptArchives(args.archiveDir);
      const opts: AuditOptions = { ...defaultAuditOptions, minN: args.minN, edgeTop: args.edgeTop };
      const rows = selectRows(auditItems(toObservations(latestPerConfig(attempts)), opts), {
        challenge: Option.getOrUndefined(args.challenge),
        flag: Option.getOrUndefined(args.flag),
      });
      yield* Effect.sync(() => {
        console.log(args.json ? JSON.stringify(rows, null, 2) : formatTable(rows));
      });
    }).pipe(Effect.provide(makeLoggerLayer(args.verbose))),
).pipe(
  Command.withDescription(
    "Per-item pass rate, discrimination, suspect-key / saturated / edge / zero-failure flags across configs",
  ),
);
