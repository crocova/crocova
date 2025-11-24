# Crocova - Monorepo Application

A modern monorepo application built with Next.js and NestJS, using pnpm workspaces and Turborepo for efficient development and deployment.

## 🏗️ Project Structure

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
├── pnpm-workspace.yaml    # pnpm workspace configuration
└── turbo.json             # Turborepo configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9.14.1+
- Docker (optional, for containerized development)

### Installation

```bash
# Install pnpm if not already installed
npm install -g pnpm@9.14.1

# Install dependencies
pnpm install

# Generate Prisma client for the web app
pnpm --filter @crocova/web db:generate
```

### Development

```bash
# Run all apps in development mode
pnpm dev

# Run only the frontend (Next.js) on port 3003
pnpm --filter @crocova/web dev

# Run only the backend (NestJS) on port 4000
pnpm --filter @crocova/api dev
```

**Access points:**

- Frontend: [http://localhost:3003](http://localhost:3003)
- API Documentation: [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

## 📦 Building

```bash
# Build all apps
pnpm build

# Build only the frontend
pnpm turbo build --filter=@crocova/web

# Build only the backend
pnpm turbo build --filter=@crocova/api
```

## 🗄️ Database Commands

All database commands are scoped to the web app:

```bash
# Generate Prisma client
pnpm --filter @crocova/web db:generate

# Push database schema
pnpm --filter @crocova/web db:push

# Run migrations
pnpm --filter @crocova/web db:migrate

# Open Prisma Studio
pnpm --filter @crocova/web db:studio

# Start local PostgreSQL with Docker
docker-compose up -d postgres
```

## 🐳 Docker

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

## 🚢 Deployment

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
pnpm release:web        # Deploy web only
pnpm release:api        # Deploy API only
pnpm release:all        # Deploy both

# Preview what will be deployed (dry run)
cd apps/web && npx semantic-release --dry-run
cd apps/api && npx semantic-release --dry-run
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
| Force deploy web | `pnpm release:web`               | Manual web deploy     |
| Force deploy API | `pnpm release:api`               | Manual API deploy     |
| Preview release  | `pnpm release:dry-run`           | See what would deploy |

## 🛠️ Technology Stack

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

- **Monorepo**: pnpm workspaces
- **Task Runner**: Turborepo (parallel execution & caching)
- **Package Manager**: pnpm 9.14.1+
- **Node Version**: 20+

## 🔧 Environment Variables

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

## 📝 Common Commands

```bash
# Development
pnpm dev                        # Run all apps
pnpm --filter @crocova/web dev    # Run frontend only
pnpm --filter @crocova/api dev    # Run backend only

# Building
pnpm build                      # Build all apps
pnpm turbo build               # Build with Turborepo

# Testing
pnpm lint                       # Lint all apps
pnpm format                     # Format code
pnpm format:check              # Check formatting

# Database
pnpm db:generate               # Generate Prisma client
pnpm db:push                   # Push schema changes
pnpm db:migrate                # Run migrations
pnpm db:studio                 # Open Prisma Studio
```

## 🎯 Key Features

- **Monorepo Architecture**: Efficient code sharing and dependency management
- **Independent Versioning**: Each app has its own semantic version and release cycle
- **Parallel Execution**: Turborepo runs tasks in parallel when possible
- **Intelligent Caching**: Only rebuilds what has changed
- **Type Safety**: Full TypeScript support across frontend and backend
- **API Documentation**: Auto-generated Swagger docs for the NestJS API
- **Production Ready**: Optimized Docker images with multi-stage builds
- **CI/CD**: Automated deployment pipeline with GitHub Actions
- **Automated Releases**: Semantic-release for each app with conventional commits

## 🚀 Release Management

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
| `feat`      | ✅      | Minor (0.X.0) |
| `fix`       | ✅      | Patch (0.0.X) |
| `perf`      | ✅      | Patch         |
| `revert`    | ✅      | Patch         |
| `docs`      | ❌      | -             |
| `style`     | ❌      | -             |
| `refactor`  | ❌      | -             |
| `test`      | ❌      | -             |
| `chore`     | ❌      | -             |

### Manual Releases

```bash
# Release specific app
pnpm release:web        # Release web app
pnpm release:api        # Release API app
pnpm release:all        # Release all apps

# Dry run (preview release)
cd apps/web && npx semantic-release --dry-run
```

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [NestJS Documentation](https://nestjs.com)
- [Turborepo Documentation](https://turbo.build/repo)
- [pnpm Documentation](https://pnpm.io)

## 🏗️ Monorepo Management

### Workspace Structure

This monorepo uses **pnpm workspaces** with **Turborepo** for efficient task orchestration:

```yaml
# pnpm-workspace.yaml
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
pnpm --filter @crocova/web dev      # Run dev in web app
pnpm --filter @crocova/api build    # Build API app

# Run command in all workspaces
pnpm -r build                        # Build all apps
pnpm -r test                         # Test all apps

# Turborepo commands (with caching)
pnpm turbo build                    # Build with cache
pnpm turbo dev --parallel           # Run dev in all apps
pnpm turbo lint                     # Lint all apps
```

### Adding Dependencies

```bash
# Add to specific app
pnpm add express --filter @crocova/api
pnpm add next --filter @crocova/web

# Add to root (dev dependencies for tooling)
pnpm add -D eslint -w

# Add to all apps
pnpm add lodash -r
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

## 🤝 Contributing

### Development Workflow

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-org/crocova.git
   cd crocova
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Start development**

   ```bash
   pnpm dev                           # Start all apps
   pnpm --filter @crocova/web dev    # Start only web
   pnpm --filter @crocova/api dev    # Start only API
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
pnpm lint           # Check linting
pnpm format         # Format code
pnpm build          # Ensure build passes
pnpm test           # Run tests (when available)
```

### Best Practices

- Use conventional commits for automatic versioning
- Add scope to commits when changes are app-specific
- Keep shared code in `packages/` directory
- Update tests when modifying functionality
- Document breaking changes in commit messages

---

Built with ❤️ using modern web technologies
