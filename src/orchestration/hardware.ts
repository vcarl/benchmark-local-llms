/**
 * Hardware profile stamped into every attempt header's `env.hardware`, and the
 * `hardwareId` derived from it. macOS reads `sysctl`, `system_profiler`, and
 * `sw_vers`; Linux reads `lscpu` (else arm64 MIDR, else `/proc/cpuinfo`), `/etc/os-release`,
 * `nvidia-smi`, and amdgpu's `/sys/class/drm` files (named by `amd-smi`, else
 * `rocm-smi`); Windows reads `nvidia-smi`. ponytail: no Intel or Windows-WMI GPU
 * probe until a contributor's xpu-smi/clinfo or Win32_VideoController output
 * exists to test against.
 * Every probe degrades to an absent field — a probe never fails a run. The
 * profile carries no hostname, serial number, or user name.
 */
import os from "node:os";
import { Command, type CommandExecutor } from "@effect/platform";
import { Effect } from "effect";
import { stableStringify } from "../config/hashing.js";
import { shortSha256 } from "../legacy/identity.js";
import type { Runtime } from "../schema/enums.js";
import type { HardwareProfile } from "../schema/run-manifest.js";

/** `hw.nperflevels`, then a name/count line pair per level → `{ name: cores }`. */
export const parseCoreTypes = (raw: string): Record<string, number> | undefined => {
  const [, ...rest] = raw.split("\n").map((l) => l.trim());
  const out: Record<string, number> = {};
  for (let i = 0; i + 1 < rest.length; i += 2) {
    const n = Number(rest[i + 1]);
    if (rest[i] && Number.isInteger(n)) out[rest[i] as string] = n;
  }
  return Object.keys(out).length === 0 ? undefined : out;
};

/** `system_profiler SPDisplaysDataType -json` → the first display GPU's model and core count. */
export const parseGpuCores = (raw: string): Pick<HardwareProfile, "gpu" | "gpuCores"> => {
  const parsed = Effect.runSync(
    Effect.try(() => JSON.parse(raw) as unknown).pipe(Effect.orElseSucceed(() => null)),
  );
  const gpu = (parsed as { SPDisplaysDataType?: Array<Record<string, unknown>> } | null)
    ?.SPDisplaysDataType?.[0];
  if (gpu === undefined) return {};
  const model = gpu["sppci_model"] ?? gpu["_name"];
  const cores = Number(gpu["sppci_cores"]);
  return {
    ...(typeof model === "string" ? { gpu: model } : {}),
    ...(Number.isInteger(cores) ? { gpuCores: cores } : {}),
  };
};

export type Gpu = NonNullable<HardwareProfile["gpus"]>[number];

/** Identical entries group into one with a count, in first-seen order. */
const grouped = (gpus: ReadonlyArray<Omit<Gpu, "count">>): Gpu[] | undefined => {
  const groups = new Map<string, Gpu>();
  for (const g of gpus) {
    const key = stableStringify(g);
    const seen = groups.get(key);
    groups.set(key, seen === undefined ? { ...g, count: 1 } : { ...seen, count: seen.count + 1 });
  }
  return groups.size === 0 ? undefined : [...groups.values()];
};

/**
 * `nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits` (MiB).
 * A GPU on unified memory (GB10) reports `[N/A]`: its pool is system memory.
 */
export const parseNvidiaSmi = (raw: string, systemMemoryGb: number): Gpu[] | undefined =>
  grouped(
    raw.split("\n").flatMap((line) => {
      const [name, mib, ...extra] = line.split(",").map((c) => c.trim());
      if (!name || !mib || extra.length > 0) return [];
      if (/^\[.*\]$/.test(mib)) {
        return [
          { vendor: "nvidia" as const, name, memoryGb: systemMemoryGb, unified: true as const },
        ];
      }
      if (!Number.isFinite(Number(mib))) return [];
      return [{ vendor: "nvidia" as const, name, memoryGb: Math.round(Number(mib) / 1024) }];
    }),
  );

/**
 * amdgpu cards under `/sys/class/drm/card<N>/device` (`vendor` `0x1002`): VRAM
 * carve-out → `memoryGb`, GTT (system memory the GPU maps) → `gttGb`. `names` is
 * `amd-smi static --asic --json` (`market_name`) or `rocm-smi --showproductname`
 * (`Card Series:`), matched to cards by order; else the PCI id names the card.
 */
export const parseAmdDrm = (
  cards: ReadonlyArray<{
    vendor: string;
    device: string;
    vramBytes?: string | undefined;
    gttBytes?: string | undefined;
  }>,
  names?: string,
): Gpu[] | undefined => {
  const labels = [
    ...(names ?? "").matchAll(/"market_name"\s*:\s*"([^"]+)"|Card Series:\s*(.+)/g),
  ].map((m) => (m[1] ?? m[2] ?? "").trim().replace(/^n\/a$/i, ""));
  const gb = (bytes: string | undefined) => Math.round(Number(bytes) / 2 ** 30);
  return grouped(
    cards
      .filter((c) => c.vendor.trim() === "0x1002" && Number.isFinite(Number(c.vramBytes)))
      .map((c, i) => ({
        vendor: "amd" as const,
        name: labels[i] || `AMD GPU 1002:${c.device.trim().replace(/^0x/, "")}`,
        memoryGb: gb(c.vramBytes),
        ...(Number.isFinite(Number(c.gttBytes)) ? { gttGb: gb(c.gttBytes) } : {}),
      })),
  );
};

type CpuInfo = { cpu?: string; coreTypes?: Record<string, number> };

/**
 * Core clusters → `cpu` (distinct names by core count, then name, joined with
 * ` + `) and `coreTypes` when there are two or more names.
 */
const fromClusters = (clusters: ReadonlyArray<{ name: string; cores: number }>): CpuInfo => {
  const cores = new Map<string, number>();
  for (const c of clusters) cores.set(c.name, (cores.get(c.name) ?? 0) + c.cores);
  const sorted = [...cores].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : a > b ? 1 : 0));
  if (sorted.length === 0) return {};
  const cpu = sorted.map(([name]) => name).join(" + ");
  if (sorted.length === 1 || sorted.some(([, n]) => !Number.isInteger(n))) return { cpu };
  return { cpu, coreTypes: Object.fromEntries(sorted) };
};

/**
 * `lscpu` (C locale) → the CPU model, and physical cores per core type when the
 * CPU has more than one (one `Model name` section each: GB10's Cortex-X925 and
 * Cortex-A725). A `-` model (lscpu does not know the part) reads as absent.
 */
export const parseLscpu = (raw: string): CpuInfo => {
  const types: Array<{ name: string; cores: number; sockets: number }> = [];
  let cur: (typeof types)[number] | undefined;
  for (const line of raw.split("\n")) {
    const [, key = "", value = ""] = /^\s*([^:]+):\s*(.*?)\s*$/.exec(line) ?? [];
    if (key === "Model name") {
      cur =
        value === "" || value === "-" ? undefined : { name: value, cores: Number.NaN, sockets: 1 };
      if (cur !== undefined) types.push(cur);
    } else if (cur !== undefined && /^Core\(s\) per (socket|cluster)$/.test(key)) {
      cur.cores = Number(value);
    } else if (cur !== undefined && /^(Socket|Cluster)\(s\)$/.test(key) && Number(value) > 0) {
      cur.sockets = Number(value);
    }
  }
  return fromClusters(types.map((t) => ({ name: t.name, cores: t.cores * t.sockets })));
};

/** arm64 MIDR implementer ids (Linux arch/arm64/include/asm/cputype.h, `ARM_CPU_IMP_*`). */
const IMPLEMENTERS: Record<string, string> = {
  "41": "ARM",
  "42": "Broadcom",
  "43": "Cavium",
  "46": "Fujitsu",
  "48": "HiSilicon",
  "4e": "NVIDIA",
  "50": "APM",
  "51": "Qualcomm",
  "61": "Apple",
  "6d": "Microsoft",
  c0: "Ampere",
};

/**
 * `<implementer>:<part>` → core name, from the same header's `*_CPU_PART_*`
 * defines. ponytail: cores a contributor's arm64 box is likely to have; any
 * other part reads `<implementer> part 0x<part>`, add it here when one shows up.
 */
const PARTS: Record<string, string> = {
  "41:d03": "Cortex-A53",
  "41:d05": "Cortex-A55",
  "41:d07": "Cortex-A57",
  "41:d08": "Cortex-A72",
  "41:d0b": "Cortex-A76",
  "41:d0c": "Neoverse-N1",
  "41:d40": "Neoverse-V1",
  "41:d41": "Cortex-A78",
  "41:d44": "Cortex-X1",
  "41:d46": "Cortex-A510",
  "41:d47": "Cortex-A710",
  "41:d48": "Cortex-X2",
  "41:d49": "Neoverse-N2",
  "41:d4d": "Cortex-A715",
  "41:d4e": "Cortex-X3",
  "41:d4f": "Neoverse-V2",
  "41:d80": "Cortex-A520",
  "41:d81": "Cortex-A720",
  "41:d82": "Cortex-X4",
  "41:d84": "Neoverse-V3",
  "41:d85": "Cortex-X925",
  "41:d87": "Cortex-A725",
  "41:d8e": "Neoverse-N3",
  "4e:004": "NVIDIA Carmel",
  "51:001": "Qualcomm Oryon",
  "c0:ac3": "Ampere-1",
  "c0:ac4": "Ampere-1a",
};

const hex = (n: number, width: number) => n.toString(16).padStart(width, "0");

/**
 * arm64 cores by MIDR: `midr_el1` values (one per CPU, from
 * `/sys/devices/system/cpu/cpu<N>/regs/identification`), else `/proc/cpuinfo`'s
 * `CPU implementer` / `CPU part` per processor. One logical CPU is one core
 * (these parts have no SMT). `{}` when no id is readable (x86).
 */
export const parseArmCpus = (raw: string): CpuInfo => {
  const midrs = [...raw.matchAll(/^\s*0x[0-9a-f]*([0-9a-f]{8})\s*$/gim)].map((m) => {
    const v = Number.parseInt(m[1] ?? "", 16);
    return { imp: (v >>> 24) & 0xff, part: (v >>> 4) & 0xfff };
  });
  const ids =
    midrs.length > 0
      ? midrs
      : raw.split(/\n\s*\n/).flatMap((block) => {
          const imp = /^CPU implementer\s*:\s*0x([0-9a-f]+)/im.exec(block)?.[1];
          const part = /^CPU part\s*:\s*0x([0-9a-f]+)/im.exec(block)?.[1];
          return imp && part ? [{ imp: parseInt(imp, 16), part: parseInt(part, 16) }] : [];
        });
  return fromClusters(
    ids.map(({ imp, part }) => ({
      name:
        PARTS[`${hex(imp, 2)}:${hex(part, 3)}`] ??
        `${IMPLEMENTERS[hex(imp, 2)] ?? `Implementer 0x${hex(imp, 2)}`} part 0x${hex(part, 3)}`,
      cores: 1,
    })),
  );
};

/** `/proc/cpuinfo` → its first `model name` (x86; arm64 kernels print none). */
export const parseCpuinfo = (raw: string): string | undefined =>
  raw.match(/^model name\s*:\s*(.+?)\s*$/m)?.[1];

/**
 * Bytes of GPU memory a model can spread over; 0 without GPUs. Discrete VRAM adds
 * up across cards (llama.cpp splits layers over every visible device) plus the
 * largest GTT, which is system memory every amdgpu card shares; a unified pool
 * (GB10) is system memory, so it counts once. Those two host-memory parts are
 * capped at `hostBytes` (a container's memory limit binds them; VRAM is outside it).
 */
export const gpuPoolBytes = (p: HardwareProfile, hostBytes = Number.POSITIVE_INFINITY): number => {
  const GiB = 2 ** 30;
  const gpus = p.gpus ?? [];
  const discrete = gpus.filter((g) => g.unified !== true);
  const host = (gb: number) => Math.min(gb * GiB, hostBytes);
  const vram =
    discrete.reduce((sum, g) => sum + g.count * g.memoryGb, 0) * GiB +
    host(Math.max(0, ...discrete.map((g) => g.gttGb ?? 0)));
  const unified = host(
    Math.max(0, ...gpus.filter((g) => g.unified === true).map((g) => g.memoryGb)),
  );
  return Math.max(vram, unified);
};

/** `systemd-detect-virt --vm`, else lscpu's `Hypervisor vendor` (KVM, VMware, Microsoft…); undefined on bare metal. */
export const parseVirtualization = (detectVirt: string, lscpu: string): string | undefined => {
  const vm = detectVirt.trim();
  return vm !== "" && vm !== "none" ? vm : /^Hypervisor vendor:\s*(.+?)\s*$/m.exec(lscpu)?.[1];
};

/**
 * `CONTAINER`'s output → the container kind: `systemd-detect-virt --container`,
 * the `/.dockerenv` / `/run/.containerenv` marker, else a runtime named in
 * `/proc/1/cgroup`; undefined outside one.
 */
export const parseContainer = (raw: string): string | undefined => {
  for (const line of raw.split("\n").map((l) => l.trim())) {
    if (/^[a-z][a-z-]*$/.test(line) && line !== "none") return line;
    const runtime = /docker|kubepods|containerd|libpod|lxc/.exec(line)?.[0];
    if (runtime !== undefined) return runtime;
  }
  return undefined;
};

/** MLX and oMLX need macOS; llama.cpp runs everywhere. */
export const runtimeRunsHere = (runtime: Runtime, platform: string = process.platform): boolean =>
  platform === "darwin" || (runtime !== "mlx" && runtime !== "omlx");

/** `/etc/os-release` → its `PRETTY_NAME`. */
export const parseOsRelease = (raw: string): string | undefined =>
  raw.match(/^PRETTY_NAME="?([^"\n]*)"?$/m)?.[1];

/** 12-hex identity of a machine: every profile field but `os`, so an OS update keeps it. */
export const hardwareId = (p: HardwareProfile): string => {
  const { os: _os, ...spec } = p;
  return shortSha256(stableStringify(spec));
};

/** A command's stdout; any failure (missing binary, non-zero exit) → "". `env` adds variables. */
export type Exec<R> = (
  cmd: string,
  args: ReadonlyArray<string>,
  env?: Record<string, string>,
) => Effect.Effect<string, never, R>;

const platformExec: Exec<CommandExecutor.CommandExecutor> = (cmd, args, env) =>
  Command.string(
    env === undefined
      ? Command.make(cmd, ...args)
      : Command.make(cmd, ...args).pipe(Command.env(env)),
  ).pipe(Effect.orElseSucceed(() => ""));

const NVIDIA_ARGS = ["--query-gpu=name,memory.total", "--format=csv,noheader,nounits"];

/** One line per amdgpu card: `0x1002 <device> <vram bytes> <gtt bytes>` (`-` when unreadable). */
export const AMD_DRM =
  'for d in /sys/class/drm/card*; do case "$d" in *-*) continue;; esac; v="$d/device"; [ "$(cat "$v/vendor" 2>/dev/null)" = 0x1002 ] || continue; echo "0x1002 $(cat "$v/device") $(cat "$v/mem_info_vram_total" 2>/dev/null || echo -) $(cat "$v/mem_info_gtt_total" 2>/dev/null || echo -)"; done';

export const CONTAINER =
  "systemd-detect-virt --container 2>/dev/null; [ -f /.dockerenv ] && echo docker; [ -f /run/.containerenv ] && echo podman; cat /proc/1/cgroup 2>/dev/null; true";

/** Each CPU's `midr_el1` file: absent on x86, so `cat` fails and reads "". */
const midrPaths = (cpus: number) =>
  Array.from(
    { length: cpus },
    (_, i) => `/sys/devices/system/cpu/cpu${i}/regs/identification/midr_el1`,
  );

const PERFLEVELS =
  'n=$(sysctl -n hw.nperflevels) && echo "$n" && i=0 && while [ "$i" -lt "$n" ]; do sysctl -n hw.perflevel$i.name hw.perflevel$i.physicalcpu; i=$((i+1)); done';

/** The profile, reading every external tool through `exec` (`contribute doctor` passes a recording one). */
export const probeWith = <R>(
  exec: Exec<R>,
  platform: string = process.platform,
): Effect.Effect<HardwareProfile, never, R> =>
  Effect.gen(function* () {
    const sh = (script: string) => exec("sh", ["-c", script]);
    const cpus = os.cpus();
    const base = {
      cpu: cpus[0]?.model.trim() || "unknown",
      cpuCores: cpus.length,
      memoryGb: Math.round(os.totalmem() / 2 ** 30),
    };
    const fallbackOs = `${os.type()} ${os.release()}`;
    if (platform === "darwin") {
      const coreTypes = parseCoreTypes(yield* sh(PERFLEVELS));
      const gpu = parseGpuCores(yield* exec("system_profiler", ["SPDisplaysDataType", "-json"]));
      const version = (yield* exec("sw_vers", ["-productVersion"])).trim();
      return {
        ...base,
        ...(coreTypes === undefined ? {} : { coreTypes }),
        ...gpu,
        os: version === "" ? fallbackOs : `macOS ${version}`,
      };
    }
    const nvidia = parseNvidiaSmi(yield* exec("nvidia-smi", NVIDIA_ARGS), base.memoryGb);
    if (platform === "win32") {
      return {
        ...base,
        ...(nvidia === undefined ? {} : { gpus: nvidia }),
        arch: process.arch,
        os: `Windows ${os.release()}`,
      };
    }
    // `Model name` and the core-count keys are translated outside the C locale.
    const lscpu = yield* exec("lscpu", [], { LC_ALL: "C" });
    let cores = parseLscpu(lscpu);
    let cpuinfoModel: string | undefined;
    if (cores.cpu === undefined) {
      const cpuinfo = yield* exec("cat", ["/proc/cpuinfo"]);
      cores = parseArmCpus((yield* exec("cat", midrPaths(base.cpuCores))) || cpuinfo);
      cpuinfoModel = parseCpuinfo(cpuinfo);
    }
    const cpu = cores.cpu ?? cpuinfoModel ?? base.cpu;
    const cards = (yield* sh(AMD_DRM)).split("\n").flatMap((line) => {
      const [vendor, device, vramBytes, gttBytes] = line.split(" ");
      return vendor && device ? [{ vendor, device, vramBytes, gttBytes }] : [];
    });
    const amdNames =
      cards.length === 0
        ? ""
        : (yield* exec("amd-smi", ["static", "--asic", "--json"])) ||
          (yield* exec("rocm-smi", ["--showproductname"]));
    const gpus = [...(nvidia ?? []), ...(parseAmdDrm(cards, amdNames) ?? [])];
    const virtualization = parseVirtualization(yield* exec("systemd-detect-virt", ["--vm"]), lscpu);
    const container = parseContainer(yield* sh(CONTAINER));
    return {
      ...base,
      cpu,
      ...(cores.coreTypes === undefined ? {} : { coreTypes: cores.coreTypes }),
      ...(gpus.length === 0 ? {} : { gpus }),
      ...(virtualization === undefined ? {} : { virtualization }),
      ...(container === undefined ? {} : { container }),
      arch: process.arch,
      os: parseOsRelease(yield* exec("cat", ["/etc/os-release"])) ?? fallbackOs,
    };
  });

const probe = probeWith(platformExec);

let memo: HardwareProfile | undefined;

/** The machine's hardware profile, probed once per process. */
export const probeHardware: Effect.Effect<HardwareProfile, never, CommandExecutor.CommandExecutor> =
  Effect.suspend(() =>
    memo !== undefined
      ? Effect.succeed(memo)
      : Effect.tap(probe, (p) =>
          Effect.sync(() => {
            memo = p;
          }),
        ),
  );
