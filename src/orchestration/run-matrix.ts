/**
 * Matrix runner — the outer loop over a matched set of configurations and
 * challenges. Each executed challenge gets its own server, booted and torn down
 * inside an Effect.scoped, so the server's peak memory is that challenge's
 * alone. A challenge a sealed bundle already holds boots nothing (`heldOutcome`).
 *
 * Strictly sequential: a server is released before the next boots, so one local
 * model is in memory at a time. Failure isolation: a boot failure SKIPs that
 * cell and the rest of the row without another boot (a weights digest failure,
 * the whole row); a per-cell store error marks that cell ERROR and the row
 * continues.
 */
import type { CommandExecutor, FileSystem, HttpClient, Path } from "@effect/platform";
import { Effect, Either } from "effect";
import type { ResolvedChallenge, ResolvedItem } from "../config/challenges.js";
import type { ResolvedConfiguration } from "../config/configurations.js";
import type { ChatCompletion } from "../llm/chat-completion.js";
import type { Runtime } from "../schema/enums.js";
import type { Held } from "../store/store-index.js";
import { weightsDigest, weightsSource } from "../store/weights.js";
import {
  heldOutcome,
  modelFromConfig,
  type RunChallengeInput,
  type RunEnv,
  runChallengeWithServer,
} from "./run-challenge.js";
import type { RunModelDeps } from "./run-model.js";

/** `PENDING`: some items are left unscored (`skipSandboxScoring`); no score. */
export type MatrixCellStatus = "PASS" | "FAIL" | "PENDING" | "ERROR" | "SKIPPED";

export interface MatrixCell {
  readonly configId: string;
  readonly challengeStem: string;
  readonly challengeId: string;
  readonly version?: number;
  readonly status: MatrixCellStatus;
  readonly score?: number;
  readonly reason?: string;
  /** The server's last output lines when it failed to start (`ModelLoadError.logTail`). */
  readonly logTail?: string;
}

export interface MatrixChallenge {
  readonly stem: string;
  readonly resolved: ResolvedChallenge;
}

export interface RunMatrixInput {
  readonly configs: ReadonlyArray<ResolvedConfiguration>;
  readonly challenges: ReadonlyArray<MatrixChallenge>;
  readonly store: string;
  readonly release: string;
  readonly runId: string;
  readonly contributor: string;
  readonly env: RunEnv;
  /** See `RunChallengeInput.present`. */
  readonly present: ReadonlyArray<Held>;
  readonly deps: RunModelDeps;
  /** See `RunChallengeInput.ownRunOnly`. */
  readonly ownRunOnly?: boolean;
  readonly noSkip?: boolean;
  /** See `RunChallengeInput.skipSandboxScoring`. */
  readonly skipSandboxScoring?: boolean;
  /** Samples per item of a challenge (see `RunChallengeInput.samplesOf`); default 1. */
  readonly samplesOf?: (challengeId: string, item: ResolvedItem) => number;
  readonly onCell?: (
    cell: MatrixCell,
    configIndex: number,
    configTotal: number,
  ) => Effect.Effect<void>;
}

/** A boot error's tag and reason (a tagged error's `String()` is only its tag) and its server log tail. */
const bootFailure = (e: unknown): Pick<MatrixCell, "reason" | "logTail"> => {
  const f = (typeof e === "object" && e !== null ? e : {}) as Record<string, unknown>;
  return {
    reason:
      typeof f["reason"] === "string"
        ? `${typeof f["_tag"] === "string" ? `${f["_tag"]}: ` : ""}${f["reason"]}`
        : String(e),
    ...(typeof f["logTail"] === "string" ? { logTail: f["logTail"] } : {}),
  };
};

export const runMatrix = (
  input: RunMatrixInput,
): Effect.Effect<
  ReadonlyArray<MatrixCell>,
  never,
  | FileSystem.FileSystem
  | Path.Path
  | CommandExecutor.CommandExecutor
  | HttpClient.HttpClient
  | ChatCompletion
> =>
  Effect.gen(function* () {
    const cells: MatrixCell[] = [];
    const total = input.configs.length;
    let configIndex = 0;
    // One probe per distinct runtime per sweep.
    const versions = new Map<Runtime, string>();

    for (const config of input.configs) {
      configIndex += 1;
      const here = configIndex;

      const row: MatrixCell[] = [];
      yield* Effect.gen(function* () {
        const weights = yield* weightsDigest(input.store, config);
        let runtimeVersion = versions.get(config.runtime);
        if (runtimeVersion === undefined) {
          runtimeVersion = yield* input.deps.runtimeVersion(config.runtime);
          versions.set(config.runtime, runtimeVersion);
        }
        const source = yield* weightsSource(config);
        const env = {
          ...input.env,
          runtimeVersion,
          ...(source === null ? {} : { weightsSource: source }),
        };
        for (const ch of input.challenges) {
          const cellInput: RunChallengeInput = {
            config,
            challenge: ch.resolved,
            store: input.store,
            release: input.release,
            runId: input.runId,
            contributor: input.contributor,
            env,
            weightsDigest: weights,
            present: input.present,
            ...(input.ownRunOnly === true ? { ownRunOnly: true } : {}),
            ...(input.noSkip === undefined ? {} : { noSkip: input.noSkip }),
            ...(input.skipSandboxScoring === true ? { skipSandboxScoring: true } : {}),
            ...(input.samplesOf === undefined
              ? {}
              : {
                  samplesOf: (item: ResolvedItem) => input.samplesOf?.(ch.resolved.id, item) ?? 1,
                }),
          };
          const held = yield* heldOutcome(cellInput);
          const result =
            held !== undefined
              ? Either.right(held)
              : yield* Effect.scoped(
                  Effect.gen(function* () {
                    const server = yield* input.deps.llmServer(modelFromConfig(config));
                    const compute = yield* server.compute;
                    return yield* runChallengeWithServer(
                      compute === undefined
                        ? cellInput
                        : { ...cellInput, env: { ...env, compute } },
                      server,
                    ).pipe(Effect.either);
                  }),
                );

          const cell: MatrixCell =
            result._tag === "Right"
              ? {
                  configId: config.id,
                  challengeStem: ch.stem,
                  challengeId: ch.resolved.id,
                  version: ch.resolved.version,
                  ...(result.right.pending > 0
                    ? { status: "PENDING" as const }
                    : {
                        status: result.right.aggregate.passed ? "PASS" : "FAIL",
                        score: result.right.aggregate.score,
                      }),
                }
              : {
                  configId: config.id,
                  challengeStem: ch.stem,
                  challengeId: ch.resolved.id,
                  status: "ERROR",
                  reason: String(result.left),
                };

          if (input.onCell !== undefined) yield* input.onCell(cell, here, total);
          row.push(cell);
        }
      }).pipe(
        Effect.catchAll((bootErr) =>
          Effect.gen(function* () {
            const skipped = input.challenges.slice(row.length).map(
              (ch): MatrixCell => ({
                configId: config.id,
                challengeStem: ch.stem,
                challengeId: ch.resolved.id,
                status: "SKIPPED",
                ...bootFailure(bootErr),
              }),
            );
            if (input.onCell !== undefined) {
              for (const c of skipped) yield* input.onCell(c, here, total);
            }
            row.push(...skipped);
          }),
        ),
      );

      cells.push(...row);
    }

    return cells;
  });
