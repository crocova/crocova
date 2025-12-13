"use strict"

const {
  NESTJS_LIFECYCLE_HOOKS,
  hasInjectableDecorator,
  hasOnEventDecorator,
  hasCronDecorator,
  getMethodAccessibility,
  findMethodReferences,
  getMethodSymbol,
} = require("../utils/typescript-reference-finder")

/**
 * ESLint rule to detect repository methods that are never called by services.
 *
 * This rule uses TypeScript's type checker to accurately find method references
 * across the codebase, replacing the previous regex-based approach.
 *
 * Features:
 * - Uses TypeScript symbol resolution for accurate reference finding
 * - Respects TypeScript accessibility modifiers (public, protected, private)
 * - Auto-whitelists NestJS lifecycle hooks
 * - Configurable whitelist for additional methods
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

    // Only apply to repository files
    if (!filename.endsWith(".repository.ts")) {
      return {}
    }

    // Get parser services for TypeScript type information
    // In @typescript-eslint v8+, use context.sourceCode.parserServices
    const parserServices = context.sourceCode?.parserServices || context.parserServices

    // Check if type information is available
    if (!parserServices) {
      return {}
    }

    // In @typescript-eslint v8+, program is accessed via getProgram()
    const program =
      typeof parserServices.program === "function"
        ? parserServices.program()
        : parserServices.program

    // esTreeNodeToTSNodeMap is still available directly
    const esTreeNodeToTSNodeMap = parserServices.esTreeNodeToTSNodeMap

    if (!program || !esTreeNodeToTSNodeMap) {
      // Type information not available, skip silently
      // This can happen if parserOptions.project is not configured
      return {}
    }

    const typeChecker = program.getTypeChecker()

    // Get rule options
    const options = context.options[0] || {}
    const whitelist = new Set(options.whitelist || [])

    // Track current class context
    let currentClassName = null
    let isRepositoryClass = false

    return {
      /**
       * When entering a class declaration, check if it's an @Injectable() repository.
       */
      ClassDeclaration(node) {
        const className = node.id && node.id.name
        if (!className) {
          isRepositoryClass = false
          return
        }

        // Check if class name ends with "Repository"
        if (!className.endsWith("Repository")) {
          isRepositoryClass = false
          return
        }

        // Check if class has @Injectable() decorator
        if (!hasInjectableDecorator(node)) {
          isRepositoryClass = false
          return
        }

        currentClassName = className
        isRepositoryClass = true
      },

      /**
       * Reset class context when exiting a class declaration.
       */
      "ClassDeclaration:exit"() {
        currentClassName = null
        isRepositoryClass = false
      },

      /**
       * Check each method definition in a repository class.
       */
      MethodDefinition(node) {
        // Only check methods in repository classes
        if (!isRepositoryClass || !currentClassName) {
          return
        }

        // Skip constructor
        if (node.kind === "constructor") {
          return
        }

        // Get method name
        const methodName = node.key && node.key.name
        if (!methodName) {
          return
        }

        // Skip NestJS lifecycle hooks (called by framework)
        if (NESTJS_LIFECYCLE_HOOKS.has(methodName)) {
          return
        }

        // Skip whitelisted methods
        if (whitelist.has(methodName)) {
          return
        }

        // Skip getters and setters
        if (node.kind === "get" || node.kind === "set") {
          return
        }

        // Skip event handlers (decorated with @OnEvent)
        if (hasOnEventDecorator(node)) {
          return
        }

        // Skip cron handlers (decorated with @Cron)
        if (hasCronDecorator(node)) {
          return
        }

        // Get TypeScript node for accessibility check
        const tsNode = esTreeNodeToTSNodeMap.get(node)
        const accessibility = getMethodAccessibility(node, tsNode)

        // Skip private methods (only check public and protected)
        if (accessibility === "private") {
          return
        }

        // Get the method's TypeScript symbol
        const methodSymbol = getMethodSymbol(node.key, esTreeNodeToTSNodeMap, typeChecker)
        if (!methodSymbol) {
          // Cannot resolve symbol, skip to avoid false positives
          return
        }

        // Find all call-site references to this method
        const referenceCount = findMethodReferences(methodSymbol, program, typeChecker, filename)

        // If no references found, report as unused
        if (referenceCount === 0) {
          context.report({
            node: node.key,
            messageId: "unusedMethod",
            data: {
              methodName,
              className: currentClassName,
            },
          })
        }
      },
    }
  },
}
