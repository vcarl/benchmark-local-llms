/**
 * `contribute doctor`: every check a contribution depends on, run at once so a
 * contributor sees every problem in one pass. Each check reports `pass`, `warn` or
 * `fail` with the exact fix; a check that breaks becomes its own `fail`. Doctor
 * writes the latest redacted report to `<home>/doctor.json`, which `contribute
 * pack` carries, and with `--diagnostics` a redacted diagnostics tarball
 * (`<handle|unknown>-diagnostics-<date>.tar.gz`: `doctor.json`, the raw tool
 * outputs and runtime stderr tails) for the contributor to send when a failure
 * is not fixed by its stated command.
 */
import { execFile } from "node:child_process";
import { realpathSync } from "node:fs";
import * as fsp from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { Command, Options } from "@effect/cli";
import { type CommandExecutor, FileSystem, type Path } from "@effect/platform";
import { NodeHttpClient } from "@effect/platform-node";
import { Cause, Effect, Either, FiberRef, HashSet, Logger, Option, Schema as S } from "effect";
import type { ResolvedConfiguration } from "../../config/configurations.js";
import { loadMachineKey } from "../../contribute/machine-key.js";
import { Handle, writeTarGz } from "../../contribute/tarball.js";
import {
  computeOf,
  foldBootLine,
  listedBackend,
  listedDevices,
} from "../../llm/servers/compute.js";
import { llamacppServer } from "../../llm/servers/llamacpp.js";
import { resolveLlamacppGguf } from "../../llm/servers/resolve-gguf.js";
import { hfHubCache } from "../../llm/servers/resolve-mlx.js";
import { parseLlamacppVersion, probeRuntimeVersion } from "../../llm/servers/runtime-version.js";
import {
  AMD_DRM,
  CONTAINER,
  type Exec,
  probeWith,
  runtimeRunsHere,
} from "../../orchestration/hardware.js";
import type { Runtime } from "../../schema/enums.js";
import type { HardwareProfile } from "../../schema/run-manifest.js";
import { hubWeightsBytes } from "../../store/weights.js";
import { resolveMlxPython } from "../deps.js";
import {
  canonicalConfigs,
  downloadCommand,
  emit,
  fitMemory,
  homeOpt,
  hostMemory,
  installHint,
  jsonOpt,
  localState,
  memoryBytesOf,
  RELEASE,
  REPO,
  SMOKE,
  safeDirectoryFix,
  storeOpt,
} from "./contribute-common.js";
import { DEVICES, deviceHints, parseDeviceFacts } from "./device-hints.js";

/** What a run reads from the checkout; `./bench report` refuses changes to the first five too. */
const HARNESS_PATHS = ["src", "releases", "datasets", "configs.yaml", "system-prompts.yaml"];
/** The Node `docker/contributor.Dockerfile` installs (package.json `engines` requires the same major). */
const NODE_VERSION = "26.8.1";
const NODE_MAJOR = Number(NODE_VERSION.split(".")[0]);
/** Ports of the owner's demo; the start check never binds them. */
const RESERVED_PORTS = new Set([8787, 5173]);
const TAIL_LINES = 40;
const DISK_FLOOR = 50 * 2 ** 30;

export type Status = "pass" | "warn" | "fail";
export interface Check {
  readonly id: string;
  readonly status: Status;
  readonly detail: string;
  readonly fix?: string;
}

export interface RunResult {
  /** null when the command could not be started (or was killed) */
  readonly code: number | null;
  readonly stdout: string;
  readonly stderr: string;
}
/** Runs an external command; never fails. Tests inject their own. */
export type Runner = (
  cmd: string,
  args: ReadonlyArray<string>,
  o?: { readonly cwd?: string; readonly env?: Record<string, string> },
) => Effect.Effect<RunResult>;

export const nodeRunner: Runner = (cmd, args, o = {}) =>
  Effect.async<RunResult>((resume) => {
    execFile(
      cmd,
      [...args],
      {
        ...(o.cwd === undefined ? {} : { cwd: o.cwd }),
        env: { ...process.env, ...o.env },
        timeout: 120_000,
        maxBuffer: 32 * 2 ** 20,
      },
      (err, stdout, stderr) => {
        const code = err === null ? 0 : typeof err.code === "number" ? err.code : null;
        resume(
          Effect.succeed({
            code,
            stdout: String(stdout),
            stderr: code === null && err !== null ? `${stderr}${err.message}\n` : String(stderr),
          }),
        );
      },
    );
  });

/** The `raw/` name of a probe command: `perflevels`, `amdgpu-drm`, `cpuinfo`, `nvidia-smi-query-gpu-…`. */
const rawName = (cmd: string, args: ReadonlyArray<string>) =>
  cmd === "sh"
    ? args[1] === AMD_DRM
      ? "amdgpu-drm"
      : args[1] === CONTAINER
        ? "container"
        : "perflevels"
    : cmd === "cat"
      ? path.basename(args[0] ?? "cat")
      : [cmd, ...args]
          .join("-")
          .replace(/[^A-Za-z0-9._]+/g, "-")
          .replace(/-+$/, "")
          .slice(0, 60);

/** `git status --porcelain=v1 -z` → `[XY, path]` (a rename's new path). */
export const porcelainEntries = (out: string): Array<[string, string]> => {
  const parts = out.split("\0");
  const entries: Array<[string, string]> = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i] ?? "";
    if (p.length < 4) continue;
    entries.push([p.slice(0, 2), p.slice(3)]);
    if (/[RC]/.test(p.slice(0, 2))) i++;
  }
  return entries;
};

/** A command's verbatim record for `raw/<name>.txt`. */
const rawText = (cmd: string, args: ReadonlyArray<string>, r: RunResult) =>
  `$ ${[cmd, ...args].join(" ")}\nexit: ${r.code ?? "not run"}\n--- stdout\n${r.stdout}\n--- stderr\n${r.stderr}`;

export interface Local {
  readonly home: string;
  readonly hostname: string;
  readonly username: string;
}
export const localIdentity = (): Local => ({
  home: os.homedir(),
  hostname: os.hostname(),
  // Throws without a passwd entry (a container's bare uid): then there is no name to leak.
  username: Either.getOrElse(
    Either.try(() => os.userInfo().username),
    () => "",
  ),
});

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * `text` with this machine's values (each ≥3 chars) replaced, home first: the home
 * directory (resolved, and its realpath; as a substring) → `<home>`; the
 * hostname and its first DNS label → `<host>` and the user name → `<user>`, each
 * case-insensitive and only as a whole word, so a user `nvidia` leaves `nvidia-smi` intact.
 */
export const redact = (text: string, local: Local = localIdentity()): string => {
  // path.resolve("") is the cwd: an unset home redacts nothing.
  const resolved = local.home === "" ? "" : path.resolve(local.home);
  const homes = [
    resolved,
    Either.getOrElse(
      Either.try(() => (resolved === "" ? "" : realpathSync(resolved))),
      () => resolved,
    ),
  ];
  const words: Array<[string, string]> = [
    [local.hostname, "<host>"],
    [local.hostname.split(".")[0] ?? "", "<host>"],
    [local.username, "<user>"],
  ];
  let out = [...new Set(homes)]
    .filter((h) => h.length >= 3)
    .sort((a, b) => b.length - a.length)
    .reduce((t, h) => t.split(h).join("<home>"), text);
  for (const [v, r] of words)
    if (v.length >= 3)
      out = out.replace(new RegExp(`(?<![A-Za-z0-9_-])${escapeRe(v)}(?![A-Za-z0-9_-])`, "gi"), r);
  return out;
};

/** `redact` after each absolute path of `paths` (≥3 chars, longest first) is replaced by its label (`<store>`). */
export const redactPaths = (
  text: string,
  paths: ReadonlyArray<readonly [string, string]>,
  local: Local = localIdentity(),
): string =>
  redact(
    [...paths]
      .filter(([p]) => p.length >= 3)
      .sort((a, b) => b[0].length - a[0].length)
      .reduce((t, [p, label]) => t.split(p).join(label), text),
    local,
  );

/** The store and bench home as `redactPaths` takes them: absolute, so one outside the home directory is covered too. */
export const benchPaths = (o: { readonly store?: string | undefined; readonly home: string }) =>
  [
    ...(o.store === undefined ? [] : [[path.resolve(o.store), "<store>"] as const]),
    [path.resolve(o.home), "<bench-home>"] as const,
  ] as const;

export interface DoctorOptions {
  readonly home: string;
  readonly store: string;
  readonly handle?: string | undefined;
  /** config ids for the disk, fit and weights checks; default every canonical config runnable here */
  readonly configs?: ReadonlyArray<string> | undefined;
  readonly repo?: string;
  /** skip starting llama-server */
  readonly noStart?: boolean;
  readonly run?: Runner;
  /** default `$BENCH_LLAMA_SERVER`, else `llama-server` */
  readonly llamaServer?: string;
  readonly platform?: string;
  /** a config's weight size on the Hugging Face hub before download; default `hubWeightsBytes` */
  readonly hubSize?: (c: ResolvedConfiguration) => Effect.Effect<number | null>;
  /** a runtime's version, "unknown" when not installed; default the probe `contribute` uses */
  readonly runtimeVersion?: (
    r: Runtime,
  ) => Effect.Effect<string, never, CommandExecutor.CommandExecutor>;
  /** each `check` event as it happens */
  readonly onEvent?: (
    e: { readonly event: string } & Record<string, unknown>,
  ) => Effect.Effect<void>;
}

export interface DoctorReport {
  readonly createdAt: string;
  readonly platform: string;
  readonly arch: string;
  readonly clientGitSha: string | null;
  readonly handle: string | null;
  readonly versions: Record<string, string | null>;
  readonly probe: HardwareProfile | null;
  readonly checks: ReadonlyArray<Check>;
  /** `raw/<name>.txt`: each tool's command line, exit code, stdout and stderr */
  readonly raw: Record<string, string>;
  /** `stderr/<what>.txt`: output tails of failed runtime starts */
  readonly stderrTails: Record<string, string>;
}

const gb = (bytes: number) => `${(bytes / 2 ** 30).toFixed(1)} GB`;
const pass = (detail: string) => ({ status: "pass" as const, detail });
const warn = (detail: string, fix: string) => ({ status: "warn" as const, detail, fix });
const failed = (detail: string, fix: string) => ({ status: "fail" as const, detail, fix });
const SEND = "send the diagnostics file doctor writes to the benchmark owner";
/** A VM's CPU model when the hypervisor hides the host's (QEMU's and KVM's defaults). */
const VIRTUAL_CPU = /QEMU|KVM|Virtual CPU|Common KVM/i;

/**
 * Whether `dir` lives on a mount of its own (a volume or bind mount), not the
 * container's root filesystem, per `/proc/self/mountinfo` (field 5: the mount
 * point, spaces escaped as `\040`).
 */
export const onMount = (mountinfo: string, dir: string) =>
  mountinfo
    .split("\n")
    .map((l) =>
      (l.split(" ")[4] ?? "").replace(/\\(\d{3})/g, (_, o: string) =>
        String.fromCharCode(Number.parseInt(o, 8)),
      ),
    )
    .some((m) => m !== "" && m !== "/" && (dir === m || dir.startsWith(`${m}/`)));

/** One of each download among `xs`: configs sharing weights (mlx and omlx) share a `downloadCommand`. */
const byDownload = <T extends { readonly downloadCommand: string }>(xs: ReadonlyArray<T>) => [
  ...new Map(xs.map((x) => [x.downloadCommand, x])).values(),
];

/**
 * The disk check: `free` bytes at `dir` against the weights still to download
 * (not downloaded, not too large here), each download counted once; fails when
 * they do not fit.
 */
export const diskCheck = (
  s: ReadonlyArray<{
    readonly downloaded: boolean;
    readonly fits: boolean | null;
    readonly weightsBytes: number | null;
    readonly downloadCommand: string;
  }>,
  free: number,
  dir: string,
) => {
  const missing = byDownload(s.filter((x) => !x.downloaded && x.fits !== false));
  const unsized = missing.filter((x) => x.weightsBytes === null).length;
  const need =
    missing.reduce((n, x) => n + (x.weightsBytes ?? 0), 0) + (unsized > 0 ? DISK_FLOOR : 0);
  const detail = `${gb(free)} free at ${dir}; ${missing.length} downloads to make, ${gb(need)}${unsized > 0 ? ` (with ${gb(DISK_FLOOR)} for ${unsized} of unknown size)` : ""}`;
  return missing.length === 0 || free >= need
    ? pass(detail)
    : failed(
        `${detail}; not enough free: ${gb(need)} needed, ${gb(free)} free`,
        `free space under ${dir}, or point HF_HUB_CACHE at a larger disk, or pick configs: ./bench contribute doctor --config <id>`,
      );
};

/** The nearest existing directory at or above `dir`. */
const existingAncestor = (dir: string): Effect.Effect<string> =>
  Effect.promise(() =>
    fsp.stat(dir).then(
      () => true,
      () => false,
    ),
  ).pipe(
    Effect.flatMap((ok) =>
      ok || path.dirname(dir) === dir ? Effect.succeed(dir) : existingAncestor(path.dirname(dir)),
    ),
  );

/** A free localhost port other than the reserved ones; fails when nothing can listen. */
const freePort: Effect.Effect<number, Error> = Effect.async<number, Error>((resume) => {
  const srv = net.createServer();
  srv.once("error", (e) => resume(Effect.fail(e)));
  srv.listen(0, "127.0.0.1", () => {
    const addr = srv.address();
    const port = typeof addr === "object" && addr !== null ? addr.port : 0;
    srv.close(() => resume(Effect.succeed(port)));
  });
}).pipe(Effect.repeat({ until: (p) => p !== 0 && !RESERVED_PORTS.has(p) }));

/** Hostnames that are words reports and outputs use (distro, vendor and role names). */
const COMMON_HOSTNAMES = new Set(
  "ubuntu debian fedora centos rocky alma arch manjaro linux nixos alpine proxmox pve truenas unraid nas server host localhost node worker master main gpu ai llm nvidia amd intel radeon geforce cuda rocm docker container vm desktop laptop workstation pc box test dev home mac macbook mini studio apple".split(
    " ",
  ),
);

/** Why `hostname` (or its first DNS label) is a poor one to redact: a common word, or in the probe's strings. */
export const hostnameProblem = (hostname: string, probed: ReadonlyArray<string>) => {
  const label = (hostname.split(".")[0] ?? "").toLowerCase();
  if (label.length < 3) return undefined;
  if (COMMON_HOSTNAMES.has(label)) return `hostname '${hostname}' is a common word`;
  const word = new RegExp(`(?<![A-Za-z0-9_-])${escapeRe(label)}(?![A-Za-z0-9_-])`, "i");
  const hit = probed.find((s) => word.test(s));
  return hit === undefined ? undefined : `hostname '${hostname}' appears in '${hit}'`;
};

/** The handle the newest contribution record under `store` names. */
export const recordedHandle = (store: string) =>
  Effect.promise(async () => {
    const dir = path.join(store, "contributions");
    const names = await fsp.readdir(dir).catch(() => [] as string[]);
    const records = await Promise.all(
      names
        .filter((n) => n.endsWith(".json"))
        .map((n) =>
          fsp
            .readFile(path.join(dir, n), "utf8")
            .then((t) => JSON.parse(t) as { contributor?: unknown; createdAt?: unknown })
            .catch(() => ({}) as { contributor?: unknown; createdAt?: unknown }),
        ),
    );
    return records
      .filter((r) => typeof r.contributor === "string")
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0]?.contributor as
      | string
      | undefined;
  });

/** The probe `contribute` uses: `mlx_lm` under the resolved python, `omlx` on PATH. */
const defaultRuntimeVersion = (r: Runtime) =>
  probeRuntimeVersion(r, r === "mlx" ? resolveMlxPython() : r === "omlx" ? "omlx" : "llama-server");

/** Every check, in report order; never fails. */
export const runDoctor = (o: DoctorOptions) =>
  Effect.gen(function* () {
    const run = o.run ?? nodeRunner;
    const repo = o.repo ?? REPO;
    const platform = o.platform ?? process.platform;
    const onEvent = o.onEvent ?? (() => Effect.void);
    const llamaBin = o.llamaServer ?? (process.env["BENCH_LLAMA_SERVER"] || "llama-server");
    const raw: Record<string, string> = {};
    const stderrTails: Record<string, string> = {};
    const versions: Record<string, string | null> = { node: process.versions.node };
    const record = (
      name: string,
      cmd: string,
      args: ReadonlyArray<string>,
      env?: Record<string, string>,
    ) =>
      Effect.tap(run(cmd, args, env === undefined ? {} : { env }), (r) =>
        Effect.sync(() => {
          raw[name] = rawText(cmd, args, r);
        }),
      );
    const git = (...args: string[]) => run("git", args, { cwd: repo });

    /** The checkout's canonical configs runnable on this platform. */
    const canonicalHere = yield* Effect.cached(
      Effect.gen(function* () {
        const all = yield* canonicalConfigs(repo);
        return all.filter((c) => runtimeRunsHere(c.runtime, platform));
      }),
    );
    const selected = yield* Effect.cached(
      Effect.gen(function* () {
        const canonical = yield* canonicalHere;
        const unknown = (o.configs ?? []).filter((id) => !canonical.some((c) => c.id === id));
        if (unknown.length > 0) {
          // A config of a macOS-only runtime is the platform's limit, not a bug to send in.
          const all = yield* canonicalConfigs(repo);
          const macOnly = unknown.filter((id) => all.some((c) => c.id === id));
          return yield* Effect.fail(
            Object.assign(
              new Error(
                [
                  ...macOnly.map(
                    (id) => `${id}: ${all.find((c) => c.id === id)?.runtime} runs only on macOS`,
                  ),
                  ...unknown
                    .filter((id) => !macOnly.includes(id))
                    .map((id) => `no canonical config named ${id}`),
                ].join("; "),
              ),
              {
                fix: "./bench contribute doctor --config <id>   # pick llama.cpp configs from configs.yaml",
              },
            ),
          );
        }
        return o.configs === undefined || o.configs.length === 0
          ? canonical
          : canonical.filter((c) => o.configs?.includes(c.id));
      }),
    );
    const probe = yield* Effect.cached(
      Effect.gen(function* () {
        // Every command the probe parses is recorded under its own name, verbatim.
        const exec: Exec<never> = (cmd, args, env) =>
          Effect.map(record(rawName(cmd, args), cmd, args, env), (r) =>
            r.code === null ? "" : r.stdout,
          );
        const profile = yield* probeWith(exec, platform);
        // Fuller outputs for the owner, each run once, whether or not the probe needed them.
        const extras: ReadonlyArray<readonly [string, ReadonlyArray<string>]> =
          platform === "darwin"
            ? [["sysctl", ["hw", "machdep.cpu"]]]
            : [
                ["nvidia-smi", []],
                ["amd-smi", ["static", "--json"]],
                ["rocm-smi", ["--showproductname"]],
              ];
        for (const [cmd, args] of extras)
          if (raw[rawName(cmd, args)] === undefined) yield* record(rawName(cmd, args), cmd, args);
        return profile;
      }),
    );
    const listDevices = yield* Effect.cached(
      Effect.map(record("llama-server-devices", llamaBin, ["--list-devices"]), (r) =>
        r.code === null ? "" : `${r.stdout}\n${r.stderr}`,
      ),
    );
    /** "Missing X: run Y" for each GPU device or driver this machine shows missing. */
    const hints = yield* Effect.cached(
      Effect.gen(function* () {
        const p = Option.getOrUndefined(yield* Effect.option(probe));
        const raw =
          platform === "linux" ? (yield* record("devices", "sh", ["-c", DEVICES])).stdout : "";
        return deviceHints({
          ...parseDeviceFacts(raw),
          platform,
          container: p?.container,
          nvidiaSmi: (p?.gpus ?? []).some((g) => g.vendor === "nvidia"),
          backend: listedBackend(yield* listDevices),
        });
      }),
    );
    const hubSize =
      o.hubSize ??
      ((c: ResolvedConfiguration) => hubWeightsBytes(c).pipe(Effect.provide(NodeHttpClient.layer)));
    const states = yield* Effect.cached(
      Effect.gen(function* () {
        const configs = yield* selected;
        const fit = fitMemory(yield* probe, {
          ...hostMemory(),
          platform,
          ...(platform === "darwin"
            ? {
                devices: yield* listDevices,
                wiredLimitMb:
                  Number(
                    (yield* record("sysctl-iogpu", "sysctl", ["-n", "iogpu.wired_limit_mb"]))
                      .stdout,
                  ) || 0,
              }
            : {}),
        });
        const out = yield* Effect.forEach(
          configs,
          (c) =>
            Effect.map(localState(c, "unknown", fit.bytes, platform, hubSize), (s) => ({
              c,
              ...s,
            })),
          { concurrency: 8 },
        );
        return { fit, states: out };
      }),
    );

    const checks: ReadonlyArray<{
      readonly id: string;
      readonly run: Effect.Effect<
        Omit<Check, "id">,
        unknown,
        FileSystem.FileSystem | Path.Path | CommandExecutor.CommandExecutor
      >;
    }> = [
      {
        id: "node",
        run: Effect.sync(() => {
          const v = process.versions.node;
          return Number(v.split(".")[0]) >= NODE_MAJOR
            ? pass(`Node ${v}`)
            : failed(
                `Node ${v}; this harness needs Node ${NODE_MAJOR} or newer`,
                platform === "darwin"
                  ? "brew upgrade node || brew install node"
                  : `curl -fsSL https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-$(uname -m | sed 's/x86_64/x64/;s/aarch64/arm64/').tar.xz | sudo tar -xJ -C /usr/local --strip-components=1`,
              );
        }),
      },
      {
        id: "repo",
        run: Effect.gen(function* () {
          const problems: string[] = [];
          const fixes: string[] = [];
          let fatal = false;
          const problem = (p: string, fix: string, isFatal = true) => {
            problems.push(p);
            if (!fixes.includes(fix)) fixes.push(fix);
            fatal ||= isFatal;
          };
          const CHECKOUT = "git fetch origin && git checkout <the commit the owner named>";
          const head = yield* git("rev-parse", "--verify", "HEAD^{commit}");
          const sha = head.stdout.trim();
          if (/dubious ownership/.test(head.stderr)) {
            const container = Option.getOrUndefined(yield* Effect.option(probe))?.container;
            return failed(
              "git refuses this checkout: dubious ownership (another user owns it, e.g. root in a container over a bind mount), so contribute cannot read the harness commit",
              safeDirectoryFix(repo, container),
            );
          }
          if (head.code !== 0)
            problem(
              `not a git checkout with a commit (${head.stderr.trim()})`,
              "git clone the repository the owner gave you and run doctor in it",
            );
          else {
            // Offline, a known commit is one some remote-tracking branch contains.
            const remote = yield* git("branch", "-r", "--contains", "HEAD");
            if (remote.code !== 0 || remote.stdout.trim() === "")
              problem(
                "on no remote-tracking branch (local commits the owner cannot see)",
                "check out the commit the owner named, or push nothing and tell the owner your HEAD sha",
                false,
              );
          }
          const paths = [...HARNESS_PATHS, "templates"];
          const st = yield* git(
            "status",
            "--porcelain=v1",
            "-z",
            "--untracked-files=no",
            "--",
            ...paths,
          );
          const dirty = porcelainEntries(st.stdout).map(([, p]) => p);
          if (st.code !== 0) problem(`git status failed: ${st.stderr.trim()}`, SEND);
          else if (dirty.length > 0)
            problem(
              `tracked files modified${dirty.includes("configs.yaml") ? " (configs.yaml must match the checkout)" : ""}: ${dirty.join(", ")}`,
              `git stash push -m doctor -- ${dirty.map((p) => (/^[\w./-]+$/.test(p) ? p : JSON.stringify(p))).join(" ")}`,
            );
          // The draft release is part of the commit; untracked extras would change its item set.
          const rel = `releases/${RELEASE}`;
          const inHead = yield* git("ls-tree", "-d", "HEAD", rel);
          const relSt = yield* git(
            "status",
            "--porcelain=v1",
            "-z",
            "--untracked-files=all",
            "--",
            rel,
          );
          const extras = porcelainEntries(relSt.stdout).filter(([xy]) => xy === "??");
          if (inHead.code === 0 && inHead.stdout.trim() === "")
            problem(`${rel} is not in this commit`, `${CHECKOUT}   # ${rel} is not in this commit`);
          else if (extras.length > 0)
            problem(
              `untracked files in ${rel}: ${extras.map(([, p]) => p).join(", ")}`,
              `git stash push -u -m doctor -- ${rel}`,
            );
          return problems.length === 0
            ? pass(`clean checkout of ${sha}; ${rel} as committed`)
            : fatal
              ? failed(`HEAD ${sha || "none"}: ${problems.join("; ")}`, fixes.join("\n"))
              : warn(`HEAD ${sha}: ${problems.join("; ")}`, fixes.join("\n"));
        }),
      },
      {
        id: "key",
        run: Effect.gen(function* () {
          const keyFile = path.join(o.home, "machine-key.pem");
          const st = yield* Effect.promise(() => fsp.stat(keyFile).catch(() => undefined));
          if (st !== undefined) {
            if ((st.mode & 0o077) !== 0)
              return failed(
                `${keyFile} has mode ${(st.mode & 0o777).toString(8)}; other users can read it`,
                `chmod 600 ${keyFile}`,
              );
            const key = yield* Effect.either(loadMachineKey(o.home));
            return Either.isRight(key)
              ? pass(`${keyFile} (mode 600)`)
              : failed(
                  key.left.reason,
                  `mv ${keyFile} ${keyFile}.invalid   # the next contribute run creates a new key`,
                );
          }
          const dir = yield* existingAncestor(o.home);
          const writable = yield* Effect.promise(() =>
            fsp.access(dir, fsp.constants.W_OK).then(
              () => true,
              () => false,
            ),
          );
          return writable
            ? pass(`no key yet; the first contribute run creates ${keyFile}`)
            : failed(
                `${dir} is not writable, so ${keyFile} cannot be created`,
                "./bench contribute doctor --home <a directory you can write>   # pass the same --home to run and pack",
              );
        }),
      },
      {
        id: "probe",
        run: Effect.gen(function* () {
          const p = yield* probe;
          const expected =
            platform === "darwin"
              ? (["coreTypes", "gpu", "gpuCores"] as const)
              : (["arch", "gpus"] as const);
          const absent = [
            ...(p.cpu === "unknown" ? ["cpu"] : []),
            ...expected.filter((k) => p[k] === undefined),
          ];
          const vmCpu =
            p.virtualization !== undefined && VIRTUAL_CPU.test(p.cpu)
              ? {
                  detail: `the VM shows a generic CPU (${p.cpu}), not the host's`,
                  fix: "set the VM's CPU type to `host` (Proxmox: Hardware → Processors → Type: host; libvirt: <cpu mode='host-passthrough'/>), then rerun doctor",
                }
              : undefined;
          const summary = `${p.cpu}, ${p.cpuCores} cores, ${p.memoryGb} GB${p.gpu === undefined ? "" : `, ${p.gpu}`}${(p.gpus ?? []).map((g) => `, ${g.count}x ${g.name} ${g.memoryGb} GB`).join("")}, ${p.os}${p.virtualization === undefined ? "" : `, VM (${p.virtualization})`}${p.container === undefined ? "" : `, in a ${p.container} container`}`;
          if (absent.length === 0)
            return vmCpu === undefined
              ? pass(summary)
              : warn(`${summary}; ${vmCpu.detail}`, vmCpu.fix);
          return warn(
            `${summary}; not read: ${absent.join(", ")}${vmCpu === undefined ? "" : `; ${vmCpu.detail}`}`,
            [
              platform === "darwin"
                ? SEND
                : "if this machine has a GPU, install its driver tools so `nvidia-smi` (NVIDIA) or `amd-smi static --json` (AMD) runs, then rerun doctor; a CPU-only machine needs nothing",
              ...(vmCpu === undefined ? [] : [vmCpu.fix]),
            ].join("\n"),
          );
        }),
      },
      {
        id: "devices",
        run: Effect.map(hints, (hs) =>
          hs.length === 0
            ? pass("no missing GPU device or driver found")
            : warn(
                hs.map((h) => `missing ${h.missing}`).join("; "),
                hs.map((h) => h.fix).join("\n"),
              ),
        ),
      },
      {
        id: "llama-server",
        run: Effect.gen(function* () {
          const v = yield* record("llama-server", llamaBin, ["--version"]);
          const install =
            llamaBin === "llama-server"
              ? installHint("llamacpp", platform)
              : `export BENCH_LLAMA_SERVER=<absolute path of llama-server>   # now ${llamaBin}; or install: ${installHint("llamacpp", platform)}`;
          if (v.code === null) return failed(`${llamaBin} not found (${v.stderr.trim()})`, install);
          const versionOut = `${v.stdout}\n${v.stderr}`;
          const version = parseLlamacppVersion(versionOut);
          versions["llama-server"] = version === "unknown" ? null : version;
          if (version === "unknown")
            return failed(`${llamaBin} --version printed no llama.cpp version`, install);
          // The build's backend: its device list, else what the version output names.
          const devices = yield* listDevices;
          const listed =
            listedBackend(devices) ??
            computeOf("llamacpp", versionOut.split("\n").reduce(foldBootLine, {}))?.backend;
          const seen = listedDevices(devices);
          const unstarted = `${version}, backend ${listed ?? "unread until start"}${seen.length === 0 ? "" : `, sees ${seen.length} GPU device(s): ${seen.map((d) => d.name).join(", ")}`}`;
          // A CPU-only build on a machine whose probe found a GPU leaves the GPU unused.
          const p = Option.getOrUndefined(yield* Effect.option(probe));
          const vendor = p?.gpu !== undefined ? "apple" : (p?.gpus ?? []).map((g) => g.vendor)[0];
          // In a container the build is fine when the GPU was never passed in; a CUDA
          // build on a driver too old for it needs the driver, not the same rebuild.
          const passIn = (yield* hints).find(
            (h) => h.id === "container-gpu" || h.id === "cuda-driver",
          )?.fix;
          // CUDA init errors: why a CUDA build fell back to the CPU.
          const cudaErrors = devices
            .split("\n")
            .map((l) => l.trim())
            .filter((l) => /ggml_cuda_init|CUDA error/.test(l));
          // In the contributor image llama.cpp is the image's build: rebuild the image, on the host.
          const inImage =
            p?.container === undefined
              ? undefined
              : /vulkan/i.test(devices)
                ? "the image is a Vulkan build that sees no GPU: run `vulkaninfo --summary` in the container (it should list the GPU), and check /dev/dri/renderD* is passed in (--device /dev/dri) and readable (on the host: --group-add $(stat -c %g /dev/dri/renderD128))"
                : "rebuild the contributor image for the GPU, on the host: docker build -f docker/contributor.Dockerfile --build-context repo=. --build-arg GGML_VULKAN=ON -t bench-contributor:vulkan docker   # AGENTS.md § Appliance OS";
          const cpuOnGpuFor = (backend: string | undefined) =>
            backend === "cpu" && vendor !== undefined
              ? {
                  detail: `a CPU-only build on a machine with a GPU (${p?.gpu ?? p?.gpus?.[0]?.name})${cudaErrors.length === 0 ? "" : `; llama-server: ${cudaErrors.join(" | ")}`}`,
                  fix:
                    passIn ??
                    inImage ??
                    (vendor === "apple"
                      ? "brew reinstall llama.cpp   # Homebrew's build uses Metal"
                      : `rebuild llama.cpp for the GPU: AGENTS.md § Build llama.cpp (Linux), ${vendor === "nvidia" ? "NVIDIA" : vendor === "amd" ? "AMD" : "the GPU's vendor"}`),
                }
              : undefined;
          // Fewer devices than the probe found: one is hidden from the runtime. (More is
          // fine: Vulkan also lists an iGPU the probe does not read.)
          const count = (v?: string) =>
            (p?.gpus ?? [])
              .filter((g) => v === undefined || g.vendor === v)
              .reduce((n, g) => n + g.count, 0);
          const seenBackend = seen[0]?.backend;
          const probed =
            seenBackend === "cuda"
              ? count("nvidia")
              : seenBackend === "rocm"
                ? count("amd")
                : seenBackend === "vulkan"
                  ? count()
                  : 0;
          const backendSeen = seen.filter((d) => d.backend === seenBackend).length;
          const fewer =
            backendSeen < probed
              ? {
                  detail: `llama-server sees ${backendSeen} ${seenBackend} device(s), the hardware probe found ${probed}`,
                  fix: "a GPU is hidden from llama.cpp: check CUDA_VISIBLE_DEVICES / HIP_VISIBLE_DEVICES / GGML_VK_VISIBLE_DEVICES, the driver (nvidia-smi, amd-smi), and the VM's GPU passthrough",
                }
              : undefined;
          /** `r` with the CPU-only-build and device-count warnings folded in. */
          const withBuild = (
            r: Omit<Check, "id">,
            cpuOnGpu = cpuOnGpuFor(listed),
          ): Omit<Check, "id"> => {
            const notes = [cpuOnGpu, fewer].filter((n) => n !== undefined);
            if (notes.length === 0) return r;
            const detail = [r.detail, ...notes.map((n) => n.detail)].join("; ");
            if (r.status === "fail") return { ...r, detail };
            return warn(
              detail,
              [...notes.map((n) => n.fix), ...(r.fix === undefined ? [] : [r.fix])].join("\n"),
            );
          };
          if (/^llama\.cpp b1 /.test(version))
            return withBuild(
              warn(
                `${unstarted}: a shallow clone built without its build number`,
                "rebuild with -DLLAMA_BUILD_NUMBER=<the release tag's number> (AGENTS.md § Build llama.cpp)",
              ),
            );
          if (o.noStart === true)
            return withBuild(
              warn(`${unstarted}; start not checked (--no-start)`, "./bench contribute doctor"),
            );
          const all = (yield* canonicalHere).find((c) => c.id === SMOKE);
          if (all?.quant === undefined)
            return withBuild(
              warn(`${unstarted}; start not checked: no smoke-config in configs.yaml`, SEND),
            );
          const gguf = yield* Effect.option(resolveLlamacppGguf(all.artifact, all.quant));
          if (Option.isNone(gguf))
            return withBuild(
              warn(
                `${unstarted}; start not checked: smoke-config weights not downloaded`,
                downloadCommand(all),
              ),
            );
          const lines: string[] = [];
          const free = yield* Effect.either(freePort);
          if (Either.isLeft(free))
            return withBuild(
              warn(
                `${unstarted}; start not checked: cannot listen on 127.0.0.1 (${free.left.message})`,
                SEND,
              ),
            );
          const port = free.right;
          const started = yield* Effect.either(
            Effect.scoped(
              Effect.flatMap(
                llamacppServer({
                  artifactPath: gguf.value,
                  port,
                  binPath: llamaBin,
                  healthTimeoutSec: 180,
                  ...(all.ctxSize === undefined ? {} : { ctxSize: all.ctxSize }),
                }),
                (h) => h.compute,
              ),
            ).pipe(
              Effect.provide(NodeHttpClient.layer),
              // The server's output goes to the tail only, not the report.
              Effect.locally(
                FiberRef.currentLoggers,
                HashSet.make(
                  Logger.make(({ message }) => {
                    lines.push(Array.isArray(message) ? message.join(" ") : String(message));
                    if (lines.length > TAIL_LINES) lines.shift();
                  }),
                ),
              ),
            ),
          );
          if (Either.isLeft(started)) {
            stderrTails["llama-server-start"] = lines.join("\n");
            const e = started.left as { message?: string; reason?: string };
            return failed(
              `${version} did not start and answer on the smoke-config weights: ${e.reason ?? e.message ?? String(e)}`,
              SEND,
            );
          }
          const backend = started.right?.backend ?? listed;
          return withBuild(
            pass(
              `${version}; started on port ${port}, answered a chat completion, backend ${backend ?? "unread"}`,
            ),
            cpuOnGpuFor(backend),
          );
        }),
      },
      ...(platform === "darwin" ? (["mlx", "omlx"] as const) : []).map((runtime) => ({
        id: runtime,
        run: Effect.gen(function* () {
          const v = yield* (o.runtimeVersion ?? defaultRuntimeVersion)(runtime);
          if (v !== "unknown") {
            versions[runtime] = v;
            return pass(v);
          }
          const gated = (yield* canonicalHere).filter((c) => c.runtime === runtime).length;
          return warn(
            `${runtime === "mlx" ? `mlx_lm not found under ${resolveMlxPython()}` : "omlx not found"} (or its version is unreadable); ${gated} canonical configs need it, the llama.cpp ones run without it`,
            runtime === "mlx"
              ? `${installHint("mlx", platform)}\nthe mlx python is $VIRTUAL_ENV's, else ~/llm-env's, else python3 on PATH: activate the venv (source ~/llm-env/bin/activate) before doctor and contribute`
              : installHint("omlx", platform),
          );
        }),
      })),
      ...(platform === "linux"
        ? [
            {
              id: "volumes",
              run: Effect.gen(function* () {
                const container = (yield* probe).container;
                if (container === undefined) return pass("not in a container");
                const info = (yield* record("mountinfo", "cat", ["/proc/self/mountinfo"])).stdout;
                // The HF cache mounts at its parent, as AGENTS.md § Appliance OS shows.
                const dirs = [
                  [
                    path.resolve(o.home),
                    path.resolve(o.home),
                    "the machine key: a new one every run",
                  ],
                  [hfHubCache(), path.dirname(hfHubCache()), "weights: downloaded again every run"],
                ] as const;
                const lost = dirs.filter(([d]) => !onMount(info, d));
                return lost.length === 0
                  ? pass(`${dirs.map(([d]) => d).join(" and ")} are on mounted volumes`)
                  : warn(
                      `not on a mounted volume, so lost with the container: ${lost.map(([d, , why]) => `${d} (${why})`).join("; ")}`,
                      `rerun the container with ${lost.map(([, m]) => `-v <persistent dir>/${path.basename(m)}:${m}`).join(" ")}   # AGENTS.md § Appliance OS`,
                    );
              }),
            },
          ]
        : []),
      {
        id: "hf",
        run: Effect.gen(function* () {
          const r = yield* record("hf", "hf", ["--version"]);
          const out = (r.stdout.trim() || r.stderr.trim()).split("\n").at(-1) ?? "";
          if (r.code === 0) {
            versions["hf"] = out;
            return pass(out);
          }
          const missing = yield* states.pipe(
            Effect.map((s) => s.states.some((x) => !x.downloaded)),
            Effect.orElseSucceed(() => true),
          );
          const fix = 'pipx install huggingface_hub   # or: pip install -U "huggingface_hub[cli]"';
          const why = r.code === null ? "hf not found" : `hf --version exited ${r.code}: ${out}`;
          return missing
            ? failed(`${why}; it downloads the missing weights`, fix)
            : warn(`${why}; every selected config's weights are already downloaded`, fix);
        }),
      },
      {
        id: "disk",
        run: Effect.gen(function* () {
          const { states: s } = yield* states;
          const dir = yield* existingAncestor(hfHubCache());
          const fsStat = yield* Effect.promise(() => fsp.statfs(dir));
          return diskCheck(s, fsStat.bavail * fsStat.bsize, dir);
        }),
      },
      {
        id: "fit",
        run: Effect.gen(function* () {
          const { fit, states: s } = yield* states;
          const big = s.filter((x) => x.fits === false);
          const unknown = s.filter((x) => x.fits === null);
          // Fits the memory but not the GPU pool: llama.cpp leaves the rest on the CPU.
          const partly = s.filter(
            (x) =>
              x.fits === true &&
              fit.gpuPool > 0 &&
              (memoryBytesOf(x.weightsBytes) ?? 0) > fit.gpuPool,
          );
          const detail = [
            `${s.filter((x) => x.fits === true).length} of ${s.length} configs fit ${gb(fit.bytes)} (${fit.source})`,
            ...(partly.length === 0
              ? []
              : [
                  `partly on CPU (slow), beyond the ${gb(fit.gpuPool)} GPU pool: ${partly.map((x) => x.c.id).join(", ")}`,
                ]),
            ...(big.length === 0 ? [] : [`too large: ${big.map((x) => x.c.id).join(", ")}`]),
            ...(unknown.length === 0
              ? []
              : [
                  `size unknown (not downloaded, and the Hugging Face size lookup failed: offline?): ${unknown.map((x) => x.c.id).join(", ")}`,
                ]),
          ].join("; ");
          return big.length === 0 && unknown.length === 0
            ? pass(detail)
            : warn(
                detail,
                big.length > 0
                  ? "./bench contribute --config <id>   # run only configs that fit; with no --config it picks them"
                  : "rerun doctor online, or download the weights to size them (see the weights check)",
              );
        }),
      },
      {
        id: "weights",
        run: Effect.gen(function* () {
          const { states: s } = yield* states;
          // Configs named with --config are the ones to run, so their missing weights fail;
          // otherwise a config too large for this machine is not worth downloading.
          const named = (o.configs ?? []).length > 0;
          const absent = s.filter((x) => !x.downloaded);
          const missing = absent.filter((x) => named || x.fits !== false);
          const skipped = absent.filter((x) => !missing.includes(x));
          const got = s.filter((x) => x.downloaded);
          const detail = [
            `${got.length} of ${s.length} downloaded${got.length === 0 ? "" : ` (${got.map((x) => `${x.c.id} ${x.weightsBytes === null ? "size unread" : gb(x.weightsBytes)}`).join(", ")})`}`,
            ...(missing.length === 0
              ? []
              : [
                  `not downloaded: ${missing.map((x) => `${x.c.id}${x.incomplete ? ` (incomplete download: rerun ${x.downloadCommand})` : ""}${x.weightsBytes === null ? "" : ` ${gb(x.weightsBytes)}`}`).join(", ")}`,
                ]),
            ...(skipped.length === 0
              ? []
              : [`too large here, not to download: ${skipped.map((x) => x.c.id).join(", ")}`]),
          ].join("; ");
          const fix = byDownload(missing)
            .map((x) => x.downloadCommand)
            .join("\n");
          return missing.length === 0
            ? pass(detail)
            : named
              ? failed(detail, fix)
              : warn(detail, fix);
        }),
      },
      {
        id: "handle",
        run: Effect.gen(function* () {
          const recorded = o.handle === undefined ? yield* recordedHandle(o.store) : undefined;
          const h = o.handle ?? recorded;
          if (h === undefined)
            return failed(
              "no handle given and no earlier contribute run records one",
              "./bench contribute doctor --handle <your-handle>",
            );
          if (Either.isLeft(S.decodeEither(Handle)(h)))
            return failed(
              `handle '${h}' is not 2-32 of a-z, 0-9 and '-', starting with a letter or digit`,
              "./bench contribute doctor --handle <your-handle>",
            );
          return pass(`${h}${o.handle === undefined ? " (from an earlier contribute run)" : ""}`);
        }),
      },
      {
        id: "clock",
        run: Effect.gen(function* () {
          const r = yield* git("log", "-1", "--format=%ct");
          const head = Number(r.stdout.trim()) * 1000;
          const now = Date.now();
          const fix =
            platform === "darwin"
              ? "sudo sntp -sS time.apple.com"
              : "sudo timedatectl set-ntp true";
          if (r.code !== 0 || !Number.isFinite(head) || head === 0)
            return warn("could not read the HEAD commit time to compare against", SEND);
          if (now < head)
            return failed(
              `system clock ${new Date(now).toISOString()} is before this checkout's HEAD commit (${new Date(head).toISOString()})`,
              fix,
            );
          if (now - head > 3 * 365 * 86_400_000)
            return warn(
              `system clock ${new Date(now).toISOString()} is over 3 years after the HEAD commit (${new Date(head).toISOString()})`,
              fix,
            );
          return pass(new Date(now).toISOString());
        }),
      },
      {
        id: "hostname",
        run: Effect.gen(function* () {
          const p = Option.getOrUndefined(yield* Effect.option(probe));
          const problem = hostnameProblem(
            os.hostname(),
            [p?.os, p?.cpu, p?.gpu, ...(p?.gpus ?? []).map((g) => g.name)].filter(
              (x) => x !== undefined,
            ),
          );
          return problem === undefined
            ? pass("not a common word")
            : warn(
                `${problem}; redaction would replace it wherever it appears, mangling the reports pack sends`,
                platform === "darwin"
                  ? "sudo scutil --set HostName <something-unique> && sudo scutil --set LocalHostName <something-unique>"
                  : "sudo hostnamectl set-hostname <something-unique>",
              );
        }),
      },
    ];

    const results: Check[] = [];
    for (const c of checks) {
      const r = yield* c.run.pipe(
        Effect.catchAllCause((cause) => {
          const e = Cause.squash(cause);
          // A check's own expected error may name its fix; anything else is the owner's to see.
          const fix = (e as { fix?: unknown } | null)?.fix;
          return Effect.succeed(
            failed(
              e instanceof Error ? e.message : String(e),
              typeof fix === "string" ? fix : SEND,
            ),
          );
        }),
      );
      const check: Check = { id: c.id, ...r };
      results.push(check);
      yield* onEvent({ event: "check", ...check });
    }
    const sha = yield* git("rev-parse", "HEAD");
    const handle = o.handle ?? (yield* recordedHandle(o.store));
    const report: DoctorReport = {
      createdAt: new Date().toISOString(),
      platform,
      arch: process.arch,
      clientGitSha: sha.code === 0 ? sha.stdout.trim() : null,
      handle:
        handle !== undefined && Either.isRight(S.decodeEither(Handle)(handle)) ? handle : null,
      versions,
      // A probe that broke still leaves a report (and its error in raw/probe-error.txt).
      probe: yield* Effect.exit(probe).pipe(
        Effect.map((e) => {
          if (e._tag === "Success") return e.value;
          raw["probe-error"] = Cause.pretty(e.cause);
          return null;
        }),
      ),
      checks: results,
      raw,
      stderrTails,
    };
    return report;
  });

/**
 * Writes `<home>/doctor.json` (best effort: an unwritable home, which the key
 * check reports, must not cost the rest) and, with `out`, the diagnostics
 * tarball `<out>/<handle|unknown>-diagnostics-<YYYY-MM-DD>.tar.gz` (`doctor.json`,
 * `raw/<name>.txt`, `stderr/<what>.txt`); every byte redacted. Returns the
 * tarball's path, or null without `out`.
 */
export const writeDiagnostics = (
  report: DoctorReport,
  o: {
    readonly out?: string | undefined;
    readonly home: string;
    readonly store?: string | undefined;
  },
  local: Local = localIdentity(),
) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const text = (s: string) => Buffer.from(redactPaths(s, benchPaths(o), local));
    const { raw, stderrTails, ...rest } = report;
    const doctorJson = `${JSON.stringify(rest, null, 2)}\n`;
    yield* fs
      .makeDirectory(o.home, { recursive: true })
      .pipe(
        Effect.zipRight(fs.writeFile(path.join(o.home, "doctor.json"), text(doctorJson))),
        Effect.ignore,
      );
    if (o.out === undefined) return null;
    const entries = [
      { name: "doctor.json", bytes: text(doctorJson) },
      ...Object.entries(raw).map(([n, t]) => ({ name: `raw/${n}.txt`, bytes: text(t) })),
      ...Object.entries(stderrTails).map(([n, t]) => ({ name: `stderr/${n}.txt`, bytes: text(t) })),
    ];
    const file = diagnosticsPath(report, o.out);
    yield* fs.makeDirectory(o.out, { recursive: true });
    yield* fs.writeFile(file, writeTarGz(entries));
    return file;
  });

export const diagnosticsPath = (report: DoctorReport, out: string) =>
  path.join(
    out,
    `${report.handle ?? "unknown"}-diagnostics-${report.createdAt.slice(0, 10)}.tar.gz`,
  );

/**
 * Runs doctor, prints each check (or `--json` events) and writes the report
 * (`writeDiagnostics`; the tarball only with `out`); `ok` is false when any
 * check failed or the tarball could not be written.
 */
export const contributeDoctor = (
  o: DoctorOptions & { readonly out?: string | undefined; readonly json: boolean },
) =>
  Effect.gen(function* () {
    const human = (e: { readonly event: string } & Record<string, unknown>) =>
      `${String(e["status"]).toUpperCase().padEnd(4)}  ${String(e["id"]).padEnd(12)} ${e["detail"]}${e["fix"] === undefined ? "" : `\n      fix: ${String(e["fix"]).split("\n").join("\n           ")}`}`;
    const print = (e: { readonly event: string } & Record<string, unknown>) =>
      o.json ? emit(e) : Effect.sync(() => console.log(human(e)));
    const report = yield* runDoctor({ ...o, onEvent: print });
    const written = yield* Effect.either(writeDiagnostics(report, o));
    const file = Either.getOrNull(written);
    const n = (s: Status) => report.checks.filter((c) => c.status === s).length;
    const ok = n("fail") === 0 && Either.isRight(written);
    const where = Either.isLeft(written)
      ? ` Could not write ${o.out === undefined ? "the report" : diagnosticsPath(report, o.out)}: ${written.left.message}`
      : file === null
        ? ""
        : ` Diagnostics: ${file}`;
    yield* o.json
      ? emit({
          event: "doctor",
          ok,
          path: file,
          ...(Either.isLeft(written) ? { error: where.trim() } : {}),
        })
      : Effect.sync(() =>
          console.log(
            `doctor: ${n("pass")} pass, ${n("warn")} warn, ${n("fail")} fail.${where}${n("fail") === 0 ? "" : `\nRun each fix and rerun doctor. If a check still fails, ${file === null ? "rerun with --diagnostics and send the file it writes" : "send the diagnostics file above"} to the benchmark owner.`}`,
          ),
        );
    return { ok, path: file, report };
  });

export const doctorCommand = Command.make(
  "doctor",
  {
    handle: Options.text("handle").pipe(
      Options.optional,
      Options.withDescription("Your contributor handle (default: the one earlier runs recorded)"),
    ),
    config: Options.text("config").pipe(
      Options.repeated,
      Options.withDescription("Check only these configs' disk, fit and weights (repeatable)"),
    ),
    noStart: Options.boolean("no-start").pipe(
      Options.withDescription("Skip starting llama-server on the smoke-config weights"),
    ),
    diagnostics: Options.boolean("diagnostics").pipe(
      Options.withDescription(
        "Also write a redacted diagnostics tarball to <store>/contributions/ to send the owner",
      ),
    ),
    home: homeOpt,
    store: storeOpt,
    json: jsonOpt,
  },
  (o) =>
    contributeDoctor({
      home: o.home,
      store: o.store,
      handle: Option.getOrUndefined(o.handle),
      configs: o.config,
      noStart: o.noStart,
      // Absolute: the contributor is told to send this exact file.
      out: o.diagnostics ? path.resolve(o.store, "contributions") : undefined,
      json: o.json,
    }).pipe(
      Effect.flatMap(({ ok }) =>
        Effect.sync(() => {
          if (!ok) process.exitCode = 1;
        }),
      ),
    ),
).pipe(
  Command.withDescription(
    "Check everything a contribution needs at once, each failure with its fix",
  ),
);
