# ==============================================================================
# Stage 1: build
# ==============================================================================
FROM node:22-bookworm-slim AS builder

ENV YARN_HTTP_TIMEOUT=10000000
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
ENV PRISMA_HIDE_UPDATE_MESSAGE=1
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
WORKDIR /data

# Prisma picks its engine by the installed OpenSSL version
RUN apt-get update && \
    apt-get install -yqq --no-install-recommends ca-certificates openssl && \
    rm -rf /var/lib/apt/lists/*

RUN corepack enable

# Copy only the manifests first, for better layer caching
COPY package.json yarn.lock .yarnrc.yml ./
COPY apps/web/package.json ./apps/web/
COPY packages/filesystem/package.json ./packages/filesystem/
COPY packages/lib/package.json ./packages/lib/
COPY packages/prisma/package.json ./packages/prisma/
COPY packages/router/package.json ./packages/router/
COPY packages/types/package.json ./packages/types/

RUN --mount=type=cache,sharing=locked,target=/root/.yarn/berry/cache \
    yarn workspaces focus linkwarden @linkwarden/web

COPY . .
RUN yarn prisma:generate && \
    yarn web:build

# Drop the dev dependencies before copying to the final stage
RUN yarn workspaces focus --production linkwarden @linkwarden/web && \
    rm -rf apps/web/.next/cache

# ==============================================================================
# Stage 2: runtime
# ==============================================================================
FROM node:22-bookworm-slim
ENV NODE_ENV=production
ENV PRISMA_HIDE_UPDATE_MESSAGE=1
# There is no archiving worker in this fork, so links must not wait for one
ENV DISABLE_PRESERVATION=true
WORKDIR /data

RUN apt-get update && \
    apt-get install -yqq --no-install-recommends curl ca-certificates openssl && \
    rm -rf /var/lib/apt/lists/*

COPY --from=builder /data/node_modules ./node_modules
COPY --from=builder /data/package.json ./
COPY --from=builder /data/apps/web ./apps/web
COPY --from=builder /data/packages ./packages

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD ["curl", "--silent", "--fail", "http://127.0.0.1:3000/"]

EXPOSE 3000

CMD ["sh", "-c", "export PATH=/data/node_modules/.bin:$PATH && prisma migrate deploy --schema=/data/packages/prisma/schema.prisma && cd /data/apps/web && exec next start"]
