"use strict"

const path = require("path")
const {
  extractMethodsWithEndpoints,
  findInvokedMethods,
  getDefaultApiClientPath,
} = require("../utils/api-client-parser")

/**
 * Internal methods that should not be flagged as unused
 * These are used internally by the ApiClient class itself
 */
const INTERNAL_METHODS = new Set([
  "request",
  "requestBlob",
  "setTokens",
  "clearTokens",
  "refreshTokens",
])

/**
 * ESLint rule to detect ApiClient methods that are never called in the frontend.
 *
 * This rule:
 * 1. Only runs on the ApiClient file (apps/web/lib/api/client.ts)
 * 2. Extracts all public async methods from the class
 * 3. Searches the frontend codebase for invocations
 * 4. Reports methods that are defined but never called
 */
module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow ApiClient methods that are never used in the frontend",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      unusedMethod:
        'ApiClient method "{{ methodName }}" is never called in the frontend. Consider removing it along with its backend endpoint.',
    },
    schema: [
      {
        type: "object",
        properties: {
          whitelist: {
            type: "array",
            items: { type: "string" },
            description: "Method names to ignore",
          },
        },
        additionalProperties: false,
      },
    ],
  },

  create(context) {
    const filename = context.getFilename()

    // Only apply to the ApiClient file
    if (!filename.endsWith("lib/api/client.ts")) {
      return {}
    }

    // Get options
    const options = context.options[0] || {}
    const whitelist = new Set(options.whitelist || [])

    // Find workspace root
    const fs = require("fs")
    let workspaceRoot = path.dirname(filename)
    while (workspaceRoot !== "/" && workspaceRoot !== path.dirname(workspaceRoot)) {
      const pnpmWorkspacePath = path.join(workspaceRoot, "pnpm-workspace.yaml")
      if (fs.existsSync(pnpmWorkspacePath)) {
        break
      }
      try {
        const packageJsonPath = path.join(workspaceRoot, "package.json")
        if (fs.existsSync(packageJsonPath)) {
          const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"))
          if (packageJson.workspaces) {
            break
          }
        }
      } catch {
        // Continue searching up
      }
      workspaceRoot = path.dirname(workspaceRoot)
    }

    // Get methods and invocations
    const apiClientPath = getDefaultApiClientPath(workspaceRoot)
    const methods = extractMethodsWithEndpoints(apiClientPath)
    const invokedMethods = findInvokedMethods(workspaceRoot)

    return {
      // Check method definitions in the ApiClient class
      MethodDefinition(node) {
        // Only check async methods
        if (!node.value || node.value.async !== true) {
          return
        }

        const methodName = node.key && node.key.name
        if (!methodName) {
          return
        }

        // Skip internal methods
        if (INTERNAL_METHODS.has(methodName)) {
          return
        }

        // Skip whitelisted methods
        if (whitelist.has(methodName)) {
          return
        }

        // Only check methods that make API calls (exist in our methods map)
        if (!methods.has(methodName)) {
          return
        }

        // Check if method is invoked anywhere
        if (!invokedMethods.has(methodName)) {
          context.report({
            node: node.key,
            messageId: "unusedMethod",
            data: {
              methodName,
            },
          })
        }
      },
    }
  },
}
