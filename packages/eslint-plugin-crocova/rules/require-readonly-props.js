"use strict"

/**
 * ESLint rule to enforce readonly on React props interfaces.
 * All properties in interfaces ending with "Props" must be marked readonly.
 *
 * BAD:  interface ButtonProps { label: string; onClick: () => void }
 * GOOD: interface ButtonProps { readonly label: string; readonly onClick: () => void }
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
    },
    schema: [],
  },

  create(context) {
    return {
      TSInterfaceDeclaration(node) {
        // Only check interfaces ending with "Props"
        const interfaceName = node.id?.name
        if (!interfaceName?.endsWith("Props")) return

        // Iterate through interface members
        const members = node.body?.body || []
        members.forEach((member) => {
          // Only check property signatures (not method signatures)
          if (member.type !== "TSPropertySignature") return

          // Skip if already readonly
          if (member.readonly) return

          // Get property name for error message
          const propName = member.key?.name || member.key?.value || "unknown"

          context.report({
            node: member,
            messageId: "missingReadonly",
            data: { name: propName },
            fix(fixer) {
              // Insert "readonly " before the property
              return fixer.insertTextBefore(member, "readonly ")
            },
          })
        })
      },
    }
  },
}
