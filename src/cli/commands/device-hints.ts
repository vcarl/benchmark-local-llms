/**
 * "Missing X: run Y" hints for `contribute doctor`'s `devices` check: one table,
 * each row a GPU device or driver doctor can tell is missing, with the exact
 * command (by package manager where known) or the doc that installs it.
 */
import type { Compute } from "../../llm/servers/compute.js";

type Vendor = "nvidia" | "amd" | "intel";
type Pkg = "apt" | "dnf" | "pacman";

/** What `DEVICES` prints, parsed; doctor adds the platform, the probe's findings and llama-server's backend. */
export interface DeviceFacts {
  readonly platform: string;
  readonly pkg?: Pkg | undefined;
  /** `/etc/os-release` `ID` */
  readonly distro?: string | undefined;
  /** the probe's `container` */
  readonly container?: string | undefined;
  /** display-class PCI devices' vendors, read from sysfs (what `lspci` shows) */
  readonly pci: ReadonlyArray<Vendor>;
  /** `nvidia-smi` read a GPU (the probe has an NVIDIA entry) */
  readonly nvidiaSmi?: boolean;
  readonly nvidiaDev?: boolean;
  /** `/dev/dri/renderD*`: absent, present but not readable and writable by this user, or usable */
  readonly render: "none" | "denied" | "ok";
  readonly vulkanLoader?: boolean;
  readonly rocm?: boolean;
  /** the backend `llama-server --list-devices` shows; undefined when it did not run */
  readonly backend?: Compute["backend"] | undefined;
  /** `nvidia-smi --query-gpu=compute_cap` of the first GPU, e.g. `12.0` */
  readonly computeCap?: string;
  readonly nvcc?: { readonly version: string; readonly onPath: boolean };
  /** the newest CUDA the NVIDIA driver supports: `nvidia-smi`'s `CUDA Version:` */
  readonly driverCuda?: string;
}

/** One shell pass over everything `parseDeviceFacts` reads (Linux). */
export const DEVICES = [
  `for d in /sys/bus/pci/devices/*; do case "$(cat "$d/class" 2>/dev/null)" in 0x03*) echo "pci $(cat "$d/vendor")";; esac; done`,
  `for f in /dev/nvidia[0-9]*; do [ -e "$f" ] && echo nvidia-dev; break; done`,
  `for r in /dev/dri/renderD*; do [ -e "$r" ] || continue; if [ -r "$r" ] && [ -w "$r" ]; then echo render ok; else echo render denied; fi; done`,
  `{ ldconfig -p || /sbin/ldconfig -p; } 2>/dev/null | grep -q 'libvulkan\\.so\\.1' && echo vulkan-loader`,
  `[ -d /opt/rocm ] && echo rocm`,
  `cat /etc/os-release 2>/dev/null`,
  `nvidia-smi --query-gpu=compute_cap --format=csv,noheader 2>/dev/null | sed 's/^/cc /'`,
  `nvidia-smi 2>/dev/null | sed -n 's/.*CUDA Version: *\\([0-9.]*\\).*/driver-cuda \\1/p'`,
  `v() { "$1" --version 2>/dev/null | sed -n 's/.*release \\([0-9.]*\\).*/\\1/p'; }`,
  `if command -v nvcc >/dev/null; then echo "nvcc path $(v nvcc)"; elif [ -x /usr/local/cuda/bin/nvcc ]; then echo "nvcc offpath $(v /usr/local/cuda/bin/nvcc)"; fi`,
  "true",
].join("\n");

const VENDORS: Record<string, Vendor> = { "0x10de": "nvidia", "0x1002": "amd", "0x8086": "intel" };
const FAMILIES: Record<string, Pkg> = {
  debian: "apt",
  ubuntu: "apt",
  fedora: "dnf",
  rhel: "dnf",
  centos: "dnf",
  arch: "pacman",
};

export const parseDeviceFacts = (raw: string): Omit<DeviceFacts, "platform"> => {
  const lines = raw.split("\n").map((l) => l.trim());
  const values = (prefix: string) =>
    lines.filter((l) => l.startsWith(`${prefix} `)).map((l) => l.slice(prefix.length + 1).trim());
  const osValue = (key: string) =>
    new RegExp(`^${key}="?([^"\\n]*)"?$`, "m").exec(raw)?.[1]?.trim() ?? "";
  const distro = osValue("ID");
  const pkg = [distro, ...osValue("ID_LIKE").split(/\s+/)]
    .map((id) => FAMILIES[id])
    .find((p) => p !== undefined);
  const pci = [
    ...new Set(values("pci").flatMap((id) => (VENDORS[id] === undefined ? [] : [VENDORS[id]]))),
  ];
  const render = values("render");
  const [where, version] = (values("nvcc")[0] ?? "").split(" ");
  const cc = values("cc")[0];
  const driverCuda = values("driver-cuda")[0];
  return {
    ...(pkg === undefined ? {} : { pkg }),
    ...(distro === "" ? {} : { distro }),
    pci,
    nvidiaDev: lines.includes("nvidia-dev"),
    render: render.includes("ok") ? "ok" : render.length > 0 ? "denied" : "none",
    vulkanLoader: lines.includes("vulkan-loader"),
    rocm: lines.includes("rocm"),
    ...(cc === undefined ? {} : { computeCap: cc }),
    ...(driverCuda === undefined ? {} : { driverCuda }),
    ...(where === undefined || where === ""
      ? {}
      : { nvcc: { version: version ?? "", onPath: where === "path" } }),
  };
};

/**
 * The oldest CUDA whose nvcc builds llama.cpp for a compute capability:
 * ggml/src/ggml-cuda/CMakeLists.txt adds `89-real` at CUDA 11.8, `120a-real` at
 * 12.8 and `121a-real` at 12.9
 * (https://github.com/ggml-org/llama.cpp/blob/master/ggml/src/ggml-cuda/CMakeLists.txt).
 */
export const CUDA_FOR_CC: Record<string, string> = {
  "8.9": "11.8",
  "12.0": "12.8",
  "12.1": "12.9",
};

const older = (a: string, b: string) => {
  const [x = 0, y = 0] = a.split(".").map(Number);
  const [p = 0, q = 0] = b.split(".").map(Number);
  return x < p || (x === p && y < q);
};

/** `cmds[pkg]`, else the doc link. */
const byPkg = (f: DeviceFacts, cmds: Partial<Record<Pkg, string>>, doc: string) =>
  (f.pkg === undefined ? undefined : cmds[f.pkg]) ?? doc;

/** The GPU a contributor would run on: NVIDIA over AMD over Intel (an iGPU beside a discrete card is not it). */
const gpuOf = (f: DeviceFacts): Vendor | undefined =>
  (["nvidia", "amd", "intel"] as const).find((v) => f.pci.includes(v));

export interface DeviceHint {
  readonly id: string;
  readonly missing: string;
  readonly fix: string;
}

const CUDA_DOWNLOADS = "https://developer.nvidia.com/cuda-downloads";
const OPEN_MODULES =
  "Blackwell (RTX 50xx, RTX PRO 6000, GB10) runs only on the open kernel modules: https://developer.nvidia.com/blog/nvidia-transitions-fully-towards-open-source-gpu-kernel-modules/";

/** The table: each row returns its hint when its device or driver is missing. */
const HINTS: ReadonlyArray<(f: DeviceFacts) => DeviceHint | undefined> = [
  // Inside a container the host owns the driver: pass the device in, never rebuild.
  (f) => {
    const gpu = gpuOf(f);
    if (f.container === undefined || gpu === undefined) return undefined;
    if (gpu === "nvidia" && f.nvidiaDev !== true)
      return {
        id: "container-gpu",
        missing: `the NVIDIA GPU inside this ${f.container} container`,
        fix: "rerun the container with --gpus all (the host needs the NVIDIA Container Toolkit: https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html); do not rebuild llama.cpp",
      };
    if (gpu !== "nvidia" && f.render === "none")
      return {
        id: "container-gpu",
        missing: `the ${gpu === "amd" ? "AMD" : "Intel"} GPU inside this ${f.container} container (no /dev/dri)`,
        fix: "rerun the container with --device /dev/dri (AGENTS.md § Appliance OS); do not rebuild llama.cpp",
      };
    return undefined;
  },
  (f) =>
    f.container === undefined &&
    gpuOf(f) === "nvidia" &&
    (f.nvidiaSmi !== true || f.nvidiaDev !== true)
      ? {
          id: "nvidia-driver",
          missing:
            "the NVIDIA driver (an NVIDIA GPU is on the PCI bus; nvidia-smi does not read it)",
          fix: `${byPkg(
            f,
            {
              ...(f.distro === "ubuntu"
                ? {
                    apt: "sudo ubuntu-drivers list   # then: sudo apt install nvidia-driver-<version>-open && sudo reboot (https://documentation.ubuntu.com/server/how-to/graphics/install-nvidia-drivers/)",
                  }
                : {}),
              dnf: "RPM Fusion's NVIDIA driver: https://rpmfusion.org/Howto/NVIDIA",
              pacman:
                "sudo pacman -S nvidia-open nvidia-utils && sudo reboot   # https://wiki.archlinux.org/title/NVIDIA",
            },
            "NVIDIA's driver install guide: https://docs.nvidia.com/datacenter/tesla/driver-installation-guide/",
          )}\n${OPEN_MODULES}`,
        }
      : undefined,
  // A build for a newer CUDA than the driver supports fails CUDA init and runs on the
  // CPU; rebuilding with the same toolkit reproduces it.
  (f) =>
    gpuOf(f) === "nvidia" &&
    f.backend !== "cuda" &&
    f.nvcc !== undefined &&
    f.driverCuda !== undefined &&
    older(f.driverCuda, f.nvcc.version)
      ? {
          id: "cuda-driver",
          missing: `an NVIDIA driver for CUDA ${f.nvcc.version} (the driver supports CUDA ${f.driverCuda}, so llama.cpp built with nvcc ${f.nvcc.version} cannot initialise CUDA)`,
          fix: `update the NVIDIA driver to one supporting CUDA ${f.nvcc.version} or newer (each toolkit's minimum driver: https://docs.nvidia.com/deploy/cuda-compatibility/), or rebuild llama.cpp with a CUDA toolkit ${f.driverCuda} or older`,
        }
      : undefined,
  // nvcc matters only while llama.cpp still needs a CUDA build.
  (f) => {
    if (f.container !== undefined || gpuOf(f) !== "nvidia" || f.nvidiaSmi !== true)
      return undefined;
    if (f.backend === "cuda") return undefined;
    const min = f.computeCap === undefined ? undefined : CUDA_FOR_CC[f.computeCap];
    const need =
      min === undefined
        ? "the CUDA toolkit"
        : `CUDA ${min} or newer for compute capability ${f.computeCap}`;
    const install = `install the CUDA toolkit${min === undefined ? "" : ` ${min}+`} from NVIDIA, not the distro package (Ubuntu's nvidia-cuda-toolkit is too old for Blackwell): ${CUDA_DOWNLOADS}; then export PATH=/usr/local/cuda/bin:$PATH`;
    if (f.nvcc === undefined)
      return { id: "cuda-toolkit", missing: `${need} (no nvcc)`, fix: install };
    if (min !== undefined && older(f.nvcc.version, min))
      return { id: "cuda-toolkit", missing: `${need} (nvcc ${f.nvcc.version})`, fix: install };
    if (!f.nvcc.onPath)
      return {
        id: "cuda-path",
        missing: `nvcc on PATH (CUDA ${f.nvcc.version} is in /usr/local/cuda/bin)`,
        fix: "export PATH=/usr/local/cuda/bin:$PATH",
      };
    return undefined;
  },
  (f) => {
    const gpu = gpuOf(f);
    if (f.container !== undefined || (gpu !== "amd" && gpu !== "intel") || f.render === "ok")
      return undefined;
    return f.render === "denied"
      ? {
          id: "gpu-render",
          missing: "access to /dev/dri/renderD* (this user is not in the render and video groups)",
          fix: 'sudo usermod -aG render,video "$USER"   # then log out and back in (https://rocm.docs.amd.com/projects/install-on-linux/en/latest/install/prerequisites.html)',
        }
      : {
          id: "gpu-render",
          missing: `a ${gpu === "amd" ? "amdgpu" : "i915/xe"} render node (/dev/dri/renderD*): the GPU's kernel driver or firmware is not loaded`,
          fix: `${byPkg(
            f,
            {
              apt: "sudo apt install linux-firmware mesa-vulkan-drivers   # then reboot",
              dnf: "sudo dnf install linux-firmware mesa-vulkan-drivers   # then reboot",
              pacman: `sudo pacman -S linux-firmware ${gpu === "amd" ? "vulkan-radeon" : "vulkan-intel"}   # then reboot`,
            },
            "install your distribution's linux-firmware and Mesa Vulkan driver packages, then reboot",
          )}\nthen: sudo usermod -aG render,video "$USER"   # and log in again`,
        };
  },
  (f) => {
    const gpu = gpuOf(f);
    if (f.container !== undefined || (gpu !== "amd" && gpu !== "intel")) return undefined;
    if (f.vulkanLoader === true || f.backend === "vulkan" || f.backend === "rocm") return undefined;
    const driver = gpu === "amd" ? "vulkan-radeon" : "vulkan-intel";
    return {
      id: "vulkan-loader",
      missing: "the Vulkan loader (libvulkan.so.1), which llama.cpp's Vulkan build needs",
      fix: `${byPkg(
        f,
        {
          apt: "sudo apt install libvulkan1 mesa-vulkan-drivers vulkan-tools",
          dnf: "sudo dnf install vulkan-loader mesa-vulkan-drivers vulkan-tools",
          pacman: `sudo pacman -S vulkan-icd-loader ${driver} vulkan-tools`,
        },
        "install your distribution's Vulkan loader, Mesa Vulkan driver and vulkan-tools packages",
      )}\nthen \`vulkaninfo --summary\` lists the GPU`,
    };
  },
  (f) =>
    f.container === undefined &&
    gpuOf(f) === "amd" &&
    f.rocm !== true &&
    f.backend !== "vulkan" &&
    f.backend !== "rocm"
      ? {
          id: "rocm",
          missing: "ROCm, for the ROCm/HIP build only (the Vulkan build needs none)",
          fix: "https://rocm.docs.amd.com/projects/install-on-linux/en/latest/   # or build for Vulkan: AGENTS.md § AMD",
        }
      : undefined,
  (f) =>
    f.platform === "darwin" && f.backend !== undefined && f.backend !== "metal"
      ? {
          id: "metal",
          missing: "a Metal device in llama-server's device list",
          fix: "brew reinstall llama.cpp   # Homebrew's build uses Metal; `system_profiler SPDisplaysDataType` should list a GPU with Metal support",
        }
      : undefined,
];

/** Every hint whose device or driver `f` shows missing, in table order. */
export const deviceHints = (f: DeviceFacts): DeviceHint[] =>
  HINTS.flatMap((row) => {
    const hint = row(f);
    return hint === undefined ? [] : [hint];
  });
