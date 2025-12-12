"use strict"

const path = require("path")
const {
  extractEndpointsFromApiClient,
  getDefaultApiClientPath,
  isEndpointUsed,
} = require("../utils/api-client-parser")

/**
 * HTTP method decorators in NestJS
 */
const HTTP_DECORATORS = ["Get", "Post", "Patch", "Put", "Delete"]

/**
 * ESLint rule to detect API endpoints that are not used by the frontend.
 *
 * This rule:
 * 1. Parses the frontend ApiClient to extract all endpoint URLs being called
 * 2. For each controller method with @Get/@Post/@Patch/@Delete decorators,
 *    checks if that endpoint is used by the frontend
 * 3. Reports an error if an endpoint is not used
 *
 * Options:
 * - whitelist: Array of "METHOD /path" strings to ignore
 */
module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow API endpoints that are not used by the frontend",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      unusedEndpoint:
        'Endpoint "{{ method }} {{ path }}" is not used by the frontend ApiClient. Consider removing this endpoint or adding frontend usage.',
    },
    schema: [
      {
        type: "object",
        properties: {
          whitelist: {
            type: "array",
            items: { type: "string" },
            description: "Endpoints to ignore (format: 'METHOD /path')",
          },
        },
        additionalProperties: false,
      },
    ],
  },

  create(context) {
    const filename = context.getFilename()

    // Only apply to controller files
    if (!filename.includes("/controllers/") || !filename.endsWith(".controller.ts")) {
      return {}
    }

    // Get options
    const options = context.options[0] || {}
    const whitelist = new Set(options.whitelist || [])

    // Find workspace root (go up until we find workspace indicator)
    const fs = require("fs")
    let workspaceRoot = path.dirname(filename)
    while (workspaceRoot !== "/" && workspaceRoot !== path.dirname(workspaceRoot)) {
      // Check for pnpm-workspace.yaml (pnpm workspaces)
      const pnpmWorkspacePath = path.join(workspaceRoot, "pnpm-workspace.yaml")
      if (fs.existsSync(pnpmWorkspacePath)) {
        break
      }

      // Check for package.json with workspaces (npm/yarn workspaces)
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

    // Get API client endpoints
    const apiClientPath = getDefaultApiClientPath(workspaceRoot)
    const usedEndpoints = extractEndpointsFromApiClient(apiClientPath)

    // Track the current controller's base path
    let controllerBasePath = ""

    return {
      // Extract base path from @Controller("path") decorator
      ClassDeclaration(node) {
        if (!node.decorators) return

        for (const decorator of node.decorators) {
          if (
            decorator.expression &&
            decorator.expression.type === "CallExpression" &&
            decorator.expression.callee.name === "Controller"
          ) {
            const args = decorator.expression.arguments
            if (args.length > 0 && args[0].type === "Literal") {
              controllerBasePath = args[0].value || ""
              // Ensure leading slash
              if (controllerBasePath && !controllerBasePath.startsWith("/")) {
                controllerBasePath = "/" + controllerBasePath
              }
            }
          }
        }
      },

      // Check each method with HTTP decorators
      MethodDefinition(node) {
        if (!node.decorators) return

        for (const decorator of node.decorators) {
          if (
            decorator.expression &&
            decorator.expression.type === "CallExpression" &&
            decorator.expression.callee.type === "Identifier"
          ) {
            const decoratorName = decorator.expression.callee.name

            if (HTTP_DECORATORS.includes(decoratorName)) {
              // Get method path from decorator argument
              let methodPath = ""
              const args = decorator.expression.arguments
              if (args.length > 0 && args[0].type === "Literal") {
                methodPath = args[0].value || ""
              }

              // Build full path
              let fullPath = controllerBasePath
              if (methodPath) {
                if (methodPath.startsWith("/")) {
                  fullPath = fullPath + methodPath
                } else {
                  fullPath = fullPath + "/" + methodPath
                }
              }

              // Normalize path (remove double slashes, etc.)
              fullPath = fullPath.replace(/\/+/g, "/")
              if (!fullPath.startsWith("/")) {
                fullPath = "/" + fullPath
              }

              // Map decorator name to HTTP method
              const httpMethod = decoratorName.toUpperCase()
              const normalizedMethod = httpMethod === "PATCH" ? "PATCH" : httpMethod

              // Check whitelist
              const endpointKey = `${normalizedMethod} ${fullPath}`
              if (whitelist.has(endpointKey)) {
                continue
              }

              // Check if endpoint is used (pass workspaceRoot for enhanced detection)
              if (!isEndpointUsed(normalizedMethod, fullPath, usedEndpoints, workspaceRoot)) {
                context.report({
                  node: decorator,
                  messageId: "unusedEndpoint",
                  data: {
                    method: normalizedMethod,
                    path: fullPath,
                  },
                })
              }
            }
          }
        }
      },
    }
  },
}
