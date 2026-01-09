"use strict"

/**
 * ESLint rule to require localeCompare when sorting arrays that may contain strings.
 *
 * JavaScript's default .sort() converts elements to strings and compares
 * UTF-16 code unit values, which produces incorrect results for:
 * - Non-ASCII characters (é, ñ, ü, etc.)
 * - Different locales
 * - Case sensitivity edge cases
 *
 * BAD:
 *   names.sort()
 *   [...items].sort()
 *   items.sort((a, b) => a > b ? 1 : -1)
 *
 * GOOD:
 *   names.sort((a, b) => a.localeCompare(b))
 *   items.sort((a, b) => a.name.localeCompare(b.name))
 *   numbers.sort((a, b) => a - b)  // numeric sort is fine
 */

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Require localeCompare when sorting arrays for reliable string sorting",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      missingComparator:
        "Provide a compare function for .sort(). For strings: .sort((a, b) => a.localeCompare(b)). For numbers: .sort((a, b) => a - b). Default .sort() uses UTF-16 code points which may produce incorrect results for non-ASCII characters.",
      useLocaleCompare:
        "Use localeCompare for string sorting: .sort((a, b) => a.localeCompare(b)). Comparison operators (>, <) produce incorrect results for non-ASCII characters.",
    },
    schema: [],
  },

  create(context) {
    return {
      CallExpression(node) {
        // Check if it's a .sort() call
        if (node.callee.type !== "MemberExpression" || node.callee.property?.name !== "sort") {
          return
        }

        // If sort() has no arguments, it's using default behavior (string coercion + UTF-16)
        if (node.arguments.length === 0) {
          context.report({
            node,
            messageId: "missingComparator",
          })
          return
        }

        // Check if the callback is a valid comparator
        const callback = node.arguments[0]
        if (callback.type === "ArrowFunctionExpression" || callback.type === "FunctionExpression") {
          const body = callback.body

          // If callback uses localeCompare, it's fine
          if (containsLocaleCompare(body)) {
            return
          }

          // If callback uses numeric subtraction (a - b), it's fine for numbers
          if (isNumericSubtraction(body)) {
            return
          }

          // If callback uses comparison operators (>, <, >=, <=), flag it for strings
          if (containsComparisonOperators(body)) {
            context.report({
              node,
              messageId: "useLocaleCompare",
            })
          }
        }
      },
    }

    /**
     * Check if the AST node contains a localeCompare call
     */
    function containsLocaleCompare(node) {
      if (!node) return false

      if (node.type === "CallExpression") {
        if (node.callee?.property?.name === "localeCompare") {
          return true
        }
        // Check arguments too
        if (node.arguments?.some(containsLocaleCompare)) {
          return true
        }
      }

      // Recursively check common patterns
      if (node.type === "BinaryExpression") {
        return containsLocaleCompare(node.left) || containsLocaleCompare(node.right)
      }

      if (node.type === "ConditionalExpression") {
        return (
          containsLocaleCompare(node.test) ||
          containsLocaleCompare(node.consequent) ||
          containsLocaleCompare(node.alternate)
        )
      }

      if (node.type === "LogicalExpression") {
        return containsLocaleCompare(node.left) || containsLocaleCompare(node.right)
      }

      if (node.type === "BlockStatement") {
        return node.body.some((stmt) => containsLocaleCompare(stmt))
      }

      if (node.type === "ReturnStatement") {
        return containsLocaleCompare(node.argument)
      }

      if (node.type === "UnaryExpression") {
        return containsLocaleCompare(node.argument)
      }

      return false
    }

    /**
     * Check if the expression is a simple numeric subtraction (a - b)
     * This is the correct pattern for sorting numbers
     */
    function isNumericSubtraction(node) {
      if (!node) return false

      // Direct subtraction: (a, b) => a - b
      if (node.type === "BinaryExpression" && node.operator === "-") {
        return true
      }

      // Property subtraction: (a, b) => a.value - b.value
      if (node.type === "BinaryExpression" && node.operator === "-") {
        return true
      }

      // Block statement with return
      if (node.type === "BlockStatement") {
        const returnStmt = node.body.find((s) => s.type === "ReturnStatement")
        if (returnStmt) {
          return isNumericSubtraction(returnStmt.argument)
        }
      }

      return false
    }

    /**
     * Check if the expression uses comparison operators (>, <, >=, <=)
     * These are problematic for string sorting
     */
    function containsComparisonOperators(node) {
      if (!node) return false

      const comparisonOps = [">", "<", ">=", "<="]

      if (node.type === "BinaryExpression" && comparisonOps.includes(node.operator)) {
        return true
      }

      if (node.type === "ConditionalExpression") {
        return (
          containsComparisonOperators(node.test) ||
          containsComparisonOperators(node.consequent) ||
          containsComparisonOperators(node.alternate)
        )
      }

      if (node.type === "LogicalExpression") {
        return containsComparisonOperators(node.left) || containsComparisonOperators(node.right)
      }

      if (node.type === "BlockStatement") {
        return node.body.some((stmt) => containsComparisonOperators(stmt))
      }

      if (node.type === "ReturnStatement") {
        return containsComparisonOperators(node.argument)
      }

      if (node.type === "IfStatement") {
        return (
          containsComparisonOperators(node.test) ||
          containsComparisonOperators(node.consequent) ||
          containsComparisonOperators(node.alternate)
        )
      }

      return false
    }
  },
}
