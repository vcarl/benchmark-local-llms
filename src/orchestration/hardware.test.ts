import { readFileSync } from "node:fs";
import { Schema } from "effect";
import { describe, expect, it } from "vitest";
import { HardwareProfile } from "../schema/run-manifest.js";
import { hardwareIdOf } from "../store/bundle.js";
import {
  gpuPoolBytes,
  hardwareId,
  parseAmdDrm,
  parseArmCpus,
  parseContainer,
  parseCoreTypes,
  parseCpuinfo,
  parseGpuCores,
  parseLscpu,
  parseNvidiaSmi,
  parseOsRelease,
  parseVirtualization,
  runtimeRunsHere,
} from "./hardware.js";

/** See __fixtures__/README.txt for which files are captured and which synthesized. */
const fixture = (file: string) =>
  readFileSync(new URL(`./__fixtures__/${file}`, import.meta.url), "utf-8");

describe("hardware parsers", () => {
  it("parseCoreTypes pairs perflevel names with physical core counts", () => {
    expect(parseCoreTypes("2\nSuper\n6\nPerformance\n12\n")).toEqual({ Super: 6, Performance: 12 });
    expect(parseCoreTypes("")).toBeUndefined();
  });

  it("parseGpuCores reads sppci_cores from system_profiler JSON", () => {
    const json = JSON.stringify({
      SPDisplaysDataType: [
        { _name: "Apple M5 Max", sppci_cores: "40", sppci_model: "Apple M5 Max" },
      ],
    });
    expect(parseGpuCores(json)).toEqual({ gpu: "Apple M5 Max", gpuCores: 40 });
    expect(parseGpuCores("not json")).toEqual({});
  });

  it("parseNvidiaSmi groups identical cards and lists mixed cards in first-seen order", () => {
    expect(
      parseNvidiaSmi(
        "NVIDIA GeForce RTX 4090, 24564\nNVIDIA GeForce RTX 4090, 24564\nNVIDIA RTX A2000, 6138\n",
        64,
      ),
    ).toEqual([
      { vendor: "nvidia", name: "NVIDIA GeForce RTX 4090", memoryGb: 24, count: 2 },
      { vendor: "nvidia", name: "NVIDIA RTX A2000", memoryGb: 6, count: 1 },
    ]);
    expect(parseNvidiaSmi("", 64)).toBeUndefined();
  });

  it("parseNvidiaSmi keeps a unified-memory GB10 with the system memory as its pool", () => {
    const gpus = parseNvidiaSmi(fixture("nvidia-smi-gb10.txt"), 128);
    expect(gpus).toEqual([
      { vendor: "nvidia", name: "NVIDIA GB10", memoryGb: 128, unified: true, count: 1 },
    ]);
    expect(gpuPoolBytes({ cpu: "x", cpuCores: 20, memoryGb: 128, os: "", gpus })).toBe(
      128 * 2 ** 30,
    );
  });

  it("parseAmdDrm reads a Strix Halo's VRAM carve-out and GTT, named by amd-smi or rocm-smi", () => {
    const halo = (vramGiB: number, gttGiB: number) => ({
      vendor: "0x1002\n",
      device: "0x1586\n",
      vramBytes: String(vramGiB * 2 ** 30),
      gttBytes: String(gttGiB * 2 ** 30),
    });
    const big = parseAmdDrm([halo(96, 15)], fixture("amd-smi-strix-halo.json"));
    expect(big).toEqual([
      { vendor: "amd", name: "AMD Radeon 8060S Graphics", memoryGb: 96, gttGb: 15, count: 1 },
    ]);
    const small = parseAmdDrm([halo(0.5, 110)], fixture("rocm-smi-strix-halo.txt"));
    expect(small).toEqual([
      { vendor: "amd", name: "AMD Radeon 8060S Graphics", memoryGb: 1, gttGb: 110, count: 1 },
    ]);
    expect(gpuPoolBytes({ cpu: "x", cpuCores: 32, memoryGb: 32, os: "", gpus: small })).toBe(
      111 * 2 ** 30,
    );
    expect(
      parseAmdDrm([{ vendor: "0x1002", device: "0x1586", vramBytes: "-", gttBytes: "-" }]),
    ).toBeUndefined();
    expect(parseAmdDrm([{ ...halo(96, 15), gttBytes: "-" }])).toEqual([
      { vendor: "amd", name: "AMD GPU 1002:1586", memoryGb: 96, count: 1 },
    ]);
    const na = parseAmdDrm([halo(96, 15)], '{"asic": {"market_name": "N/A"}}');
    expect(na?.[0]?.name).toBe("AMD GPU 1002:1586");
    expect(parseAmdDrm([{ vendor: "0x10de", device: "0x2684", vramBytes: "1" }])).toBeUndefined();
  });

  it("gpuPoolBytes sums discrete cards by count; shared pools (GTT, unified) count once", () => {
    const pro = parseNvidiaSmi(
      "NVIDIA RTX PRO 6000 Blackwell Workstation Edition, 97887\n".repeat(2),
      94,
    );
    expect(pro?.[0]?.count).toBe(2);
    expect(gpuPoolBytes({ cpu: "x", cpuCores: 16, memoryGb: 94, os: "", gpus: pro })).toBe(
      192 * 2 ** 30,
    );
    const mixed = parseNvidiaSmi(
      "NVIDIA GeForce RTX 4090, 24564\nNVIDIA GeForce RTX 4090, 24564\nNVIDIA RTX A2000, 6138\n",
      64,
    );
    expect(gpuPoolBytes({ cpu: "x", cpuCores: 16, memoryGb: 64, os: "", gpus: mixed })).toBe(
      54 * 2 ** 30,
    );
  });

  it("parseVirtualization and parseContainer read a VM and a container, absent on bare metal", () => {
    const vmLscpu = "Model name: AMD Ryzen 9 9950X3D 16-Core Processor\nHypervisor vendor: KVM\n";
    expect(parseVirtualization("", vmLscpu)).toBe("KVM");
    expect(parseVirtualization("kvm\n", vmLscpu)).toBe("kvm");
    expect(parseVirtualization("none\n", fixture("lscpu-strix-halo.txt"))).toBeUndefined();
    expect(parseContainer("docker\n0::/\n")).toBe("docker");
    expect(parseContainer("none\n12:devices:/kubepods/pod1/abc\n")).toBe("kubepods");
    expect(parseContainer("none\n0::/init.scope\n")).toBeUndefined();
    expect(parseContainer("")).toBeUndefined();
  });

  it("gpuPoolBytes is 0 without GPUs", () => {
    expect(gpuPoolBytes({ cpu: "Apple M5 Max", cpuCores: 18, memoryGb: 128, os: "" })).toBe(0);
  });

  it("parseLscpu reads GB10's two core types and x86 / Docker models", () => {
    expect(parseLscpu(fixture("lscpu-gb10.txt"))).toEqual({
      cpu: "Cortex-A725 + Cortex-X925",
      coreTypes: { "Cortex-A725": 10, "Cortex-X925": 10 },
    });
    expect(parseLscpu(fixture("lscpu-strix-halo.txt"))).toEqual({
      cpu: "AMD RYZEN AI MAX+ 395 w/ Radeon 8060S",
    });
    expect(parseLscpu(fixture("lscpu-docker-arm64.txt"))).toEqual({});
    expect(parseLscpu(fixture("lscpu-docker-amd64.txt"))).toEqual({});
    expect(parseLscpu("")).toEqual({});
  });

  it("parseArmCpus names arm64 cores by MIDR, from midr_el1 or /proc/cpuinfo", () => {
    const gb10 = {
      cpu: "Cortex-A725 + Cortex-X925",
      coreTypes: { "Cortex-A725": 10, "Cortex-X925": 10 },
    };
    expect(parseArmCpus(fixture("midr-gb10.txt"))).toEqual(gb10);
    expect(parseArmCpus(fixture("cpuinfo-gb10.txt"))).toEqual(gb10);
    // The Docker VM's virtual CPU is in no table: named by implementer and part, never "unknown".
    expect(parseArmCpus(fixture("midr-docker-arm64.txt"))).toEqual({ cpu: "Apple part 0x000" });
    expect(parseArmCpus(fixture("cpuinfo-docker-arm64.txt"))).toEqual({ cpu: "Apple part 0x000" });
    expect(parseArmCpus("0x00000000ff0f1230\n")).toEqual({ cpu: "Implementer 0xff part 0x123" });
    // More cores sort first; a tie sorts by name.
    expect(parseArmCpus("0x410fd4f0\n0x410fd4f0\n0x410fd800\n").cpu).toBe(
      "Neoverse-V2 + Cortex-A520",
    );
    expect(parseArmCpus(fixture("cpuinfo-docker-amd64.txt"))).toEqual({});
  });

  it("parseCpuinfo reads the x86 model name; arm64 has none", () => {
    expect(parseCpuinfo(fixture("cpuinfo-docker-amd64.txt"))).toBe("VirtualApple @ 2.50GHz");
    expect(parseCpuinfo(fixture("cpuinfo-docker-arm64.txt"))).toBeUndefined();
  });

  it("runtimeRunsHere refuses MLX off macOS", () => {
    expect(runtimeRunsHere("llamacpp", "linux")).toBe(true);
    expect(runtimeRunsHere("mlx", "linux")).toBe(false);
    expect(runtimeRunsHere("omlx", "linux")).toBe(false);
    expect(runtimeRunsHere("mlx", "darwin")).toBe(true);
  });

  it("parseOsRelease reads PRETTY_NAME", () => {
    expect(parseOsRelease('NAME="Ubuntu"\nPRETTY_NAME="Ubuntu 24.04.1 LTS"\n')).toBe(
      "Ubuntu 24.04.1 LTS",
    );
    expect(parseOsRelease(fixture("os-release-docker.txt"))).toBe("Ubuntu 24.04.5 LTS");
    expect(parseOsRelease("")).toBeUndefined();
  });

  it("hardwareId hashes the spec fields only: the OS version does not change it", () => {
    const p = { cpu: "Apple M5 Max", cpuCores: 18, memoryGb: 128, os: "macOS 27.0.1" };
    expect(hardwareId(p)).toMatch(/^[0-9a-f]{12}$/);
    expect(hardwareId({ ...p, os: "macOS 27.1" })).toBe(hardwareId(p));
    expect(hardwareId({ ...p, memoryGb: 64 })).not.toBe(hardwareId(p));
  });

  it("the owner's stored macOS profile keeps its hardware ids", () => {
    const owner = {
      coreTypes: { Performance: 12, Super: 6 },
      cpu: "Apple M5 Max",
      cpuCores: 18,
      gpu: "Apple M5 Max",
      gpuCores: 40,
      memoryGb: 128,
      os: "macOS 27.0.1",
    };
    expect(hardwareIdOf(owner)).toBe(
      "771252e96dfed8bd703d9bf1720ab9beee5767f541cc2a9bf6fd5678e4e3bfd3",
    );
    expect(hardwareId(owner)).toBe("771252e96dfe");
  });

  it("a profile without virtualization or container decodes, and one with them too", () => {
    const old = { cpu: "x", cpuCores: 8, memoryGb: 32, os: "Ubuntu 24.04.5 LTS" };
    expect(Schema.decodeUnknownSync(HardwareProfile)(old)).toEqual(old);
    const boxed = { ...old, virtualization: "KVM", container: "docker" };
    expect(Schema.decodeUnknownSync(HardwareProfile)(boxed)).toEqual(boxed);
  });
});
