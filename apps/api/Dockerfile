# Stage 1: Builder
FROM node:22-alpine3.20 AS builder
RUN apk update && apk upgrade --no-cache

# Install pnpm
RUN corepack enable && corepack prepare pnpm@9.14.1 --activate

WORKDIR /app

# Copy monorepo configuration files
COPY package.json pnpm-workspace.yaml turbo.json pnpm-lock.yaml ./

# Copy package.json files for the API workspace and its dependencies
COPY apps/api/package.json ./apps/api/
COPY packages/types/package.json ./packages/types/
COPY packages/logger/package.json ./packages/logger/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Generate Prisma Client
RUN cd apps/api && pnpm prisma generate

# Build the API application
RUN pnpm turbo build --filter=@crocova/api

# Stage 2: Runner (Production)
FROM node:22-alpine3.20 AS runner
RUN apk update && apk upgrade --no-cache
WORKDIR /app

ENV NODE_ENV=production

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs

# Install pnpm for production
RUN corepack enable && corepack prepare pnpm@9.14.1 --activate

# Copy package files
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY --from=builder /app/apps/api/package.json ./apps/api/
COPY --from=builder /app/packages/types/package.json ./packages/types/
COPY --from=builder /app/packages/logger/package.json ./packages/logger/

# Copy Prisma schema
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma

# Install production dependencies only
RUN pnpm install --prod --frozen-lockfile --filter @crocova/api

# Copy built application from builder
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/packages/logger/dist ./packages/logger/dist

# Generate Prisma client (using npx with specific version)
RUN cd apps/api && npx prisma@5.19.1 generate

# Set correct permissions
RUN chown -R nestjs:nodejs /app

USER nestjs

EXPOSE 4000

ENV PORT=4000
ENV HOSTNAME="0.0.0.0"

# Start the API server
CMD ["node", "apps/api/dist/main"]