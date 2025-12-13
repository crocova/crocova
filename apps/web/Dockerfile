# Stage 1: Builder
FROM node:22-alpine3.20 AS builder
RUN apk update && apk upgrade --no-cache

# Install pnpm
RUN corepack enable && corepack prepare pnpm@9.14.1 --activate

WORKDIR /app

# Accept build arguments for Next.js public environment variables
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_GIT_COMMIT=unknown
ARG NEXT_PUBLIC_APP_VERSION=0.0.0
ARG NEXT_PUBLIC_BUILD_TIME
ARG NEXT_PUBLIC_RECAPTCHA_SITE_KEY

# Copy monorepo configuration files
COPY package.json pnpm-workspace.yaml turbo.json pnpm-lock.yaml ./

# Copy package.json files for all workspaces
COPY apps/web/package.json ./apps/web/
COPY apps/api/package.json ./apps/api/
COPY packages/types/package.json ./packages/types/
COPY packages/logger/package.json ./packages/logger/
COPY packages/eslint-plugin-crocova/package.json ./packages/eslint-plugin-crocova/

# Copy Prisma schema (needed for @prisma/client generation during install)
COPY apps/api/prisma ./apps/api/prisma/

# Install ALL dependencies (including devDependencies for build tools like turbo)
RUN pnpm install --frozen-lockfile

# Generate Prisma client (run from API workspace where prisma is installed)
RUN cd apps/api && pnpm exec prisma generate

# Copy source code
COPY . .

# Set environment variables for the build (after dependencies are installed)
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_GIT_COMMIT=$NEXT_PUBLIC_GIT_COMMIT
ENV NEXT_PUBLIC_APP_VERSION=$NEXT_PUBLIC_APP_VERSION
ENV NEXT_PUBLIC_BUILD_TIME=$NEXT_PUBLIC_BUILD_TIME
ENV NEXT_PUBLIC_RECAPTCHA_SITE_KEY=$NEXT_PUBLIC_RECAPTCHA_SITE_KEY
ENV NODE_ENV=production

# Build the application with environment variables
RUN pnpm turbo build --filter=@crocova/web

# Stage 2: Runner (Production)
FROM node:22-alpine3.20 AS runner
RUN apk update && apk upgrade --no-cache
WORKDIR /app

ENV NODE_ENV=production

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy built application from builder
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/public ./apps/web/public

# Set correct permissions
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3003

ENV PORT=3003
ENV HOSTNAME="0.0.0.0"

CMD ["node", "apps/web/server.js"]