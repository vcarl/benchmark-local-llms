Linux hardware-probe fixtures for hardware.test.ts. Each file is one of:

captured: Docker Desktop VM (arm64), not real target hardware
  lscpu-docker-arm64.txt     lscpu
  cpuinfo-docker-arm64.txt   /proc/cpuinfo (arm64 kernels print no "model name")
  os-release-docker.txt      /etc/os-release (ubuntu:24.04)
  midr-docker-arm64.txt      cat /sys/devices/system/cpu/cpu[0-9]*/regs/identification/midr_el1
                             (the VM's virtual CPU: Apple implementer 0x61, part 0x000)

captured: Docker Desktop VM (amd64 emulated), not real target hardware
  lscpu-docker-amd64.txt     lscpu (emulation reports the host's aarch64 view)
  cpuinfo-docker-amd64.txt   /proc/cpuinfo

synthesized from public GB10 / Strix Halo specs and each tool's output format (not captured)
  lscpu-gb10.txt             NVIDIA DGX Spark: Cortex-X925 x10 + Cortex-A725 x10, Vendor ID ARM
  midr-gb10.txt              midr_el1 per CPU: 10 x 0x410fd871 (Cortex-A725), 10 x 0x410fd851 (Cortex-X925)
  cpuinfo-gb10.txt           /proc/cpuinfo carrying the same CPU implementer / CPU part ids
  nvidia-smi-gb10.txt        nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits
                             on unified memory: "[N/A]"
  lscpu-strix-halo.txt       AMD Ryzen AI Max+ 395 (16 cores, 32 threads)
  amd-smi-strix-halo.json    amd-smi static --asic --json (market_name under asic)
  rocm-smi-strix-halo.txt    rocm-smi --showproductname (Card Series lines)

The Strix Halo /sys/class/drm card values (vendor 0x1002, device 0x1586,
mem_info_vram_total, mem_info_gtt_total) are synthesized inline in the test.
