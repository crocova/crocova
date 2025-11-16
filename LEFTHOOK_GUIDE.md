# Lefthook Git Hooks Guide

## ✅ What's Configured

Lefthook is now active and will automatically run quality checks before every commit!

### Pre-Commit Hooks (Run in Parallel)

1. **Prettier Formatting** ✨
   - Checks all `.js`, `.jsx`, `.ts`, `.tsx`, `.json`, `.css`, `.md` files
   - Ensures consistent code formatting
   - Fails if formatting issues found

2. **ESLint** 🔍
   - Checks all TypeScript/JavaScript files
   - Enforces code quality and best practices
   - Allows up to 1 warning (for next/image warning)

3. **Merge Conflict Check** ⚠️
   - Scans for merge conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`)
   - Prevents accidental commits of unresolved conflicts

### Commit Message Validation

**Conventional Commits** enforced via commitlint:

```bash
✅ Valid commit messages:
feat: add demo request form
fix: resolve button styling issue
docs: update README
style: format code with prettier
refactor: reorganize components
perf: optimize image loading
test: add unit tests for form
chore: update dependencies

❌ Invalid commit messages:
"added stuff"           # No type prefix
"Update files"          # No type prefix
"feature: new thing"    # Wrong type (use "feat")
```

## 🚀 Quick Commands

### Format Your Code

```bash
npm run format        # Auto-fix all formatting issues
npm run format:check  # Check formatting without fixing
```

### Lint Your Code

```bash
npm run lint          # Check for code quality issues
```

## 📝 Typical Workflow

```bash
# 1. Make your changes
vim app/page.tsx

# 2. Format your code
npm run format

# 3. Stage your changes
git add .

# 4. Commit (hooks run automatically!)
git commit -m "feat: add new landing page section"

# If hooks fail:
# - Run npm run format to fix formatting
# - Run npm run lint to see linting issues
# - Fix the issues and try again
```

## 🛠️ What Happens on Commit

```
git commit -m "feat: add new feature"
↓
✔️  Prettier check (0.8s)
✔️  ESLint check (1.2s)
✔️  Conflict check (0.05s)
✔️  Commitlint validation (0.1s)
↓
✅ Commit successful!
```

## ⚠️ When Hooks Fail

### Prettier Failures

```bash
❌ Code formatting issues found!

Run: npm run format
Then stage your changes and commit again.
```

**Solution:**

```bash
npm run format
git add .
git commit -m "feat: your message"
```

### ESLint Failures

```bash
❌ ESLint errors or warnings found!

Run: npm run lint
Fix the issues and try again.
```

**Solution:**

```bash
npm run lint          # See what's wrong
# Fix the issues in your editor
git add .
git commit -m "feat: your message"
```

### Commitlint Failures

```bash
❌ Commit message format is invalid!

Use conventional commits format:
  feat: add new feature
  fix: resolve bug
  docs: update documentation
  ...
```

**Solution:**

```bash
# Use the correct format
git commit -m "feat: add user authentication"
```

## 🔧 Bypassing Hooks (Emergency Only)

```bash
# Skip all hooks (NOT RECOMMENDED)
git commit -m "emergency fix" --no-verify

# Skip specific hook
LEFTHOOK_EXCLUDE=lint git commit -m "fix: critical bug"
```

## 📊 Hook Configuration

All hooks are configured in `lefthook.yml`:

```yaml
pre-commit:
  parallel: true # Run checks in parallel for speed
  commands:
    prettier: # Check formatting
    lint: # Check code quality
    conflict-check: # Check for merge conflicts

commit-msg:
  commands:
    commitlint: # Validate commit message format
```

## ✨ Benefits

- ✅ **Consistent code style** across the team
- ✅ **Catch errors early** before they reach production
- ✅ **Clean git history** with standardized commit messages
- ✅ **Automated quality checks** - no manual effort needed
- ✅ **Fast parallel execution** - minimal slowdown

## 🎯 Best Practices

1. **Run format before committing**

   ```bash
   npm run format && git add . && git commit -m "feat: message"
   ```

2. **Use descriptive commit messages**

   ```bash
   ✅ "feat: add AI-powered CV screening to demo form"
   ❌ "updates"
   ```

3. **Keep commits atomic**
   - One feature/fix per commit
   - Makes git history clean and reviewable

4. **Don't bypass hooks**
   - Only use `--no-verify` in true emergencies
   - Hooks protect code quality

## 📚 Resources

- [Lefthook Docs](https://github.com/evilmartians/lefthook)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Prettier](https://prettier.io/)
- [ESLint](https://eslint.org/)
