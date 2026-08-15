# MatlGroup — produkční image (AI-PLAN.md §1: output standalone, self-hosted)
#
# Debian slim, ne Alpine: sharp i @node-rs/argon2 jsou nativní moduly a pro
# glibc mají spolehlivější předkompilované binárky než pro musl. Rozdíl ve
# velikosti image je proti půlhodině hledání, proč se sharp nenačte, levný.
#
# Migrace se NEPOUŠTÍ odsud — standalone build neobsahuje drizzle-kit.
# Pouštějí se z hostu proti vystavenému portu: `npm run db:migrate`.

# ---- 1. závislosti ----
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# `npm ci` respektuje lockfile; --ignore-scripts ne, sharp se musí postavit.
RUN npm ci

# ---- 2. build ----
FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build nesmí sahat na databázi. Kdyby některá stránka chtěla generovat
# staticky s dotazem do DB, spadne to tady — a je to správně, protože
# na produkci by se to projevilo jako prázdná stránka.
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---- 3. běh ----
FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=5500
ENV HOSTNAME=0.0.0.0

# Neběžet jako root. `node` uživatel je v image už založený.
RUN mkdir -p /app/public/uploads && chown -R node:node /app

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 5500

CMD ["node", "server.js"]
