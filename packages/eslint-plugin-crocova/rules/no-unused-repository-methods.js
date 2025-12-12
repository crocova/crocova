"use strict"

const {
  NESTJS_LIFECYCLE_HOOKS,
  findWorkspaceRoot,
  extractClassName,
  classNameToPropertyName,
  findRepositoryInvocations,
} = require("../utils/nestjs-method-parser")

/**
 * ESLint rule to detect repository methods that are never called by services.
 *
 * This rule:
 * 1. Only runs on repository files (*.repository.ts in /repositories/ directories)
 * 2. Extracts all public methods from the repository class
 * 3. Searches service files for invocations via this.repositoryName.methodName()
 * 4. Reports methods that are defined but never called
 *
 * Options:
 * - whitelist: Array of method names to ignore
 */
module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow repository methods that are never called by services",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      unusedMethod:
        'Repository method "{{ methodName }}" in {{ className }} is never called by any service. Consider removing it.',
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

    // Only apply to repository files in /repositories/ directories
    if (!filename.includes("/repositories/") || !filename.endsWith(".repository.ts")) {
      return {}
    }

    // Get options
    const options = context.options[0] || {}
    const whitelist = new Set(options.whitelist || [])

    // Find workspace root
    const workspaceRoot = findWorkspaceRoot(filename)

    // Get class name and corresponding property name
    const className = extractClassName(filename)
    const propertyName = classNameToPropertyName(className)

    // Get all repository invocations from services
    const allInvocations = findRepositoryInvocations(workspaceRoot)
    const invokedMethods = propertyName ? allInvocations.get(propertyName) || new Set() : new Set()

    return {
      // Check method definitions in the repository class
      MethodDefinition(node) {
        // Skip constructor
        if (node.kind === "constructor") {
          return
        }

        const methodName = node.key && node.key.name
        if (!methodName) {
          return
        }

        // Skip lifecycle hooks
        if (NESTJS_LIFECYCLE_HOOKS.has(methodName)) {
          return
        }

        // Skip whitelisted methods
        if (whitelist.has(methodName)) {
          return
        }

        // Skip private methods (prefixed with underscore)
        if (methodName.startsWith("_")) {
          return
        }

        // Skip getters and setters
        if (node.kind === "get" || node.kind === "set") {
          return
        }

        // Skip toDto helper methods (common repository pattern)
        if (
          methodName.startsWith("to") &&
          (methodName.endsWith("Dto") || methodName.endsWith("DTO"))
        ) {
          return
        }

        // Check if method is invoked anywhere
        if (!invokedMethods.has(methodName)) {
          context.report({
            node: node.key,
            messageId: "unusedMethod",
            data: {
              methodName,
              className: className || "UnknownRepository",
            },
          })
        }
      },
    }
  },
}
