# Stage 1: Builder
FROM oven/bun:1.3-alpine AS builder
RUN apk update && apk upgrade --no-cache

WORKDIR /app

# Copy monorepo configuration files
COPY package.json pnpm-workspace.yaml turbo.json bun.lock ./

# Copy package.json files for the API workspace and its dependencies
COPY apps/api/package.json ./apps/api/
COPY packages/types/package.json ./packages/types/
COPY packages/logger/package.json ./packages/logger/
COPY packages/eslint-plugin-crocova/package.json ./packages/eslint-plugin-crocova/

# Install dependencies
RUN bun install --frozen-lockfile

# Copy source code
COPY . .

# Generate Prisma Client
RUN cd apps/api && bunx prisma generate

# Build the API application
RUN bunx turbo build --filter=@crocova/api

# Stage 2: Runner (Production)
FROM oven/bun:1.3-alpine AS runner
RUN apk update && apk upgrade --no-cache
WORKDIR /app

ENV NODE_ENV=production

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs

# Copy package files for production install
COPY --from=builder /app/package.json ./
COPY --from=builder /app/bun.lock ./
COPY --from=builder /app/pnpm-workspace.yaml ./
COPY --from=builder /app/apps/api/package.json ./apps/api/
COPY --from=builder /app/packages/logger/package.json ./packages/logger/
COPY --from=builder /app/packages/types/package.json ./packages/types/

# Copy Prisma schema for client generation
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma

# Install production dependencies only
RUN bun install --frozen-lockfile --production

# Generate Prisma client for production
RUN cd apps/api && bunx prisma generate

# Copy built application from builder
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/packages/logger/dist ./packages/logger/dist

# Set correct permissions
RUN chown -R nestjs:nodejs /app

USER nestjs

EXPOSE 4000

ENV PORT=4000
ENV HOSTNAME="0.0.0.0"

# Start the API server using Bun runtime
CMD ["bun", "run", "apps/api/dist/main.js"]
