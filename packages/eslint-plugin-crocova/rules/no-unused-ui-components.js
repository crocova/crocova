"use strict"

const { findWorkspaceRoot, isComponentUsed } = require("../utils/ui-component-finder")

/**
 * ESLint rule to detect UI components that are never imported in the codebase.
 *
 * This rule:
 * 1. Only runs on files within apps/web/components/ui-v3/
 * 2. Excludes the atoms/icons/ directory
 * 3. Extracts all exported component names from the file
 * 4. Searches the frontend codebase for imports
 * 5. Reports components that are exported but never imported
 */
module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow UI components that are never imported in the application",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      unusedComponent:
        'UI component "{{ componentName }}" is exported but never imported anywhere in apps/web. Consider removing it.',
    },
    schema: [
      {
        type: "object",
        properties: {
          whitelist: {
            type: "array",
            items: { type: "string" },
            description: "Component names to ignore (e.g., components planned for future use)",
          },
        },
        additionalProperties: false,
      },
    ],
  },

  create(context) {
    const filename = context.getFilename()

    // Only apply to files within ui-v3 directory
    if (!filename.includes("components/ui-v3/")) {
      return {}
    }

    // Exclude icons directory
    if (filename.includes("/atoms/icons/")) {
      return {}
    }

    // Get options
    const options = context.options[0] || {}
    const whitelist = new Set(options.whitelist || [])

    // Find workspace root
    const workspaceRoot = findWorkspaceRoot(filename)
    if (!workspaceRoot) {
      return {}
    }

    /**
     * Check if an exported component is used anywhere
     */
    function checkComponentUsage(componentName, node) {
      // Skip whitelisted components
      if (whitelist.has(componentName)) {
        return
      }

      // Skip common utility names that are likely false positives
      if (
        componentName.startsWith("use") ||
        componentName.endsWith("Props") ||
        componentName.endsWith("Type")
      ) {
        return
      }

      // Skip constants (ALL_UPPERCASE or UPPER_CASE_WITH_UNDERSCORES)
      if (/^[A-Z][A-Z0-9_]*$/.test(componentName)) {
        return
      }

      // Skip non-component exports (first letter must be uppercase for React components)
      if (!/^[A-Z]/.test(componentName)) {
        return
      }

      // Check if component is imported anywhere
      if (isComponentUsed(componentName, workspaceRoot)) {
        return
      }

      context.report({
        node,
        messageId: "unusedComponent",
        data: {
          componentName,
        },
      })
    }

    return {
      // Handle: export { ComponentName } or export { ComponentName } from "./file"
      "ExportNamedDeclaration > ExportSpecifier"(node) {
        // Skip type exports
        if (node.parent.exportKind === "type") {
          return
        }

        const exportedName = node.exported.name
        checkComponentUsage(exportedName, node)
      },

      // Handle: export function ComponentName() {}
      "ExportNamedDeclaration > FunctionDeclaration"(node) {
        // Skip type exports
        if (node.parent.exportKind === "type") {
          return
        }

        if (node.id && node.id.name) {
          checkComponentUsage(node.id.name, node.id)
        }
      },

      // Handle: export const ComponentName = () => {} or export const ComponentName = forwardRef(...)
      "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator"(node) {
        // Skip type exports
        if (node.parent.parent.exportKind === "type") {
          return
        }

        if (node.id && node.id.type === "Identifier") {
          checkComponentUsage(node.id.name, node.id)
        }
      },

      // Handle: export type { Props } - we want to skip these
      // This is handled by checking exportKind in other handlers

      // Handle: export default function ComponentName() {}
      "ExportDefaultDeclaration > FunctionDeclaration"(node) {
        if (node.id && node.id.name) {
          checkComponentUsage(node.id.name, node.id)
        }
      },

      // Handle: export default ComponentName (when ComponentName is defined elsewhere in file)
      // We skip this as it's an identifier reference, not a declaration
    }
  },
}
