"use strict"

/**
 * ESLint rule: no-direct-composition-imports
 *
 * Enforces atomic design hierarchy in page files.
 * Pages should only import from templates, not directly from atoms, molecules, or organisms.
 *
 * Hierarchy: pages → templates → organisms → molecules → atoms
 */

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow direct imports of atoms/molecules/organisms in page files",
      category: "Atomic Design",
      recommended: true,
    },
    messages: {
      noDirectImport:
        "Pages should not import {{ type }} directly. Use templates instead. Import '{{ source }}' violates atomic design hierarchy.",
    },
    schema: [],
  },

  create(context) {
    const filename = context.getFilename().replace(/\\/g, "/")

    // Only apply to page files in the app directory
    const isPageFile = filename.includes("/app/") && filename.endsWith("/page.tsx")
    if (!isPageFile) {
      return {}
    }

    return {
      ImportDeclaration(node) {
        const source = node.source.value

        // Check for forbidden imports from atomic design layers
        const forbiddenPatterns = [
          { pattern: /ui-v3\/atoms/, type: "atoms" },
          { pattern: /ui-v3\/molecules/, type: "molecules" },
          { pattern: /ui-v3\/organisms/, type: "organisms" },
        ]

        for (const { pattern, type } of forbiddenPatterns) {
          if (pattern.test(source)) {
            context.report({
              node,
              messageId: "noDirectImport",
              data: { type, source },
            })
            break
          }
        }
      },
    }
  },
}
