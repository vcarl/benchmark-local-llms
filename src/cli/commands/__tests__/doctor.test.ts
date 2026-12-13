import { chmod, copyFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { NodeContext } from "@effect/platform-node";
import { Effect } from "effect";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { machineKey } from "../../../contribute/machine-key.js";
import {
  benchPaths,
  contributeDoctor,
  localIdentity,
  nodeRunner,
  porcelainEntries,
  type Runner,
  redact,
  redactPaths,
  runDoctor,
} from "../doctor.js";

const REPO = fileURLToPath(new URL("../../../../", import.meta.url));

let dir: string;
const saved = { HOME: process.env["HOME"], BENCH: process.env["BENCH_LLAMA_SERVER"] };
beforeEach(async () => {
  dir = await mkdtemp(join(os.tmpdir(), "doctor-"));
});
afterEach(async () => {
  process.env["HOME"] = saved.HOME;
  if (saved.BENCH === undefined) delete process.env["BENCH_LLAMA_SERVER"];
  else process.env["BENCH_LLAMA_SERVER"] = saved.BENCH;
  await rm(dir, { recursive: true, force: true });
});

/** name → text of a gzip'd ustar archive (test-only reader: the strict one takes contribution names only). */
const untar = (gz: Uint8Array) => {
  const tar = gunzipSync(gz);
  const out = new Map<string, string>();
  for (let off = 0; off + 512 <= tar.length; ) {
    const h = tar.subarray(off, off + 512);
    if (h.every((b) => b === 0)) break;
    const name = h.subarray(0, 100).toString("latin1").replace(/\0.*$/s, "");
    const size = Number.parseInt(h.subarray(124, 136).toString("latin1").replace(/\0.*$/s, ""), 8);
    out.set(name, tar.subarray(off + 512, off + 512 + size).toString("utf8"));
    off += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
};

it("redact replaces home, then hostname and user name, and leaves the rest", () => {
  const local = { home: "/home/alice", hostname: "box01", username: "alice" };
  expect(redact("/home/alice/x on box01 by alice; bob ok", local)).toBe(
    "<home>/x on <host> by <user>; bob ok",
  );
  expect(redact("a b ab", { home: "", hostname: "a", username: "ab" })).toBe("a b ab");
  // Whole words, case-insensitive; the hostname's first label too; home with a trailing slash.
  expect(
    redact("nvidia-smi run by nvidia on Dev-Box (dev-box.local) in /home/nvidia/x", {
      home: "/home/nvidia/",
      hostname: "Dev-Box.local",
      username: "nvidia",
    }),
  ).toBe("nvidia-smi run by <user> on <host> (<host>) in <home>/x");
});

it("redactPaths covers a store and bench home outside the home directory", () => {
  const local = { home: "/home/alice", hostname: "box01", username: "alice" };
  const paths = benchPaths({ store: "/data/bench/store", home: "/home/alice/.bench" });
  expect(
    redactPaths("/data/bench/store/x, /data/bench/y, /home/alice/.bench/k", paths, local),
  ).toBe("<store>/x, /data/bench/y, <bench-home>/k");
});

it("porcelainEntries reads -z output, taking a rename's new path", () => {
  expect(porcelainEntries(" M configs.yaml\0R  new name.ts\0old.ts\0?? x\0")).toEqual([
    [" M", "configs.yaml"],
    ["R ", "new name.ts"],
    ["??", "x"],
  ]);
});

it("reports every broken thing at once and still writes a redacted diagnostics file", async () => {
  const real = localIdentity();
  // A checkout with a committed then edited configs.yaml and no releases/.
  const repo = join(dir, "repo");
  const git = (...a: string[]) =>
    Effect.runPromise(
      nodeRunner("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...a], {
        cwd: repo,
      }),
    );
  await Effect.runPromise(nodeRunner("git", ["init", "-q", repo]));
  for (const f of ["configs.yaml", "system-prompts.yaml"])
    await copyFile(join(REPO, f), join(repo, f));
  await git("add", "configs.yaml", "system-prompts.yaml");
  await git("commit", "-qm", "init");
  await writeFile(
    join(repo, "configs.yaml"),
    `${await readFile(join(repo, "configs.yaml"), "utf8")}# edited\n`,
  );
  // An empty HOME: no Hugging Face cache, so every weight is missing.
  const home = join(dir, "home");
  process.env["HOME"] = home;
  process.env["BENCH_LLAMA_SERVER"] = "/nonexistent";
  const bench = join(home, ".bench");
  await Effect.runPromise(machineKey(bench).pipe(Effect.provide(NodeContext.layer)));
  await chmod(join(bench, "machine-key.pem"), 0o644);
  // Tool output naming this machine; `hf` absent; git and the missing llama-server run for real.
  const leak = `user ${real.username} on ${real.hostname} at ${real.home} and ${home}`;
  const run: Runner = (cmd, args, o) =>
    cmd === "git" || cmd === "/nonexistent"
      ? nodeRunner(cmd, args, o)
      : cmd === "hf"
        ? Effect.succeed({ code: null, stdout: "", stderr: "spawn hf ENOENT" })
        : Effect.succeed({
            code: 0,
            stdout: cmd === "lscpu" ? `Model name: Test CPU\n${leak}` : leak,
            stderr: "",
          });

  const lines: string[] = [];
  const spy = vi
    .spyOn(console, "log")
    .mockImplementation((m: unknown) => void lines.push(String(m)));
  const out = join(dir, "out");
  const result = await Effect.runPromise(
    contributeDoctor({
      home: bench,
      store: join(dir, "store"),
      handle: "test-friend",
      repo,
      run,
      platform: "linux",
      out,
      json: true,
    }).pipe(Effect.provide(NodeContext.layer)),
  ).finally(() => spy.mockRestore());

  const events = lines.map((l) => JSON.parse(l));
  const check = (id: string) => events.find((e) => e.event === "check" && e.id === id);
  expect(check("llama-server")).toMatchObject({
    status: "fail",
    detail: expect.stringContaining("/nonexistent not found"),
  });
  expect(check("llama-server").fix).toContain("BENCH_LLAMA_SERVER");
  expect(check("key")).toMatchObject({
    status: "fail",
    fix: `chmod 600 ${join(bench, "machine-key.pem")}`,
  });
  expect(check("repo")).toMatchObject({
    status: "fail",
    detail: expect.stringContaining("configs.yaml"),
  });
  expect(check("repo").fix).toContain("git stash push -m doctor -- configs.yaml");
  expect(check("repo").detail).toContain("releases/draft");
  // A local commit no remote-tracking branch contains, and a release absent from the commit.
  expect(check("repo").detail).toMatch(/^HEAD [0-9a-f]{40}: .*on no remote-tracking branch/);
  expect(check("repo").fix).toContain("tell the owner your HEAD sha");
  expect(check("repo").fix).toContain(
    "git checkout <the commit the owner named>   # releases/draft is not in this commit",
  );
  expect(check("hf")).toMatchObject({
    status: "fail",
    fix: expect.stringContaining("pipx install huggingface_hub"),
  });
  expect(check("llama-server").detail).not.toContain("backend");
  expect(check("weights")).toMatchObject({
    status: "warn",
    fix: expect.stringContaining("hf download Qwen/Qwen2.5-0.5B-Instruct-GGUF"),
  });
  expect(check("probe")).toMatchObject({ detail: expect.stringContaining("Test CPU") });
  expect(check("handle")).toMatchObject({ status: "pass" });
  expect(check("clock")).toMatchObject({ status: "pass" });
  for (const e of events.filter((x) => x.event === "check" && x.status !== "pass"))
    expect(e.fix).toBeTruthy();
  // The verdict comes last, after every check and the file.
  expect(events.at(-1)).toEqual({ event: "doctor", ok: false, path: result.path });
  expect(result.ok).toBe(false);
  expect(result.path).toMatch(/test-friend-diagnostics-\d{4}-\d{2}-\d{2}\.tar\.gz$/);

  const files = untar(await readFile(result.path ?? ""));
  expect([...files.keys()]).toEqual(
    expect.arrayContaining([
      "doctor.json",
      "raw/lscpu.txt",
      "raw/nvidia-smi.txt",
      "raw/hf.txt",
      "raw/llama-server.txt",
    ]),
  );
  expect(files.get("raw/lscpu.txt")).toMatch(/user <user> on <host> at .* and <home>/);
  expect(JSON.parse(files.get("doctor.json") ?? "").checks).toHaveLength(11);
  const all = [...files.values()].join("\n") + (await readFile(join(bench, "doctor.json"), "utf8"));
  for (const v of [home, real.home, real.hostname, real.username]) expect(all).not.toContain(v);
});

it("fails missing weights of a config named with --config (all configs: a warning)", async () => {
  process.env["HOME"] = join(dir, "home");
  const run: Runner = () => Effect.succeed({ code: null, stdout: "", stderr: "stubbed" });
  const weights = async (configs?: string[]) => {
    const r = await Effect.runPromise(
      runDoctor({
        home: join(dir, "bench"),
        store: join(dir, "store"),
        repo: REPO,
        run,
        platform: "linux",
        configs,
      }).pipe(Effect.provide(NodeContext.layer)),
    );
    return r.checks.find((c) => c.id === "weights");
  };
  expect(await weights(["smoke-config"])).toMatchObject({
    status: "fail",
    fix: expect.stringContaining("hf download Qwen/Qwen2.5-0.5B-Instruct-GGUF"),
  });
  expect(await weights()).toMatchObject({ status: "warn" });
});

it("warns about a CPU-only llama-server build on a machine with a GPU, not on a CPU-only one", async () => {
  process.env["HOME"] = join(dir, "home");
  const llamaCheck = async (gpu: boolean) => {
    const run: Runner = (cmd, args) =>
      Effect.succeed(
        cmd === "llama-server" && args[0] === "--version"
          ? { code: 0, stdout: "", stderr: "version: 13190 (abc1234)\n" }
          : cmd === "llama-server"
            ? { code: 0, stdout: "Available devices:\n", stderr: "" }
            : cmd === "nvidia-smi" && gpu && args.length > 0
              ? { code: 0, stdout: "NVIDIA GB10, [N/A]\n", stderr: "" }
              : { code: null, stdout: "", stderr: "stubbed" },
      );
    const r = await Effect.runPromise(
      runDoctor({
        home: join(dir, "bench"),
        store: join(dir, "store"),
        repo: REPO,
        run,
        platform: "linux",
        llamaServer: "llama-server",
        noStart: true,
      }).pipe(Effect.provide(NodeContext.layer)),
    );
    return r.checks.find((c) => c.id === "llama-server");
  };
  const onGpu = await llamaCheck(true);
  expect(onGpu).toMatchObject({
    status: "warn",
    detail: expect.stringContaining("a CPU-only build on a machine with a GPU (NVIDIA GB10)"),
    fix: expect.stringContaining("AGENTS.md § Build llama.cpp (Linux), NVIDIA"),
  });
  expect(onGpu?.detail).toContain("llama.cpp b13190 (abc1234), backend cpu");
  // On a CPU-only machine the CPU build is right: no build warning (the status is
  // still `warn` here only because --no-start leaves the start unchecked).
  const onCpu = await llamaCheck(false);
  expect(onCpu?.detail).toContain("backend cpu");
  expect(onCpu?.detail).not.toContain("CPU-only build");
  expect(onCpu?.fix).toBe("./bench contribute doctor");
});

it("without --diagnostics writes only <home>/doctor.json", async () => {
  process.env["HOME"] = join(dir, "home");
  const run: Runner = () => Effect.succeed({ code: null, stdout: "", stderr: "stubbed" });
  const bench = join(dir, "bench");
  const spy = vi.spyOn(console, "log").mockImplementation(() => undefined);
  const r = await Effect.runPromise(
    contributeDoctor({
      home: bench,
      store: join(dir, "store"),
      repo: REPO,
      run,
      platform: "linux",
      noStart: true,
      json: true,
    }).pipe(Effect.provide(NodeContext.layer)),
  ).finally(() => spy.mockRestore());
  expect(r.path).toBeNull();
  expect(JSON.parse(await readFile(join(bench, "doctor.json"), "utf8")).checks).toHaveLength(11);
});
