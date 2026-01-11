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

# Install dependencies
RUN bun install --frozen-lockfile

# Copy source code
COPY . .

# Generate Prisma Client
RUN cd apps/api && bunx prisma generate

# Build the API application
RUN bunx turbo build --filter=@crocova/api

# Stage 2: Runner (Production)
FROM node:22-alpine3.20 AS runner
RUN apk update && apk upgrade --no-cache
WORKDIR /app

ENV NODE_ENV=production

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs

# Copy built application from builder
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/packages/logger/dist ./packages/logger/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/apps/api/package.json ./apps/api/
COPY --from=builder /app/packages/logger/package.json ./packages/logger/
COPY --from=builder /app/packages/types/package.json ./packages/types/
COPY --from=builder /app/package.json ./

# Copy node_modules for production runtime
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /app/packages/logger/node_modules ./packages/logger/node_modules

# Set correct permissions
RUN chown -R nestjs:nodejs /app

USER nestjs

EXPOSE 4000

ENV PORT=4000
ENV HOSTNAME="0.0.0.0"

# Start the API server
CMD ["node", "apps/api/dist/main"]
