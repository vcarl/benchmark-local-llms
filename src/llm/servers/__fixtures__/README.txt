llama-server boot logs for compute.test.ts. Each file is one of:

captured: Apple M5 Max (macOS, Homebrew llama.cpp build 12774)
  llamacpp-boot-metal.log

captured: Docker Desktop VM (arm64), not real target hardware; llama.cpp b13190 CPU-only build
  llamacpp-boot-cpu-docker.log                      at -lv 4 (the harness's fixed verbosity)
  llamacpp-boot-cpu-docker-default-verbosity.log    at the default verbosity: names no device

synthesized from llama.cpp's log formats (ggml_cuda_init, ggml_vulkan, load_backend,
common_params_print_info device_info), not captured on the target hardware
  llamacpp-boot-cuda-gb10.log            static CUDA build on a DGX Spark (GB10)
  llamacpp-boot-rocm-strix-halo.log      dynamic-backend ROCm (HIP) build; HIP devices are named ROCm<i>
  llamacpp-boot-vulkan-strix-halo.log    static Vulkan build on a Radeon 8060S
