/**
 * `env.compute`: what the model ran on, read from the server's boot output.
 * llama.cpp prints its devices, build and layer offload while it starts (the
 * harness runs it at `-lv 4`, where recent builds print the `device_info`
 * block); MLX has no layer offload and needs no log. The probe never fails a
 * run, so every field but `backend` is optional.
 */
import { Schema } from "effect";
import type { Runtime } from "../../schema/enums.js";

export const Compute = Schema.Struct({
  backend: Schema.Literal("metal", "mlx", "cuda", "rocm", "vulkan", "sycl", "cpu"),
  backendVersion: Schema.optional(Schema.String),
  gpuLayers: Schema.optional(Schema.Struct({ offloaded: Schema.Number, total: Schema.Number })),
  flashAttn: Schema.optional(Schema.Boolean),
});
export type Compute = typeof Compute.Type;

/** ggml backend and device names (`CUDA0`, `ROCm0`, `Vulkan0`, `MTL0`, `CPU`) → backend. */
const BACKENDS: Record<string, Compute["backend"]> = {
  CUDA: "cuda",
  ROCm: "rocm",
  Vulkan: "vulkan",
  MTL: "metal",
  Metal: "metal",
  SYCL: "sycl",
  CPU: "cpu",
  BLAS: "cpu",
};

/**
 * The backend a line shows a device on: a `device_info` entry
 * (`  - CUDA0   : NVIDIA GB10 (… MiB, … MiB free)`) or a static build's CUDA/ROCm
 * init finding at least one device. Mesa's llvmpipe/lavapipe Vulkan device is a
 * CPU rasterizer, so it reads `cpu`. A `load_backend: loaded <X> backend` line
 * names a GPU backend even when it finds no device, so it only ever reads `cpu`.
 */
const backendOf = (line: string): Compute["backend"] | undefined => {
  const device = /common_param:\s+- ([A-Za-z]+?)\d*\s*: (.*)\(\d+ MiB, \d+ MiB free\)/.exec(line);
  if (device !== null) {
    const backend = BACKENDS[device[1] ?? ""];
    return backend === "vulkan" && /llvmpipe|lavapipe/i.test(device[2] ?? "") ? "cpu" : backend;
  }
  const init = /ggml_cuda_init: found [1-9]\d* (CUDA|ROCm) devices/.exec(line)?.[1];
  if (init !== undefined) return BACKENDS[init];
  const loaded = /load_backend: loaded (\w+) backend/.exec(line)?.[1];
  return loaded !== undefined && BACKENDS[loaded] === "cpu" ? "cpu" : undefined;
};

/**
 * The GPU devices `llama-server --list-devices` lists
 * (`  CUDA0: NVIDIA GB10 (122502 MiB, 119000 MiB free)`, one line per device), with
 * the memory it reports (on Metal: the recommended working set). CPU, BLAS and
 * llvmpipe/lavapipe entries are not GPUs.
 */
export const listedDevices = (
  raw: string,
): Array<{ backend: Compute["backend"]; name: string; mib: number }> =>
  raw.split("\n").flatMap((line) => {
    const m = /^\s+([A-Za-z]+?)\d*: (.*) \((\d+) MiB, \d+ MiB free\)/.exec(line);
    const backend = m === null ? undefined : BACKENDS[m[1] ?? ""];
    if (backend === undefined || backend === "cpu") return [];
    if (backend === "vulkan" && /llvmpipe|lavapipe/i.test(m?.[2] ?? "")) return [];
    return [{ backend, name: m?.[2] ?? "", mib: Number(m?.[3]) }];
  });

/**
 * `llama-server --list-devices` → the backend the build runs on: the first GPU
 * device's, else `cpu`; undefined when the output is not a device list (an older build).
 */
export const listedBackend = (raw: string): Compute["backend"] | undefined =>
  raw.includes("Available devices:") ? (listedDevices(raw)[0]?.backend ?? "cpu") : undefined;

/**
 * Fold one llama-server output line into what has been read so far. A GPU
 * backend outranks `cpu`; with two GPU backends built in, the first seen is kept.
 */
export const foldBootLine = (acc: Partial<Compute>, line: string): Partial<Compute> => {
  const backend = backendOf(line);
  if (backend !== undefined) {
    return acc.backend === undefined || (acc.backend === "cpu" && backend !== "cpu")
      ? { ...acc, backend }
      : acc;
  }
  const build = /common_params_print_info: build (\d+)/.exec(line);
  if (build?.[1] !== undefined) return { ...acc, backendVersion: build[1] };
  const layers = /load_tensors: offloaded (\d+)\/(\d+) layers to GPU/.exec(line);
  if (layers?.[1] !== undefined && layers[2] !== undefined) {
    return { ...acc, gpuLayers: { offloaded: Number(layers[1]), total: Number(layers[2]) } };
  }
  const flash = /llama_context: flash_attn\s*=\s*(enabled|disabled)/.exec(line);
  if (flash?.[1] !== undefined) return { ...acc, flashAttn: flash[1] === "enabled" };
  return acc;
};

/**
 * The runtime's compute, or `undefined` when llama.cpp's boot log named no
 * backend. A boot that names none but offloads 0 layers ran on the CPU.
 */
export const computeOf = (runtime: Runtime, acc: Partial<Compute>): Compute | undefined => {
  if (runtime === "mlx" || runtime === "omlx") return { backend: "mlx" };
  const backend = acc.backend ?? (acc.gpuLayers?.offloaded === 0 ? "cpu" : undefined);
  return backend === undefined ? undefined : { ...acc, backend };
};
