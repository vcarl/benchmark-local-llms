#!/usr/bin/env tsx
/**
 * The Linux contributor end-to-end (`npm run e2e:linux`). The contributor's
 * machine is a `bench-contributor:local` container (Ubuntu, Node, CPU
 * llama.cpp; docker/contributor.Dockerfile, built when absent) over a fresh
 * `git clone` of HEAD, with the smoke-config weights mounted read-only from the
 * host's Hugging Face cache and its own `--home`/`--store` in a temp dir. The
 * owner is this host, importing into a temp store.
 *
 * Container: the hardware probe; `contribute` of smoke-config plus a canonical
 * config whose weights are absent (recorded as failed); `contribute doctor`
 * with four faults at once (edited configs.yaml, key mode 0644, a missing
 * BENCH_LLAMA_SERVER, missing weights); `pack` -> tarball 1; a smoke-config run
 * under an edited configs.yaml; `pack` -> tarball 2 (both runs).
 *
 * Host: `contribute import` of tarball 1 accepts and scores the run and
 * reports the failed config and the doctor summary; again, it is skipped and
 * nothing is written; tarball 2 skips run 1 and refuses the edited-config run;
 * a tarball with a flipped bundle byte, one with a `..` entry and one with a
 * symlink entry are refused whole and write nothing.
 *
 * `E2E_AMD64=1` also runs the probe in an emulated amd64 container (slow: it
 * installs Node and the dependencies). Nothing outside the temp dir is
 * written; it is removed on pass and kept on failure. Prints `E2E LINUX PASS`.
 */
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import * as path from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { readTarGz, writeTarGz } from "../src/contribute/tarball.js";
import { hfHubCache } from "../src/llm/servers/resolve-mlx.js";

const IMAGE = "bench-contributor:local";
const MODEL = "models--Qwen--Qwen2.5-0.5B-Instruct-GGUF";
const HF = path.join(hfHubCache(), MODEL);
const BAD = "qwen3.5-9b-llamacpp"; // canonical llama.cpp config whose weights are not mounted
const HANDLE = "e2e-linux";
const tmp = mkdtempSync(path.join(os.tmpdir(), "bench-e2e-linux-"));
const clone = path.join(tmp, "clone");
const box = path.join(tmp, "box"); // the container's /box: --home and --store
const ownerStore = path.join(tmp, "owner-store");

const fail = (message: string): never => {
  process.stderr.write(`E2E LINUX FAIL: ${message}\n(temp dir kept: ${tmp})\n`);
  process.exit(1);
};
const check = (ok: boolean, message: string) => {
  if (!ok) fail(message);
};
const say = (s: string) => process.stdout.write(`e2e-linux: ${s}\n`);

const sh = (cmd: string, args: string[], env: NodeJS.ProcessEnv = process.env) => {
  const p = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28, env });
  return { status: p.status, out: `${p.stdout}${p.stderr}`, stdout: p.stdout };
};
/** Echoes a step's output; a non-zero exit fails the pass unless `loose`. */
const ok = (what: string, r: ReturnType<typeof sh>, loose = false) => {
  process.stdout.write(r.out);
  check(loose || r.status === 0, `${what} exited ${r.status}`);
  return r;
};
/** `cmd` in the contributor container: the clone at /work, Linux node_modules linked in. */
const inBox = (what: string, cmd: string, opts: { loose?: boolean; env?: string[] } = {}) =>
  ok(
    what,
    sh("docker", [
      "run",
      "--rm",
      "--hostname",
      "e2e-linux-box",
      ...(opts.env ?? []).flatMap((e) => ["-e", e]),
      "-v",
      `${clone}:/work`,
      "-v",
      `${box}:/box`,
      "-w",
      "/work",
      "-v",
      `${HF}:/root/.cache/huggingface/hub/${MODEL}:ro`,
      "-e",
      "GIT_CONFIG_COUNT=1",
      "-e",
      "GIT_CONFIG_KEY_0=safe.directory",
      "-e",
      "GIT_CONFIG_VALUE_0=*",
      IMAGE,
      "sh",
      "-c",
      `[ -e node_modules ] || ln -s /opt/bench/node_modules node_modules; ${cmd}`,
    ]),
    opts.loose,
  );
const events = (out: string) =>
  out
    .split("\n")
    .filter((l) => l.startsWith("{"))
    .map((l) => JSON.parse(l) as Record<string, unknown>);
const FLAGS = "--home /box/home --store /box/store --json";
const fromBox = (p: unknown) => path.join(box, String(p).replace(/^\/box\//, ""));

// ---- prerequisites --------------------------------------------------------------------------
check(sh("docker", ["info"]).status === 0, "Docker is not running");
check(
  existsSync(HF),
  `smoke-config weights absent: hf download Qwen/Qwen2.5-0.5B-Instruct-GGUF (${HF})`,
);
if (sh("docker", ["image", "inspect", IMAGE]).status !== 0) {
  say(`building ${IMAGE}`);
  ok(
    "docker build",
    sh("docker", [
      "build",
      "-f",
      "docker/contributor.Dockerfile",
      "--build-context",
      "repo=.",
      "-t",
      IMAGE,
      "docker",
    ]),
  );
}
mkdirSync(box);
say(`temp dir ${tmp}`);
ok("git clone", sh("git", ["clone", "-q", process.cwd(), clone]));

// ---- contributor side -----------------------------------------------------------------------
const probe = inBox(
  "probe",
  `node_modules/.bin/tsx -e 'import {Effect} from "effect"; import {NodeContext} from "@effect/platform-node"; import {probeHardware} from "./src/orchestration/hardware.ts"; Effect.runPromise(probeHardware.pipe(Effect.provide(NodeContext.layer))).then(h=>process.stdout.write("probe "+JSON.stringify(h)+"\\n"))'`,
);
check(/"arch":"arm64"/.test(probe.out), "probe: not arm64");

const doneOf = (out: string, what: string) => {
  const done = events(out).filter((e) => e["event"] === "done");
  check(
    done.length === 1 && (done[0]?.["cells"] as number) > 0 && done[0]?.["unfinished"] === 0,
    `${what}: done events ${JSON.stringify(done)}`,
  );
  return String(done[0]?.["runId"]);
};
const pack = (what: string) => {
  const e = events(
    inBox(`pack ${what}`, `./bench contribute pack ${FLAGS} 2>/dev/null`).stdout,
  ).find((x) => x["event"] === "packed");
  check(e !== undefined, `pack ${what}: no packed event`);
  const file = fromBox(e?.["path"]);
  check(existsSync(file), `tarball ${file} absent`);
  return { file, runs: e?.["runs"] as number, failures: e?.["failures"] as number };
};

// Run 1: smoke-config completes; BAD fails fast (no weights), is recorded, and the exit is non-zero.
const run1 = inBox(
  "contribute smoke-config + failing config",
  `./bench contribute --config smoke-config --config ${BAD} --handle ${HANDLE} --challenges smoke ${FLAGS} 2>/dev/null`,
  { loose: true },
);
check(run1.status !== 0, "a contribute with a failing config exited 0");
check(
  events(run1.stdout).some((e) => e["event"] === "failed" && e["configId"] === BAD),
  `no failed event for ${BAD}`,
);
const r1 = doneOf(run1.stdout, "run 1");

// Doctor with four faults at once.
const broken = inBox(
  "doctor (four faults)",
  `cp configs.yaml /box/configs.bak; echo '# e2e edit' >> configs.yaml; chmod 644 /box/home/machine-key.pem; ./bench contribute doctor --handle ${HANDLE} --config smoke-config --config ${BAD} --no-start --diagnostics ${FLAGS} 2>/dev/null; echo "doctor-exit=$?"; cp /box/configs.bak configs.yaml; chmod 600 /box/home/machine-key.pem`,
  { env: ["BENCH_LLAMA_SERVER=/nonexistent"] },
);
const checks = events(broken.stdout).filter((e) => e["event"] === "check") as {
  id: string;
  status: string;
  detail: string;
  fix?: string;
}[];
say(
  `doctor report (four faults):\n${checks.map((c) => `${c.status.toUpperCase().padEnd(4)}  ${c.id.padEnd(12)} ${c.detail}${c.fix ? `\n      fix: ${c.fix.split("\n").join("\n           ")}` : ""}`).join("\n")}`,
);
for (const id of ["repo", "key", "llama-server", "weights"]) {
  const c = checks.find((x) => x.id === id);
  check(
    c?.status === "fail" && (c.fix ?? "") !== "",
    `doctor ${id}: want fail with a fix, got ${JSON.stringify(c)}`,
  );
}
check(!broken.out.includes("doctor-exit=0"), "doctor exited 0 with failing checks");
const diag = fromBox(events(broken.stdout).find((e) => e["event"] === "doctor")?.["path"]);
check(existsSync(diag), `diagnostics file ${diag} absent`);
const diagText = sh("tar", ["-xzOf", diag]).stdout;
check(diagText.length > 0, "diagnostics tarball is empty or unreadable");
for (const leak of ["e2e-linux-box", "/root/", "/box/"])
  check(!diagText.includes(leak), `diagnostics leak ${leak}`);

const t1 = pack("1");
check(t1.runs === 1 && t1.failures === 1, `pack 1: ${JSON.stringify(t1)}`);

// Run 2: smoke-config under an edited configs.yaml (temperature 0.0 -> 0.1): a new run id.
const run2 = inBox(
  "contribute under an edited config",
  `cp configs.yaml /box/configs.bak; sed -i '0,/temperature: 0.0/s//temperature: 0.1/' configs.yaml; ./bench contribute --config smoke-config --handle ${HANDLE} --challenges smoke ${FLAGS} 2>/dev/null; s=$?; cp /box/configs.bak configs.yaml; exit $s`,
);
const r2 = doneOf(run2.stdout, "run 2");
check(r1 !== r2, "the edited config reused run 1");
const t2 = pack("2");
check(t2.runs === 2, `pack 2: ${JSON.stringify(t2)}`);
say(`run 1 ${r1}, run 2 (edited config) ${r2}`);

// ---- owner side -----------------------------------------------------------------------------
interface Report {
  fileProblems: string[];
  error: string | null;
  runs: { runId: string; configId: string; state: string; reasons: string[] }[];
  scoring: { appended: number; present: number } | null;
  failures: { configId: string; reason: string }[] | null;
  doctor: { pass: number; warn: number; fail: number } | null;
}
const written = () =>
  existsSync(ownerStore) ? readdirSync(ownerStore, { recursive: true }).length : 0;
const imp = (file: string) => {
  const r = sh("./bench", ["contribute", "import", "--store", ownerStore, file]);
  process.stdout.write(r.out);
  return { ...r, report: JSON.parse(readFileSync(`${file}.import.json`, "utf8")) as Report };
};

const first = imp(t1.file);
const rep = first.report;
check(
  first.status === 0 &&
    rep.error === null &&
    rep.runs.length === 1 &&
    rep.runs[0]?.runId === r1 &&
    rep.runs[0]?.state === "accepted" &&
    (rep.scoring?.appended ?? 0) > 0 &&
    rep.failures?.length === 1 &&
    rep.failures[0]?.configId === BAD &&
    (rep.doctor?.fail ?? 0) >= 4,
  `import 1: ${JSON.stringify(rep)}`,
);
// Every execution of every placed bundle (the code_exec item included) has a score.
for (const f of readdirSync(path.join(ownerStore, "bundles"))) {
  const count = (dir: string, re: RegExp) =>
    readFileSync(path.join(ownerStore, dir, f), "utf8")
      .split("\n")
      .filter((l) => re.test(l)).length;
  const n = count("scores", /"scorer"/);
  check(
    n > 0 && n === count("bundles", /"executedAt"/),
    `bundle ${f}: executions and scores differ`,
  );
}
say(
  `import 1: run ${r1} accepted, ${rep.scoring?.appended} scores; failed ${BAD} and doctor ${JSON.stringify(rep.doctor)} reported`,
);

const after1 = written();
const again = imp(t1.file);
check(
  again.status === 0 && again.report.runs[0]?.state === "skipped" && written() === after1 + 0,
  `re-import: ${JSON.stringify(again.report.runs)} (store ${after1} -> ${written()})`,
);

const second = imp(t2.file);
const byId = new Map(second.report.runs.map((r) => [r.runId, r]));
check(
  second.status === 0 &&
    byId.get(r1)?.state === "skipped" &&
    byId.get(r2)?.state === "refused" &&
    (byId.get(r2)?.reasons ?? []).some((s) => /config/i.test(s)),
  `import 2: ${JSON.stringify(second.report.runs)}`,
);
say(`import 2: edited-config run refused: ${byId.get(r2)?.reasons[0]}`);

/** `file` is refused whole (non-zero exit, a file problem matching `re`) and the store is unchanged. */
const refusedWhole = (what: string, file: string, re: RegExp) => {
  const before = written();
  const r = imp(file);
  check(
    r.status !== 0 &&
      r.report.fileProblems.some((p) => re.test(p)) &&
      r.report.runs.length === 0 &&
      written() === before,
    `${what}: exit ${r.status}, ${JSON.stringify(r.report.fileProblems)}, store ${before} -> ${written()}`,
  );
  say(`${what} refused: ${r.report.fileProblems[0]}`);
};
const t1Files = readTarGz(readFileSync(t1.file));
check(t1Files._tag === "Right", "re-reading tarball 1");
const entries = [...(t1Files as { right: Map<string, Uint8Array> }).right].map(([name, bytes]) => ({
  name,
  bytes: Uint8Array.from(bytes),
}));

// One flipped bundle byte.
const victim = entries.find((e) => e.name.startsWith("bundles/")) ?? fail("no bundle in tarball 1");
const flipped = entries.map((e) =>
  e === victim ? { name: e.name, bytes: Uint8Array.from(e.bytes) } : e,
);
const fb = flipped.find((e) => e.name === victim.name)?.bytes ?? fail("no victim");
const mid = Math.floor(fb.length / 2);
fb[mid] = (fb[mid] ?? 0) ^ 0x01;
const tampered = path.join(tmp, "tampered.tar.gz");
writeFileSync(tampered, writeTarGz(flipped));
refusedWhole("tampered tarball", tampered, /does not hash/);

/** Tarball 1 with its first header renamed to `name` and typeflag `type`, checksum recomputed. */
const patched = (file: string, name: string, type: string) => {
  const tar = Buffer.from(gunzipSync(writeTarGz(entries)));
  tar.fill(0, 0, 100);
  tar.write(name, 0, "ascii");
  tar.write(type, 156, "ascii");
  if (type === "2") tar.write("/etc/passwd", 157, "ascii"); // linkname
  tar.fill(0x20, 148, 156);
  const sum = tar.subarray(0, 512).reduce((a, b) => a + b, 0);
  tar.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "ascii");
  writeFileSync(file, gzipSync(tar));
  return file;
};
refusedWhole(
  "`..` entry",
  patched(path.join(tmp, "dotdot.tar.gz"), "../manifest.json", "0"),
  /name not allowed/,
);
refusedWhole(
  "symlink entry",
  patched(path.join(tmp, "symlink.tar.gz"), "manifest.json", "2"),
  /not a regular file/,
);

// ---- optional: emulated amd64 probe ---------------------------------------------------------
let amd64 = "skipped (E2E_AMD64 unset)";
if (process.env["E2E_AMD64"] === "1") {
  const node = "26.8.1";
  const r = ok(
    "amd64 probe",
    sh("docker", [
      "run",
      "--rm",
      "--platform",
      "linux/amd64",
      "-v",
      `${clone}:/src:ro`,
      "-e",
      "HUSKY=0",
      "ubuntu:24.04",
      "sh",
      "-c",
      `set -e; apt-get update -qq && apt-get install -y -qq --no-install-recommends ca-certificates curl xz-utils libatomic1 >/dev/null; curl -fsSL https://nodejs.org/dist/v${node}/node-v${node}-linux-x64.tar.xz | tar -xJ -C /usr/local --strip-components=1; cp -r /src /work; cd /work; npm ci --ignore-scripts --no-audit --no-fund >/dev/null; node_modules/.bin/tsx -e 'import {Effect} from "effect"; import {NodeContext} from "@effect/platform-node"; import {probeHardware} from "./src/orchestration/hardware.ts"; Effect.runPromise(probeHardware.pipe(Effect.provide(NodeContext.layer))).then(h=>process.stdout.write("probe "+JSON.stringify(h)+"\\n"))'`,
    ]),
  );
  check(/"arch":"x64"/.test(r.out), "amd64 probe: not x64");
  amd64 = "passed (probe)";
}
say(`amd64: ${amd64}`);

rmSync(tmp, { recursive: true });
process.stdout.write(
  `E2E LINUX PASS run ${r1} accepted and scored; re-import skipped; edited-config run ${r2} refused; failed ${BAD} and the four-fault doctor in the import report; tampered, \`..\` and symlink tarballs refused whole\n`,
);
