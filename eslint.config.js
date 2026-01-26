const path = require("path")
const js = require("@eslint/js")
const typescript = require("@typescript-eslint/eslint-plugin")
const typescriptParser = require("@typescript-eslint/parser")
const prettier = require("eslint-config-prettier")
const nextPlugin = require("@next/eslint-plugin-next")
const reactPlugin = require("eslint-plugin-react")
const reactHooksPlugin = require("eslint-plugin-react-hooks")
const sonarjsPlugin = require("eslint-plugin-sonarjs")
const crocovaPlugin = require("./packages/eslint-plugin-crocova")

module.exports = [
  // Base configuration for all files
  {
    ignores: [
      "**/node_modules/",
      "**/dist/",
      "**/build/",
      "**/.next/",
      "**/out/",
      "**/*.min.js",
      "**/coverage/",
      "**/.turbo/",
      "apps/api/prisma/migrations/",
      "packages/*/dist/",
      "apps/*/dist/",
    ],
  },

  // JavaScript files base config
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: "module",
      globals: {
        console: "readonly",
        process: "readonly",
        Buffer: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        exports: "writable",
        module: "writable",
        require: "readonly",
        global: "readonly",
      },
    },
    rules: {
      ...js.configs.recommended.rules,
    },
  },

  // TypeScript files configuration
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
      },
    },
    plugins: {
      "@typescript-eslint": typescript,
    },
    rules: {
      ...typescript.configs.recommended.rules,
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/explicit-module-boundary-types": "off",
    },
  },

  // Next.js app specific configuration
  {
    files: ["apps/web/**/*.ts", "apps/web/**/*.tsx", "apps/web/**/*.js", "apps/web/**/*.jsx"],
    plugins: {
      "@next/next": nextPlugin,
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      sonarjs: sonarjsPlugin,
      crocova: crocovaPlugin,
    },
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        React: "readonly",
        JSX: "readonly",
      },
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      "react/react-in-jsx-scope": "off",
      "@next/next/no-html-link-for-pages": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "crocova/require-dto-in-api-client": "error",
      "crocova/no-html-in-compositions": "error",
      "crocova/no-hardcoded-text": "error",
      "crocova/no-direct-composition-imports": "error",
      "crocova/require-translation-keys-exist": "error",
      "crocova/require-api-error-notification": "error",
      "crocova/no-role-button-on-non-buttons": "error",
      "crocova/require-readonly-props": "error",
      "crocova/no-unused-api-client-methods": "error",
      "crocova/require-locale-compare-in-sort": "warn",
      "sonarjs/cognitive-complexity": ["warn", 15],
      "crocova/no-nested-ternary-in-jsx": "warn",
      "crocova/no-nested-ternary": "warn",
      "crocova/no-misleading-array-mutation": "warn",
      "crocova/require-form-validation-consistency": "warn",
    },
  },

  // Legal pages - skip atomic design rules (static content pages)
  {
    files: [
      "apps/web/components/ui-v3/templates/terms-page.tsx",
      "apps/web/components/ui-v3/templates/privacy-page.tsx",
    ],
    rules: {
      "crocova/no-html-in-compositions": "off",
      "crocova/no-hardcoded-text": "off",
    },
  },

  // Help documentation pages - allow atom imports and hardcoded text (documentation content)
  // These pages use useTranslations() with fallback mechanism, so some hardcoded text is acceptable
  // Icons are imported directly for documentation illustrations
  // Nested ternaries and array mutations are acceptable for documentation styling
  {
    files: ["apps/web/app/**/help/**/*.tsx", "apps/web/components/help/**/*.tsx"],
    rules: {
      "crocova/no-direct-composition-imports": "off",
      "crocova/no-hardcoded-text": "off",
      "crocova/no-nested-ternary-in-jsx": "off",
      "crocova/no-misleading-array-mutation": "off",
      "crocova/require-locale-compare-in-sort": "off",
      "crocova/require-callout-title-translation": "error",
    },
  },

  // E2E test utilities - allow higher cognitive complexity for test helpers
  {
    files: ["apps/web/e2e/**/*.ts"],
    rules: {
      "sonarjs/cognitive-complexity": ["warn", 20],
    },
  },

  // UI Components - detect unused atoms, molecules, organisms, templates, pages
  {
    files: ["apps/web/components/ui-v3/**/*.tsx"],
    ignores: ["apps/web/components/ui-v3/atoms/icons/**"],
    rules: {
      "crocova/no-unused-ui-components": [
        "warn",
        {
          whitelist: [
            // Add any intentionally unused components here
          ],
        },
      ],
    },
  },

  // Prisma schema files configuration
  {
    files: ["**/*.prisma"],
    languageOptions: {
      parser: crocovaPlugin.parsers.prisma,
    },
    plugins: {
      crocova: crocovaPlugin,
    },
    rules: {
      "crocova/prisma/model-pascal-case-with-map": "error",
      "crocova/prisma/field-camel-case-with-map": "error",
      "crocova/prisma/consistent-timestamps": "warn",
      "crocova/prisma/require-timestamp-fields": "error",
      "crocova/prisma/require-uuid-v7-ids": "error",
      "crocova/prisma/no-unused-models": [
        "error",
        {
          whitelist: [
            // Add intentionally kept but unreferenced models here
          ],
        },
      ],
    },
  },

  // NestJS API specific configuration
  {
    files: ["apps/api/**/*.ts"],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        project: path.resolve(__dirname, "apps/api/tsconfig.json"),
        sourceType: "module",
      },
      globals: {
        console: "readonly",
        process: "readonly",
        Buffer: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        module: "writable",
        require: "readonly",
        global: "readonly",
        jest: "readonly",
        describe: "readonly",
        it: "readonly",
        expect: "readonly",
        beforeEach: "readonly",
        afterEach: "readonly",
        beforeAll: "readonly",
        afterAll: "readonly",
      },
    },
    plugins: {
      "@typescript-eslint": typescript,
      sonarjs: sonarjsPlugin,
      crocova: crocovaPlugin,
    },
    rules: {
      ...typescript.configs.recommended.rules,
      "@typescript-eslint/interface-name-prefix": "off",
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      "crocova/no-prisma-in-services": "error",
      "crocova/no-prisma-in-controllers": "error",
      "crocova/no-prisma-in-listeners": "error",
      "crocova/no-prisma-in-executors": "error",
      "crocova/no-repositories-in-controllers": "error",
      "crocova/no-hard-deletes": "error",
      "crocova/no-invalid-id-generation": "error",
      "crocova/no-console-or-nestjs-logger": "error",
      "crocova/prefer-readonly-constructor-params": "error",
      "crocova/no-unused-endpoints": [
        "error",
        {
          whitelist: [
            // Auth endpoints (OAuth flows)
            "GET /auth/google",
            "GET /auth/google/callback",
            "POST /auth/refresh",
            // Invitations (legacy system - to be removed in future cleanup)
            "POST /invitations",
            "GET /invitations",
            "POST /invitations/:token/accept",
            "DELETE /invitations/:id",
            "PATCH /invitations/:id/resend",
            // Calendar integration (lint rule can't parse multi-line return types)
            "GET /users/me/calendar-status",
            // Team members (to be removed in future cleanup)
            "GET /teams/:teamId/members",
            "POST /teams/:teamId/members",
            "PATCH /teams/:teamId/members/:userId",
            "DELETE /teams/:teamId/members/:userId",
            // Public career pages (SSR + jobs widget usage not detected by rule)
            "GET /public/careers/:orgSlug",
            "GET /public/careers/:orgSlug/jobs",
          ],
        },
      ],
      "crocova/no-unused-service-methods": [
        "warn",
        {
          whitelist: [
            // Methods used via event emitters or special patterns
            "seedDefaults",
            "seedDefaultTemplates",
            "check",
            // Future use - interview participant response flow
            "respondToInterviewAuthenticated",
          ],
        },
      ],
      "crocova/no-unused-repository-methods": [
        "warn",
        {
          whitelist: [
            // Journey execution tracking - useful for debugging/monitoring
            "findByStatus",
            // Notification dispatch log - useful for retry logic and debugging
            "upsert",
            "findByExecutionId",
            "findFailed",
          ],
        },
      ],
      "sonarjs/cognitive-complexity": ["warn", 15],
      "crocova/no-nested-ternary": "warn",
      "crocova/no-misleading-array-mutation": "warn",
    },
  },

  // API bootstrap and test setup - allow Logger/console (DI not available in these contexts)
  {
    files: ["apps/api/src/main.ts", "apps/api/test/**/*.ts"],
    rules: {
      "crocova/no-console-or-nestjs-logger": "off",
    },
  },

  // Logger package configuration
  {
    files: ["packages/logger/**/*.ts"],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        project: path.resolve(__dirname, "packages/logger/tsconfig.json"),
        sourceType: "module",
      },
      globals: {
        console: "readonly",
        process: "readonly",
        Buffer: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        module: "writable",
        require: "readonly",
        global: "readonly",
        jest: "readonly",
        describe: "readonly",
        it: "readonly",
        expect: "readonly",
        beforeEach: "readonly",
        afterEach: "readonly",
        beforeAll: "readonly",
        afterAll: "readonly",
      },
    },
    plugins: {
      "@typescript-eslint": typescript,
    },
    rules: {
      ...typescript.configs.recommended.rules,
      "@typescript-eslint/interface-name-prefix": "off",
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },

  // Prettier configuration (should be last)
  prettier,
]
