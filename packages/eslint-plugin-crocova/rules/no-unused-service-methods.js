"use strict"

const fs = require("fs")
const {
  NESTJS_LIFECYCLE_HOOKS,
  findWorkspaceRoot,
  extractClassName,
  classNameToPropertyName,
  isEventHandler,
  findServiceInvocations,
} = require("../utils/nestjs-method-parser")

/**
 * ESLint rule to detect service methods that are never called.
 *
 * This rule:
 * 1. Only runs on service files (*.service.ts in /services/ directories)
 * 2. Extracts all public methods from the service class
 * 3. Searches controllers, other services, and listeners for invocations
 * 4. Reports methods that are defined but never called
 *
 * Options:
 * - whitelist: Array of method names to ignore
 */
module.exports = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow service methods that are never called by controllers or other services",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      unusedMethod:
        'Service method "{{ methodName }}" in {{ className }} is never called. Consider removing it.',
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

    // Only apply to service files in /services/ directories
    if (!filename.includes("/services/") || !filename.endsWith(".service.ts")) {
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

    // Get all service invocations
    const allInvocations = findServiceInvocations(workspaceRoot)
    const invokedMethods = propertyName ? allInvocations.get(propertyName) || new Set() : new Set()

    // Read file content for event handler detection
    let fileContent = ""
    try {
      fileContent = fs.readFileSync(filename, "utf-8")
    } catch {
      // Continue without file content
    }

    return {
      // Check method definitions in the service class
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

        // Skip event handlers (methods decorated with @OnEvent)
        if (isEventHandler(methodName, fileContent)) {
          return
        }

        // Check if method is invoked anywhere
        if (!invokedMethods.has(methodName)) {
          context.report({
            node: node.key,
            messageId: "unusedMethod",
            data: {
              methodName,
              className: className || "UnknownService",
            },
          })
        }
      },
    }
  },
}
