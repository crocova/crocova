"use strict"

/**
 * ESLint rule to prevent nested ternary expressions in non-JSX code.
 *
 * Nested ternaries are hard to read and make the order of operations complex.
 * They should be refactored into if/else statements for better readability.
 *
 * EXCEPTION: Ternaries in JSX contexts are allowed, as they are commonly used
 * for conditional rendering and conditional attributes.
 *
 * BAD (non-JSX - will be flagged):
 *   const status = job.isRunning() ? "Running" : job.hasErrors() ? "Failed" : "Succeeded"
 *
 * GOOD (refactored):
 *   function getReadableStatus(job) {
 *     if (job.isRunning()) return "Running"
 *     return job.hasErrors() ? "Failed" : "Succeeded"
 *   }
 *
 * ALLOWED (JSX context):
 *   {isLoading ? (
 *     <Loader active />
 *   ) : (
 *     <Panel label={isEditing ? 'Open' : 'Closed'}>
 *       <Content />
 *     </Panel>
 *   )}
 */

/**
 * Check if a node is inside a JSX context.
 * Returns true if we find JSXElement, JSXFragment, or JSXExpressionContainer
 * before hitting a function/class boundary.
 */
function isInsideJsxContext(node) {
  let current = node.parent
  while (current) {
    // If we hit a JSX context, return true
    if (
      current.type === "JSXElement" ||
      current.type === "JSXFragment" ||
      current.type === "JSXExpressionContainer"
    ) {
      return true
    }
    // Stop at function or class boundaries
    if (
      current.type === "FunctionDeclaration" ||
      current.type === "FunctionExpression" ||
      current.type === "ArrowFunctionExpression" ||
      current.type === "ClassDeclaration" ||
      current.type === "ClassExpression"
    ) {
      return false
    }
    current = current.parent
  }
  return false
}

/**
 * Find the parent ConditionalExpression of a node, if any.
 */
function findParentTernary(node) {
  let current = node.parent
  while (current) {
    if (current.type === "ConditionalExpression") {
      return current
    }
    // Stop at statement boundaries to avoid false positives
    if (
      current.type === "VariableDeclaration" ||
      current.type === "ExpressionStatement" ||
      current.type === "ReturnStatement" ||
      current.type === "IfStatement" ||
      current.type === "FunctionDeclaration" ||
      current.type === "FunctionExpression" ||
      current.type === "ArrowFunctionExpression" ||
      current.type === "ClassDeclaration" ||
      current.type === "ClassExpression"
    ) {
      return null
    }
    current = current.parent
  }
  return null
}

module.exports = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow nested ternary expressions in non-JSX code",
      category: "Best Practices",
      recommended: true,
    },
    fixable: null,
    messages: {
      noNestedTernary:
        "Nested ternary expressions are hard to read. Use if/else statements instead.",
    },
    schema: [],
  },

  create(context) {
    // Track ternaries we've already reported to avoid duplicate reports
    const reportedTernaries = new Set()

    return {
      ConditionalExpression(node) {
        // Skip if we've already reported this ternary
        if (reportedTernaries.has(node)) return

        // Check if this ternary is nested inside another ternary
        const parentTernary = findParentTernary(node)
        if (!parentTernary) return // Not nested, OK

        // Check if the parent ternary is inside a JSX context
        if (isInsideJsxContext(parentTernary)) return // Allow in JSX

        // Mark this node as reported to avoid duplicates
        reportedTernaries.add(node)

        context.report({
          node,
          messageId: "noNestedTernary",
        })
      },
    }
  },
}
