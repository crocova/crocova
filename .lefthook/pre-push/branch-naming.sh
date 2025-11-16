#!/usr/bin/env bash

BRANCH=$(git rev-parse --abbrev-ref HEAD)

# Allow main, sandbox, and properly formatted feature branches
if [[ "$BRANCH" =~ ^(main|sandbox|develop)$ ]] || \
   [[ "$BRANCH" =~ ^(pay|sukupay|spinbyoxxo|n1co|dollarize)-[a-zA-Z0-9._-]+$ ]] || \
   [[ "$BRANCH" =~ ^(feat|feature|fix|hotfix|bugfix|chore|docs|style|refactor|perf|test|ci|build|revert)/[a-zA-Z0-9._-]+$ ]]; then
  exit 0
else
  echo "❌ Error: Invalid branch name '$BRANCH'"
  echo ""
  echo "Branch names must follow one of these patterns:"
  echo "  - main, sandbox, develop (protected branches)"
  echo "  - feat/description or feature/description"
  echo "  - fix/description or bugfix/description"
  echo "  - hotfix/description"
  echo "  - chore/description"
  echo "  - docs/description"
  echo "  - style/description"
  echo "  - refactor/description"
  echo "  - perf/description"
  echo "  - test/description"
  echo ""
  echo "Examples:"
  echo "  ✓ feat/add-apple-pay"
  echo "  ✓ fix/otp-timeout"
  echo "  ✓ fix/KIRA-653"
  echo "  ✓ chore/update-deps"
  echo "  ✗ my-feature-branch"
  echo ""
  exit 1
fi
