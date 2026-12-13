import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { type DeviceFacts, deviceHints, parseDeviceFacts } from "../device-hints.js";

const fixture = (file: string) =>
  readFileSync(new URL(`../../../orchestration/__fixtures__/${file}`, import.meta.url), "utf-8");
const UBUNTU = fixture("os-release-docker.txt");

/** A bare-metal Ubuntu box whose devices all work. */
const linux = (raw: string, more: Partial<DeviceFacts> = {}): DeviceFacts => ({
  ...parseDeviceFacts(`${UBUNTU}\n${raw}`),
  platform: "linux",
  nvidiaSmi: false,
  ...more,
});
const ids = (f: DeviceFacts) => deviceHints(f).map((h) => h.id);

it("parseDeviceFacts reads PCI display vendors, device nodes, loaders, nvcc and the OS family", () => {
  expect(
    parseDeviceFacts(
      `${UBUNTU}\npci 0x10de\npci 0x1002\nnvidia-dev\nrender denied\nrender ok\nvulkan-loader\nrocm\ncc 12.0\ncc 12.0\nnvcc offpath 12.0\n`,
    ),
  ).toEqual({
    pkg: "apt",
    distro: "ubuntu",
    pci: ["nvidia", "amd"],
    nvidiaDev: true,
    render: "ok",
    vulkanLoader: true,
    rocm: true,
    computeCap: "12.0",
    nvcc: { version: "12.0", onPath: false },
  });
  expect(parseDeviceFacts("ID=fedora\n")).toMatchObject({ pkg: "dnf", render: "none", pci: [] });
  expect(parseDeviceFacts('ID=endeavouros\nID_LIKE="arch"\n').pkg).toBe("pacman");
});

it("a working machine gets no hints", () => {
  expect(
    ids(linux("pci 0x10de\nnvidia-dev\ncc 12.0\n", { nvidiaSmi: true, backend: "cuda" })),
  ).toEqual([]);
  expect(ids(linux("pci 0x1002\nrender ok\nvulkan-loader\n", { backend: "vulkan" }))).toEqual([]);
  expect(ids(linux(""))).toEqual([]);
  expect(
    ids({ platform: "darwin", backend: "metal", pci: [], render: "none" } as DeviceFacts),
  ).toEqual([]);
});

it("an NVIDIA GPU on the bus without a driver: the open modules, by package manager", () => {
  const [hint] = deviceHints(linux("pci 0x10de\npci 0x8086\n"));
  expect(hint?.id).toBe("nvidia-driver");
  expect(hint?.fix).toContain("sudo apt install nvidia-driver-<version>-open");
  expect(hint?.fix).toContain("open kernel modules");
  const arch = deviceHints({ ...linux("pci 0x10de\n"), pkg: "pacman", distro: "arch" })[0];
  expect(arch?.fix).toContain("sudo pacman -S nvidia-open nvidia-utils");
});

it("CUDA: nvcc too old for the compute capability, or off PATH, names the toolkit and PATH", () => {
  const old = deviceHints(
    linux("pci 0x10de\nnvidia-dev\ncc 12.0\nnvcc path 12.0\n", { nvidiaSmi: true, backend: "cpu" }),
  );
  expect(old.map((h) => h.id)).toEqual(["cuda-toolkit"]);
  expect(old[0]?.missing).toContain("CUDA 12.8 or newer for compute capability 12.0 (nvcc 12.0)");
  expect(old[0]?.fix).toContain("https://developer.nvidia.com/cuda-downloads");
  const offPath = deviceHints(
    linux("pci 0x10de\nnvidia-dev\ncc 12.1\nnvcc offpath 13.0\n", { nvidiaSmi: true }),
  );
  expect(offPath[0]?.fix).toBe("export PATH=/usr/local/cuda/bin:$PATH");
  // A CUDA llama-server is already built: nvcc no longer matters.
  expect(
    ids(linux("pci 0x10de\nnvidia-dev\ncc 12.0\n", { nvidiaSmi: true, backend: "cuda" })),
  ).toEqual([]);
});

it("CUDA: a driver older than the toolkit says update the driver, not rebuild with it", () => {
  const raw = "pci 0x10de\nnvidia-dev\ncc 8.9\nnvcc path 12.8\ndriver-cuda 12.4\n";
  expect(parseDeviceFacts(raw).driverCuda).toBe("12.4");
  const hs = deviceHints(linux(raw, { nvidiaSmi: true, backend: "cpu" }));
  expect(hs.map((h) => h.id)).toEqual(["cuda-driver"]);
  expect(hs[0]?.fix).toContain("update the NVIDIA driver to one supporting CUDA 12.8");
  expect(hs[0]?.fix).toContain("CUDA toolkit 12.4 or older");
  // A driver at or past the toolkit: no hint.
  expect(ids(linux(raw.replace("12.4", "12.8"), { nvidiaSmi: true, backend: "cpu" }))).toEqual([]);
});

it("AMD: no render node, no access to it, no Vulkan loader, no ROCm", () => {
  const fedora = { ...linux("pci 0x1002\n"), pkg: "dnf" as const, distro: "fedora" };
  expect(deviceHints(fedora).map((h) => [h.id, h.fix.split("\n")[0]])).toEqual([
    ["gpu-render", "sudo dnf install linux-firmware mesa-vulkan-drivers   # then reboot"],
    ["vulkan-loader", "sudo dnf install vulkan-loader mesa-vulkan-drivers vulkan-tools"],
    ["rocm", expect.stringContaining("https://rocm.docs.amd.com/projects/install-on-linux/")],
  ]);
  expect(deviceHints(linux("pci 0x1002\nrender denied\nvulkan-loader\nrocm\n"))[0]?.fix).toContain(
    'sudo usermod -aG render,video "$USER"',
  );
});

it("in a container the GPU is passed in, never rebuilt", () => {
  const amd = linux("pci 0x1002\n", { container: "docker", backend: "cpu" });
  expect(deviceHints(amd).map((h) => h.id)).toEqual(["container-gpu"]);
  expect(deviceHints(amd)[0]?.fix).toContain("--device /dev/dri");
  const nv = linux("pci 0x10de\n", { container: "docker" });
  expect(deviceHints(nv)[0]?.fix).toContain("--gpus all");
  // Passed in: nothing to say about the container.
  expect(ids(linux("pci 0x1002\nrender ok\n", { container: "docker", backend: "vulkan" }))).toEqual(
    [],
  );
});

it("a Mac whose llama-server lists no Metal device", () => {
  const [hint] = deviceHints({
    platform: "darwin",
    backend: "cpu",
    pci: [],
    render: "none",
  } as DeviceFacts);
  expect(hint?.id).toBe("metal");
  expect(hint?.fix).toContain("brew reinstall llama.cpp");
});
