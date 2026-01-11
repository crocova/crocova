# Crocova - Monorepo Application

A modern monorepo application built with Next.js and NestJS, using Bun and Turborepo for efficient development and deployment.

## Project Structure

```
crocova/
├── apps/
│   ├── web/                # Next.js frontend application (port 3003)
│   │   └── Dockerfile      # Frontend Docker configuration
│   └── api/                # NestJS backend API (port 4000)
│       └── Dockerfile      # Backend Docker configuration
├── packages/               # Shared packages
│   ├── ui/                # (future) Shared UI components
│   └── config/            # (future) Shared configuration
├── docker-compose.dev.yml  # Development environment setup
├── pnpm-workspace.yaml    # Workspace configuration
└── turbo.json             # Turborepo configuration
```

## Getting Started

### Prerequisites

- Node.js 20+
- Bun 1.3+
- Docker (optional, for containerized development)

### Installation

```bash
# Install Bun if not already installed
curl -fsSL https://bun.sh/install | bash

# Install dependencies
bun install

# Generate Prisma client for the web app
bun run --filter @crocova/api db:generate
```

### Development

```bash
# Run all apps in development mode
bun run dev

# Run only the frontend (Next.js) on port 3003
bun run --filter @crocova/web dev

# Run only the backend (NestJS) on port 4000
bun run --filter @crocova/api dev
```

**Access points:**

- Frontend: [http://localhost:3003](http://localhost:3003)
- API Documentation: [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

## Building

```bash
# Build all apps
bun run build

# Build only the frontend
bunx turbo build --filter=@crocova/web

# Build only the backend
bunx turbo build --filter=@crocova/api
```

## Database Commands

All database commands are scoped to the API app:

```bash
# Generate Prisma client
bun run db:generate

# Push database schema
bun run db:push

# Run migrations
bun run db:migrate

# Open Prisma Studio
bun run db:studio

# Start local PostgreSQL with Docker
docker-compose up -d postgres
```

## Docker

### Building Images

```bash
# Build frontend Docker image
docker build -f apps/web/Dockerfile -t crocova-frontend .

# Build backend Docker image
docker build -f apps/api/Dockerfile -t crocova-backend .
```

### Running Containers

```bash
# Run the frontend container
docker run -p 3003:3003 --env-file apps/web/.env crocova-frontend

# Run the backend container
docker run -p 4000:4000 crocova-backend

# Run all services with docker-compose (includes PostgreSQL)
docker-compose -f docker-compose.dev.yml up
```

## Deployment

### Automated Deployment via Semantic Release

This monorepo uses semantic-release to automatically deploy applications based on your commit messages. Each app can be deployed independently or together.

#### How Deployment Works

1. **Commit** with proper scope → 2. **Push to main** → 3. **Semantic release** creates version → 4. **Auto-deploy** to production

### Deploying Specific Applications

#### Deploy Only the Web App

Use the `(web)` scope in your commits:

```bash
# Features (minor version bump → deploy)
git commit -m "feat(web): add user dashboard"

# Fixes (patch version bump → deploy)
git commit -m "fix(web): correct navigation issue"

# Breaking changes (major version bump → deploy)
git commit -m "feat(web)!: redesign authentication"
```

**Result**: Only the web app will be released and deployed.

#### Deploy Only the API App

Use the `(api)` scope in your commits:

```bash
# Features (minor version bump → deploy)
git commit -m "feat(api): add user endpoint"

# Fixes (patch version bump → deploy)
git commit -m "fix(api): fix database query"

# Breaking changes (major version bump → deploy)
git commit -m "feat(api)!: change auth method"
```

**Result**: Only the API app will be released and deployed.

#### Deploy Both Apps Together

**Option 1: Multiple commits with different scopes**

```bash
git commit -m "feat(web): update UI"
git commit -m "feat(api): update endpoints"
git push origin main
```

**Option 2: No scope (affects entire monorepo)**

```bash
git commit -m "feat: add complete feature"
git push origin main
```

### Manual Deployment

```bash
# Deploy specific app manually
bun run release:web        # Deploy web only
bun run release:api        # Deploy API only
bun run release:all        # Deploy both

# Preview what will be deployed (dry run)
cd apps/web && bunx semantic-release --dry-run
cd apps/api && bunx semantic-release --dry-run
```

### Skipping Deployment

These commits will NOT trigger deployment:

```bash
# Documentation, chores, tests, etc.
git commit -m "docs: update README"
git commit -m "chore: update dependencies"
git commit -m "test: add unit tests"
git commit -m "style: format code"
git commit -m "refactor: clean up code"

# Explicitly skip CI/CD
git commit -m "fix: update config [skip ci]"
```

### Deployment Workflow

| Step                  | Web App                  | API App                  |
| --------------------- | ------------------------ | ------------------------ |
| 1. Push to main       | ✓                        | ✓                        |
| 2. Semantic Release   | Creates `web-vX.Y.Z` tag | Creates `api-vX.Y.Z` tag |
| 3. Build Docker Image | `deploy-frontend.yml`    | `deploy-backend.yml`     |
| 4. Push to AWS ECR    | `crocova/frontend`       | `crocova/backend`        |
| 5. Deploy to EC2      | Frontend instance        | Backend instance         |

### Quick Reference

| Action           | Command                          | Result                |
| ---------------- | -------------------------------- | --------------------- |
| Deploy web only  | `git commit -m "feat(web): ..."` | Web app deployed      |
| Deploy API only  | `git commit -m "feat(api): ..."` | API app deployed      |
| Deploy both      | `git commit -m "feat: ..."`      | Both deployed         |
| Skip deployment  | `git commit -m "chore: ..."`     | No deployment         |
| Force deploy web | `bun run release:web`            | Manual web deploy     |
| Force deploy API | `bun run release:api`            | Manual API deploy     |
| Preview release  | `bun run release:dry-run`        | See what would deploy |

## Technology Stack

### Frontend (`apps/web`)

- **Framework**: Next.js 16
- **UI**: React 19, Tailwind CSS
- **Database**: Prisma ORM with PostgreSQL
- **Auth**: NextAuth.js with Google OAuth
- **Email**: Resend API
- **Animations**: Framer Motion

### Backend (`apps/api`)

- **Framework**: NestJS 11
- **API Docs**: Swagger/OpenAPI
- **Auth**: Passport.js with JWT
- **Validation**: class-validator

### Build Tools

- **Monorepo**: Bun workspaces
- **Task Runner**: Turborepo (parallel execution & caching)
- **Package Manager**: Bun 1.3+
- **Node Version**: 20+

## Environment Variables

Each app maintains its own environment configuration:

### Frontend (`apps/web/.env`)

```env
DATABASE_URL=
NEXTAUTH_URL=
NEXTAUTH_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RESEND_API_KEY=
EMAIL_FROM=
NEXT_PUBLIC_APP_URL=
ADMIN_WHITELIST=
```

### Backend (`apps/api/.env`)

```env
NODE_ENV=
PORT=4000
DATABASE_URL=
JWT_SECRET=
FRONTEND_URL=
```

## Common Commands

```bash
# Development
bun run dev                        # Run all apps
bun run --filter @crocova/web dev  # Run frontend only
bun run --filter @crocova/api dev  # Run backend only

# Building
bun run build                      # Build all apps
bunx turbo build                   # Build with Turborepo

# Testing
bun run lint                       # Lint all apps
bun run format                     # Format code
bun run format:check               # Check formatting

# Database
bun run db:generate                # Generate Prisma client
bun run db:push                    # Push schema changes
bun run db:migrate                 # Run migrations
bun run db:studio                  # Open Prisma Studio
```

## Key Features

- **Monorepo Architecture**: Efficient code sharing and dependency management
- **Independent Versioning**: Each app has its own semantic version and release cycle
- **Parallel Execution**: Turborepo runs tasks in parallel when possible
- **Intelligent Caching**: Only rebuilds what has changed
- **Type Safety**: Full TypeScript support across frontend and backend
- **API Documentation**: Auto-generated Swagger docs for the NestJS API
- **Production Ready**: Optimized Docker images with multi-stage builds
- **CI/CD**: Automated deployment pipeline with GitHub Actions
- **Automated Releases**: Semantic-release for each app with conventional commits

## Release Management

This monorepo uses **independent versioning** for each app with automated semantic releases.

### Release Strategy

Each app maintains its own:

- Version number in `package.json`
- Git tags (e.g., `web-v1.0.0`, `api-v1.0.0`)
- CHANGELOG.md
- GitHub releases

### Automatic Releases

Releases are triggered automatically when changes are pushed to the `main` branch:

| App | Workflow                            | Triggers on                  | Tag Format   |
| --- | ----------------------------------- | ---------------------------- | ------------ |
| Web | `.github/workflows/release-web.yml` | `apps/web/**`, `packages/**` | `web-vX.Y.Z` |
| API | `.github/workflows/release-api.yml` | `apps/api/**`, `packages/**` | `api-vX.Y.Z` |

### Commit Convention

Use [Conventional Commits](https://www.conventionalcommits.org/) to control version bumps:

```bash
# Web app changes
feat(web): add new dashboard feature    # Minor version bump
fix(web): correct styling issue         # Patch version bump

# API app changes
feat(api): add new endpoint             # Minor version bump
fix(api): correct database query        # Patch version bump

# Breaking changes (major version bump)
feat(web)!: redesign authentication flow
```

#### Version Bump Rules

| Commit Type | Release | Version Bump  |
| ----------- | ------- | ------------- |
| `feat`      | Yes     | Minor (0.X.0) |
| `fix`       | Yes     | Patch (0.0.X) |
| `perf`      | Yes     | Patch         |
| `revert`    | Yes     | Patch         |
| `docs`      | No      | -             |
| `style`     | No      | -             |
| `refactor`  | No      | -             |
| `test`      | No      | -             |
| `chore`     | No      | -             |

### Manual Releases

```bash
# Release specific app
bun run release:web        # Release web app
bun run release:api        # Release API app
bun run release:all        # Release all apps

# Dry run (preview release)
cd apps/web && bunx semantic-release --dry-run
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [NestJS Documentation](https://nestjs.com)
- [Turborepo Documentation](https://turbo.build/repo)
- [Bun Documentation](https://bun.sh/docs)

## Monorepo Management

### Workspace Structure

This monorepo uses **Bun workspaces** with **Turborepo** for efficient task orchestration:

```yaml
# pnpm-workspace.yaml (also used by Bun)
packages:
  - "apps/*" # Application packages
  - "packages/*" # Shared libraries
```

### Shared Configuration

All apps share common configuration at the root level:

- **ESLint** (`.eslintrc.js`) - Linting rules for TypeScript/JavaScript
- **Prettier** (`.prettierrc`) - Code formatting
- **Commitlint** (`commitlint.config.js`) - Commit message standards
- **TypeScript** - Shared tsconfig base configurations

### Running Commands

```bash
# Run command in specific app
bun run --filter @crocova/web dev      # Run dev in web app
bun run --filter @crocova/api build    # Build API app

# Turborepo commands (with caching)
bunx turbo build                       # Build with cache
bunx turbo dev --parallel              # Run dev in all apps
bunx turbo lint                        # Lint all apps
```

### Adding Dependencies

```bash
# Add to specific app
bun add express --filter @crocova/api
bun add next --filter @crocova/web

# Add to root (dev dependencies for tooling)
bun add -D eslint

# Add to all apps
bun add lodash --filter '*'
```

### Creating Shared Packages

Future shared packages can be added to `packages/` directory:

```
packages/
├── ui/          # Shared UI components
├── config/      # Shared configurations
├── utils/       # Shared utilities
└── types/       # Shared TypeScript types
```

## Contributing

### Development Workflow

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-org/crocova.git
   cd crocova
   ```

2. **Install dependencies**

   ```bash
   bun install
   ```

3. **Start development**

   ```bash
   bun run dev                           # Start all apps
   bun run --filter @crocova/web dev     # Start only web
   bun run --filter @crocova/api dev     # Start only API
   ```

4. **Make changes** following conventional commits:

   ```bash
   git add .
   git commit -m "feat(web): add new feature"
   git push
   ```

5. **Automatic release** will be triggered on merge to main

### Code Quality

Before pushing changes:

```bash
bun run lint           # Check linting
bun run format         # Format code
bun run build          # Ensure build passes
bun run test           # Run tests (when available)
```

### Best Practices

- Use conventional commits for automatic versioning
- Add scope to commits when changes are app-specific
- Keep shared code in `packages/` directory
- Update tests when modifying functionality
- Document breaking changes in commit messages

---

Built with Bun
