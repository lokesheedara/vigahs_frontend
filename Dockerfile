# syntax=docker/dockerfile:1

# ---- Base -------------------------------------------------------------------
# Pinned to the Node.js version used for development (see `node -v`).
FROM node:24-alpine AS base
WORKDIR /app

# ---- Dependencies -----------------------------------------------------------
# Install deps in a dedicated layer so they are only reinstalled when the
# lockfile changes.
FROM base AS deps
COPY package.json package-lock.json* ./
# `npm install` (not `npm ci`) so npm can resolve the platform-specific
# wasm32-wasi fallback bindings this Alpine/musl image needs — their
# transitive @emnapi/* deps are not captured in a lockfile generated on a
# glibc host, which makes `npm ci` fail with "missing from lock file".
RUN npm install --no-audit --no-fund

# ---- Builder ----------------------------------------------------------------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* vars are read from .env and inlined into the client bundle
# during `next build`, so the .env file must be present at build time.
RUN npm run build

# ---- Runner -----------------------------------------------------------------
# Minimal production image containing only the standalone server output.
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Run as an unprivileged user.
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# The standalone build ships its own minimal node_modules and server.js.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# Backend the /api/v1 proxy forwards to (the compose service); override per host.
ENV API_INTERNAL_URL=http://api:8000

CMD ["node", "server.js"]
