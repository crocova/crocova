"use strict"

/**
 * ESLint rule to enforce readonly on React props.
 *
 * Checks TWO patterns:
 * 1. Named interfaces ending with "Props"
 * 2. Inline type literals in function parameters (destructured props)
 *
 * BAD:  interface ButtonProps { label: string }
 * GOOD: interface ButtonProps { readonly label: string }
 *
 * BAD:  function Icon({ className }: { className?: string }) {}
 * GOOD: function Icon({ className }: { readonly className?: string }) {}
 *
 * React props should be read-only because:
 * - Enforces immutability principle in React functional components
 * - Data passed from parent to child cannot be modified by child
 * - Maintains clear data flow and prevents unexpected side effects
 */

module.exports = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Require readonly modifier on React props interface properties",
      category: "Best Practices",
      recommended: true,
    },
    fixable: "code",
    messages: {
      missingReadonly:
        "Props interface property '{{ name }}' should be readonly. React props should be immutable.",
      missingReadonlyInlineProps:
        "Inline props property '{{ name }}' should be readonly. Mark the props of the component as read-only.",
    },
    schema: [],
  },

  create(context) {
    /**
     * Check properties in a type literal for readonly modifier
     */
    function checkTypeLiteralProperties(members, messageId) {
      members.forEach((member) => {
        // Only check property signatures (not method signatures)
        if (member.type !== "TSPropertySignature") return

        // Skip if already readonly
        if (member.readonly) return

        // Get property name for error message
        const propName = member.key?.name || member.key?.value || "unknown"

        context.report({
          node: member,
          messageId,
          data: { name: propName },
          fix(fixer) {
            // Insert "readonly " before the property
            return fixer.insertTextBefore(member, "readonly ")
          },
        })
      })
    }

    /**
     * Check function parameters for inline type literals
     * Catches: function Foo({ prop }: { prop: string }) {}
     */
    function checkFunctionParams(node) {
      const firstParam = node.params?.[0]
      if (!firstParam) return

      // Must be destructured object pattern: { prop }
      if (firstParam.type !== "ObjectPattern") return

      // Must have type annotation
      const typeAnnotation = firstParam.typeAnnotation?.typeAnnotation
      if (!typeAnnotation) return

      // Must be inline type literal: { prop: string }
      if (typeAnnotation.type !== "TSTypeLiteral") return

      // Check all properties in the inline type
      checkTypeLiteralProperties(typeAnnotation.members || [], "missingReadonlyInlineProps")
    }

    return {
      // Check named interfaces ending with "Props"
      TSInterfaceDeclaration(node) {
        const interfaceName = node.id?.name
        if (!interfaceName?.endsWith("Props")) return

        const members = node.body?.body || []
        checkTypeLiteralProperties(members, "missingReadonly")
      },

      // Check inline type literals in function declarations
      FunctionDeclaration(node) {
        checkFunctionParams(node)
      },

      // Check inline type literals in arrow functions
      ArrowFunctionExpression(node) {
        checkFunctionParams(node)
      },

      // Check inline type literals in function expressions
      FunctionExpression(node) {
        checkFunctionParams(node)
      },
    }
  },
}
