# Linux contributor image: Node, llama-server (CPU, or Vulkan with
# --build-arg GGML_VULKAN=ON), the `hf` CLI, and this repo's Linux node_modules
# at /opt/bench/node_modules. The repo itself is not baked in.
#
# Build (run from the repo root; the named context supplies package*.json):
#   docker build -f docker/contributor.Dockerfile --build-context repo=. \
#     -t bench-contributor:local docker
# Vulkan (an AMD or Intel GPU passed in with --device /dev/dri; AGENTS.md
# § Appliance OS); untested on real GPU hardware:
#   docker build -f docker/contributor.Dockerfile --build-context repo=. \
#     --build-arg GGML_VULKAN=ON -t bench-contributor:vulkan docker
#
# Use: mount a checkout and symlink the Linux dependencies into it (the host's
# macOS node_modules, esbuild and biome included, do not run on Linux):
#   docker run --rm -v "$PWD:/work" -w /work bench-contributor:local \
#     sh -c 'ln -s /opt/bench/node_modules node_modules && ./bench --help'

ARG LLAMA_CPP_TAG=b13190
ARG NODE_VERSION=26.8.1
ARG GGML_VULKAN=OFF

FROM ubuntu:24.04 AS llama
ARG LLAMA_CPP_TAG
ARG GGML_VULKAN
# Vulkan build packages: llama.cpp docs/build.md (Vulkan, Debian/Ubuntu).
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates git build-essential cmake \
      $([ "$GGML_VULKAN" = ON ] && echo libvulkan-dev glslc spirv-headers) \
    && rm -rf /var/lib/apt/lists/*
# GGML_NATIVE=OFF: portable binary, not tuned to the build machine's CPU.
# LLAMA_BUILD_NUMBER: a shallow clone has no commit count, so state the tag's
# number (bNNNN) for `llama-server --version`.
RUN git clone --depth 1 --branch "$LLAMA_CPP_TAG" https://github.com/ggml-org/llama.cpp /src \
    && cmake -S /src -B /src/build -DGGML_NATIVE=OFF -DGGML_VULKAN="$GGML_VULKAN" -DLLAMA_CURL=OFF \
         -DLLAMA_BUILD_NUMBER="${LLAMA_CPP_TAG#b}" \
         -DLLAMA_BUILD_TESTS=OFF -DLLAMA_BUILD_EXAMPLES=OFF -DCMAKE_BUILD_TYPE=Release \
    && cmake --build /src/build --target llama-server -j"$(nproc)" \
    && mkdir -p /out/lib \
    && cp /src/build/bin/llama-server /out/ \
    && cp /src/build/bin/*.so* /out/lib/

FROM ubuntu:24.04 AS deps
ARG NODE_VERSION
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl xz-utils build-essential python3 \
    && rm -rf /var/lib/apt/lists/*
RUN case "$(dpkg --print-architecture)" in arm64) a=arm64;; amd64) a=x64;; esac \
    && curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-$a.tar.xz" \
       | tar -xJ -C /usr/local --strip-components=1
WORKDIR /opt/bench
COPY --from=repo package.json package-lock.json ./
# HUSKY=0: the `prepare` hook installs git hooks; there is no checkout here.
RUN HUSKY=0 npm ci

FROM ubuntu:24.04
ARG GGML_VULKAN
# Vulkan runtime: the loader and Mesa's drivers (RADV for AMD, ANV for Intel).
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl git xz-utils libgomp1 libatomic1 pipx \
      $([ "$GGML_VULKAN" = ON ] && echo libvulkan1 mesa-vulkan-drivers) \
    && rm -rf /var/lib/apt/lists/* \
    && PIPX_HOME=/opt/pipx PIPX_BIN_DIR=/usr/local/bin pipx install huggingface_hub
COPY --from=deps /usr/local/bin/node /usr/local/bin/node
COPY --from=deps /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm
COPY --from=deps /opt/bench/node_modules /opt/bench/node_modules
COPY --from=llama /out/llama-server /usr/local/bin/llama-server
COPY --from=llama /out/lib/ /usr/local/lib/
RUN ldconfig
