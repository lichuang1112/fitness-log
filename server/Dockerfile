# Production image for the Fitness Log API.
#
# Built from server/. Targets: CloudBase 云托管 (docs/deploy-cloudbase.md) and any Docker host
# (docker compose / Lighthouse, docs/deploy-tencent.md).
#
# Optional build args (defaults are China-friendly; override if you build outside China):
#   NPM_REGISTRY=https://registry.npmmirror.com
#   APT_MIRROR=mirrors.aliyun.com
#   BUILD_FROM_SOURCE=false   (true = compile better-sqlite3 instead of downloading a prebuilt binary)

ARG NODE_VERSION=20

# ---------- build stage ----------
FROM node:${NODE_VERSION}-bookworm-slim AS build

ARG APT_MIRROR=mirrors.aliyun.com
ARG NPM_REGISTRY=https://registry.npmmirror.com
ARG BUILD_FROM_SOURCE=false

WORKDIR /app

# apt over http does not need CA certificates; install ca-certificates for later layers.
RUN sed -i "s|deb.debian.org|${APT_MIRROR}|g" /etc/apt/sources.list.d/debian.sources \
    && apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

ENV npm_config_registry=${NPM_REGISTRY} \
    npm_config_build_from_source=${BUILD_FROM_SOURCE}

COPY package*.json ./
RUN npm ci --no-audit --no-fund

COPY tsconfig*.json ./
COPY src ./src
COPY scripts ./scripts

RUN npm run build && npm prune --omit=dev

# ---------- runtime stage ----------
FROM node:${NODE_VERSION}-bookworm-slim AS runtime

ENV NODE_ENV=production \
    PORT=4000 \
    DATABASE_FILE=/data/fitness.db

WORKDIR /app

RUN useradd --system --create-home --uid 10001 appuser \
    && mkdir -p /data \
    && chown -R appuser:appuser /data

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./package.json

RUN chown -R appuser:appuser /app

USER appuser
EXPOSE 4000
VOLUME ["/data"]

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4000/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/server.js"]
