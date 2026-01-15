# E2E Test Environment - Mirrors GitHub Actions CI workflow
# Usage: make test-e2e

.PHONY: test-db-up test-db-down test-db-wait test-db-push test-e2e test-e2e-cov test-e2e-clean db-generate db-migrate db-seed db-migrate-seed check playwright playwright-ui playwright-headed playwright-install setup-git-hooks

# Paths
API_DIR := apps/api
WEB_DIR := apps/web

# Test-specific targets that need .env.test
TEST_TARGETS := test-db-up test-db-down test-db-wait test-db-push test-e2e test-e2e-cov test-e2e-clean

# Only load .env.test for test-related targets (prevents overwriting DATABASE_URL for non-test commands)
ifneq ($(filter $(TEST_TARGETS),$(MAKECMDGOALS)),)
include $(API_DIR)/.env.test
export
endif

# Test database URL (explicit for safety)
TEST_DATABASE_URL := postgresql://crocova_test:test_password@localhost:5433/crocova_test

CONTAINER_NAME := crocova-postgres-test

# Start test database container
test-db-up:
	@echo "Starting test database..."
	docker-compose -f $(API_DIR)/docker-compose.test.yml up -d

# Stop test database container
test-db-down:
	@echo "Stopping test database..."
	docker-compose -f $(API_DIR)/docker-compose.test.yml down

# Wait for PostgreSQL to be ready
test-db-wait:
	@echo "Waiting for PostgreSQL to be ready..."
	@until docker exec $(CONTAINER_NAME) pg_isready -U crocova_test > /dev/null 2>&1; do \
		sleep 1; \
	done
	@echo "PostgreSQL is ready"

# Generate Prisma client
db-generate:
	@echo "Generating Prisma client..."
	cd $(API_DIR) && bunx prisma generate

# Reset database schema (explicitly uses test DATABASE_URL)
test-db-push:
	@echo "Resetting test database schema..."
	cd $(API_DIR) && DATABASE_URL=$(TEST_DATABASE_URL) bunx prisma db push --force-reset --accept-data-loss

# Full E2E test flow (explicitly uses test DATABASE_URL)
test-e2e: test-db-up test-db-wait db-generate test-db-push
	@echo "Running E2E tests..."
	cd $(API_DIR) && DATABASE_URL=$(TEST_DATABASE_URL) bunx jest --config ./test/jest-e2e.json

# Full E2E test flow with coverage (explicitly uses test DATABASE_URL)
test-e2e-cov: test-db-up test-db-wait db-generate test-db-push
	@echo "Running E2E tests with coverage..."
	cd $(API_DIR) && DATABASE_URL=$(TEST_DATABASE_URL) bunx jest --config ./test/jest-e2e.json --coverage

# Clean up after tests
test-e2e-clean: test-db-down
	@echo "Test environment cleaned up"

# Database migration commands
db-migrate:
	@echo "Running database migrations..."
	cd $(API_DIR) && bunx prisma migrate dev

db-seed:
	@echo "Running database seeders..."
	cd $(API_DIR) && bunx prisma db seed

db-migrate-seed: db-migrate db-seed
	@echo "Migrations and seeders completed"

# Playwright E2E tests for web app
playwright-install:
	@echo "Installing Playwright browsers..."
	cd $(WEB_DIR) && bunx playwright install --with-deps

playwright: playwright-install
	@echo "Running Playwright E2E tests..."
	cd $(WEB_DIR) && bun run test:e2e

playwright-ui:
	@echo "Running Playwright E2E tests with UI..."
	cd $(WEB_DIR) && bun run test:e2e:ui

playwright-headed:
	@echo "Running Playwright E2E tests in headed mode..."
	cd $(WEB_DIR) && bun run test:e2e:headed

# Setup git hooks path for worktree compatibility
# In git worktrees, .git is a file pointing to the actual git dir, not a directory
# Tools like knip that scan .git/hooks need core.hooksPath set to work correctly
setup-git-hooks:
	@if [ -f .git ]; then \
		HOOKS_PATH="$$(git rev-parse --git-common-dir)/hooks"; \
		CURRENT_PATH="$$(git config core.hooksPath 2>/dev/null || echo '')"; \
		if [ "$$CURRENT_PATH" != "$$HOOKS_PATH" ]; then \
			echo "Setting up git hooks path for worktree..."; \
			git config core.hooksPath "$$HOOKS_PATH"; \
		fi \
	fi

# Full code quality check pipeline
check: setup-git-hooks
	@echo "Running format..."
	bun run format
	@echo "Running knip..."
	bun run knip
	@echo "Running lint..."
	bun run lint
	@echo "Running build..."
	bun run build
	@echo "Running API E2E tests with coverage..."
	$(MAKE) test-e2e-cov
	@echo "Running Playwright E2E tests..."
	$(MAKE) playwright
