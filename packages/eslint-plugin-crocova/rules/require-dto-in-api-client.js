"use strict"

/**
 * ESLint rule to enforce DTO usage in API client files.
 * All API methods must use proper DTO types from @crocova/types.
 *
 * ENFORCES:
 * - this.request<T>() calls must have a generic type parameter
 * - Method return types must not use inline object types
 * - Return types should reference DTO types (ending in Dto or from @crocova/types)
 *
 * ALLOWED:
 * - Promise<void> for methods that don't return data
 * - Promise<SomeDto> or Promise<SomeDto[]>
 * - Simple primitives: Promise<boolean>, Promise<string>, Promise<null>
 */

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Enforce DTO usage in API client methods - no inline types",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      missingGenericType:
        "this.request() call must have a generic type parameter: this.request<SomeDto>(...)",
      inlineReturnType:
        "API method '{{ name }}' uses inline object type. Use a DTO from @crocova/types instead.",
      missingReturnType:
        "API method '{{ name }}' is missing an explicit return type. Add Promise<SomeDto>.",
    },
    schema: [],
  },

  create(context) {
    const filename = context.getFilename()

    // Only apply to API client files
    if (!filename.includes("/lib/api/") && !filename.includes("/api/client")) {
      return {}
    }

    return {
      // Check this.request() calls have generic type parameter
      CallExpression(node) {
        // Check for this.request(...) pattern
        if (
          node.callee.type === "MemberExpression" &&
          node.callee.object.type === "ThisExpression" &&
          node.callee.property.name === "request"
        ) {
          // Check if it has type arguments (generic)
          if (!node.typeArguments && !node.typeParameters) {
            context.report({
              node,
              messageId: "missingGenericType",
            })
          }
        }
      },

      // Check method definitions for inline return types
      MethodDefinition(node) {
        // Skip constructor and private methods starting with underscore
        if (node.kind === "constructor") return
        if (node.key.name && node.key.name.startsWith("_")) return

        const methodName = node.key.name || "anonymous"

        // Get the return type annotation
        const returnType = node.value.returnType?.typeAnnotation

        if (!returnType) {
          // Methods without return type - only warn for async methods that likely return data
          if (node.value.async && methodName !== "refreshTokens") {
            // Skip known void methods
            const voidMethods = ["logout", "clearTokens", "setTokens", "initiateGoogleLogin"]
            if (!voidMethods.includes(methodName)) {
              context.report({
                node: node.key,
                messageId: "missingReturnType",
                data: { name: methodName },
              })
            }
          }
          return
        }

        // Check if return type is Promise<...>
        if (returnType.type === "TSTypeReference" && returnType.typeName?.name === "Promise") {
          const typeArg =
            returnType.typeArguments?.params?.[0] || returnType.typeParameters?.params?.[0]

          if (typeArg) {
            // Check for inline object types (TSTypeLiteral)
            if (typeArg.type === "TSTypeLiteral") {
              context.report({
                node: node.key,
                messageId: "inlineReturnType",
                data: { name: methodName },
              })
            }

            // Check for intersection/union with inline types
            if (typeArg.type === "TSIntersectionType" || typeArg.type === "TSUnionType") {
              const hasInlineType = typeArg.types.some((t) => t.type === "TSTypeLiteral")
              if (hasInlineType) {
                context.report({
                  node: node.key,
                  messageId: "inlineReturnType",
                  data: { name: methodName },
                })
              }
            }
          }
        }
      },
    }
  },
}
