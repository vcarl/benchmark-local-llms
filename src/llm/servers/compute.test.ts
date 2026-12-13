import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { computeOf, foldBootLine, listedBackend, listedDevices } from "./compute.js";

describe("listedBackend", () => {
  it("reads the GPU backend from --list-devices, else cpu; undefined for other output", () => {
    // Captured from Homebrew llama-server b12774 on an M5 Max.
    const mac =
      "Available devices:\n  BLAS: Accelerate (0 MiB, 0 MiB free)\n  MTL0: Apple M5 Max (110100 MiB, 110100 MiB free)\n";
    expect(listedBackend(mac)).toBe("metal");
    expect(
      listedBackend("Available devices:\n  CUDA0: NVIDIA GB10 (122502 MiB, 119000 MiB free)"),
    ).toBe("cuda");
    expect(
      listedBackend("Available devices:\n  Vulkan0: llvmpipe (LLVM 19) (8000 MiB, 8000 MiB free)"),
    ).toBe("cpu");
    expect(listedBackend("Available devices:\n")).toBe("cpu");
    expect(listedBackend("error: invalid argument: --list-devices")).toBeUndefined();
  });
});

describe("listedDevices", () => {
  it("lists the GPU devices with their memory, skipping CPU and llvmpipe", () => {
    const pro = "NVIDIA RTX PRO 6000 Blackwell Workstation Edition";
    expect(
      listedDevices(
        `Available devices:\n  CUDA0: ${pro} (97887 MiB, 97000 MiB free)\n  CUDA1: ${pro} (97887 MiB, 97000 MiB free)\n  Vulkan0: llvmpipe (LLVM 19) (8000 MiB, 8000 MiB free)\n`,
      ),
    ).toEqual([
      { backend: "cuda", name: pro, mib: 97887 },
      { backend: "cuda", name: pro, mib: 97887 },
    ]);
    // A 16 GB M1 Pro: ggml-metal reports Metal's recommended working set, not total RAM.
    expect(
      listedDevices(
        "Available devices:\n  BLAS: Accelerate (0 MiB, 0 MiB free)\n  MTL0: Apple M1 Pro (10922 MiB, 10922 MiB free)\n",
      ),
    ).toEqual([{ backend: "metal", name: "Apple M1 Pro", mib: 10922 }]);
    expect(listedDevices("error: invalid argument: --list-devices")).toEqual([]);
  });
});

const log = (file: string) =>
  readFileSync(new URL(`./__fixtures__/${file}`, import.meta.url), "utf-8").split("\n");

describe("compute", () => {
  it("reads the metal backend and layer offload from a captured llama-server boot", () => {
    const acc = log("llamacpp-boot-metal.log").reduce(foldBootLine, {});
    expect(computeOf("llamacpp", acc)).toEqual({
      backend: "metal",
      backendVersion: "12774",
      gpuLayers: { offloaded: 25, total: 25 },
      flashAttn: true,
    });
  });

  it.each([
    ["llamacpp-boot-cpu-docker.log", "cpu"],
    ["llamacpp-boot-cuda-gb10.log", "cuda"],
    ["llamacpp-boot-rocm-strix-halo.log", "rocm"],
    ["llamacpp-boot-vulkan-strix-halo.log", "vulkan"],
  ] as const)("reads %s as %s", (file, backend) => {
    const acc = log(file).reduce(foldBootLine, {});
    expect(computeOf("llamacpp", acc)).toEqual({ backend, backendVersion: "13190" });
  });

  it("names no backend from a default-verbosity boot (why the harness runs -lv 4)", () => {
    const acc = log("llamacpp-boot-cpu-docker-default-verbosity.log").reduce(foldBootLine, {});
    expect(computeOf("llamacpp", acc)).toBeUndefined();
  });

  it("reads cpu from a boot that names no backend and offloads 0 layers", () => {
    const acc = foldBootLine({}, "load_tensors: offloaded 0/25 layers to GPU");
    expect(computeOf("llamacpp", acc)).toEqual({
      backend: "cpu",
      gpuLayers: { offloaded: 0, total: 25 },
    });
  });

  it("keeps the first GPU backend over CPU lines either side; zero devices name none", () => {
    const lines = [
      "load_backend: loaded CPU backend from libggml-cpu.so",
      "ggml_cuda_init: found 1 ROCm devices:",
      "load_backend: loaded CPU backend from libggml-cpu.so",
      "ggml_vulkan: Found 1 Vulkan devices:",
    ];
    expect(lines.reduce(foldBootLine, {})).toEqual({ backend: "rocm" });
    expect(foldBootLine({}, "ggml_cuda_init: found 0 CUDA devices:")).toEqual({});
  });

  // Synthesized from llama.cpp's load_backend, ggml_vulkan and device_info formats.
  const info = (dev: string, desc: string) =>
    `0.00.1 I cmn  common_param:   - ${dev.padEnd(7)} : ${desc} (32000 MiB, 31000 MiB free)`;

  it("reads cpu from a dynamic build that loads CUDA but finds no device", () => {
    const lines = [
      "load_backend: loaded CUDA backend from /opt/llama.cpp/lib/libggml-cuda.so",
      "load_backend: loaded CPU backend from /opt/llama.cpp/lib/libggml-cpu-zen4.so",
      "common_param: device_info:",
      info("CPU", "AMD Ryzen 9 7950X"),
    ];
    expect(lines.reduce(foldBootLine, {})).toEqual({ backend: "cpu" });
    expect(foldBootLine({}, lines[0] as string)).toEqual({});
  });

  it("reads Mesa llvmpipe as cpu, and a real Vulkan GPU beside it as vulkan", () => {
    const llvmpipe = info("Vulkan0", "llvmpipe (LLVM 19.1.1, 256 bits)");
    const found = "ggml_vulkan: Found 1 Vulkan devices:";
    const cpu = info("CPU", "AMD Ryzen 9 7950X");
    expect([found, llvmpipe, cpu].reduce(foldBootLine, {})).toEqual({ backend: "cpu" });
    const radeon = info("Vulkan0", "AMD Radeon 8060S Graphics (RADV GFX1151)");
    const pipe1 = info("Vulkan1", "llvmpipe (LLVM 19.1.1, 256 bits)");
    expect([radeon, pipe1, cpu].reduce(foldBootLine, {})).toEqual({ backend: "vulkan" });
    expect(
      [llvmpipe, info("Vulkan1", "AMD Radeon 8060S Graphics")].reduce(foldBootLine, {}),
    ).toEqual({ backend: "vulkan" });
  });

  it("gives mlx and omlx a bare backend", () => {
    expect(computeOf("mlx", {})).toEqual({ backend: "mlx" });
    expect(computeOf("omlx", {})).toEqual({ backend: "mlx" });
  });

  it("gives llamacpp nothing when no backend line was seen", () => {
    expect(computeOf("llamacpp", {})).toBeUndefined();
  });

  it("leaves acc unchanged for other lines", () => {
    const acc = { backend: "metal" as const };
    expect(foldBootLine(acc, "0.00.1 I srv  load_model: model loaded")).toBe(acc);
  });
});
