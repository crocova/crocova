"use strict"

/**
 * ESLint rule to prevent nested ternary expressions in the same JSX expression container.
 *
 * Nested ternaries are hard to read. When used in JSX for conditional rendering,
 * they should be refactored into a helper function with if/else statements.
 *
 * EXCEPTION: Ternaries in SEPARATE JSX expression containers are allowed.
 * This supports common React patterns like conditional props.
 *
 * BAD (same container - nested ternaries):
 *   {condition1 ? <A /> : condition2 ? <B /> : <C />}
 *
 * GOOD (separate containers - each ternary in its own {...}):
 *   {isLoading ? (
 *     <Loader />
 *   ) : (
 *     <Panel label={isEditing ? 'Open' : 'Closed'}>
 *       <Content />
 *     </Panel>
 *   )}
 *
 * GOOD (helper function):
 *   function renderContent() {
 *     if (condition1) return <A />;
 *     if (condition2) return <B />;
 *     return <C />;
 *   }
 *   {renderContent()}
 */

/**
 * Check if a node is inside a JSX expression container
 */
function getJsxExpressionContainer(node) {
  let current = node.parent
  while (current) {
    if (current.type === "JSXExpressionContainer") {
      return current
    }
    // Stop if we hit a function or class boundary
    if (
      current.type === "FunctionDeclaration" ||
      current.type === "FunctionExpression" ||
      current.type === "ArrowFunctionExpression" ||
      current.type === "ClassDeclaration"
    ) {
      return null
    }
    current = current.parent
  }
  return null
}

/**
 * Check if the inner ternary is in a DIFFERENT JSX expression container
 * (i.e., separated by JSX element boundaries)
 */
function isInDifferentJsxContainer(outerTernary, innerTernary) {
  const outerContainer = getJsxExpressionContainer(outerTernary)
  const innerContainer = getJsxExpressionContainer(innerTernary)

  // If either is not in a JSX container, they're in the same "container" (non-JSX)
  if (!outerContainer || !innerContainer) {
    return false
  }

  // Check if the inner container is a DIFFERENT container than the outer one
  // This means there's a JSX element boundary between them
  return outerContainer !== innerContainer
}

/**
 * Find all nested ConditionalExpressions within a node
 */
function findNestedTernaries(node, outerTernary, results = []) {
  if (!node || typeof node !== "object") return results

  if (node.type === "ConditionalExpression" && node !== outerTernary) {
    // Found a nested ternary - check if it's in the same container
    if (!isInDifferentJsxContainer(outerTernary, node)) {
      results.push(node)
    }
    // Don't recurse into nested ternaries - we'll report the outer one
    return results
  }

  // Skip JSXExpressionContainers - ternaries inside them are in a "different" container
  if (node.type === "JSXExpressionContainer") {
    return results
  }

  // Recurse into child nodes
  for (const key of Object.keys(node)) {
    if (key === "parent" || key === "range" || key === "loc") continue
    const child = node[key]
    if (Array.isArray(child)) {
      for (const item of child) {
        findNestedTernaries(item, outerTernary, results)
      }
    } else if (child && typeof child === "object" && child.type) {
      findNestedTernaries(child, outerTernary, results)
    }
  }

  return results
}

module.exports = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow nested ternary expressions in the same JSX expression container",
      category: "Best Practices",
      recommended: true,
    },
    fixable: null,
    messages: {
      noNestedTernary:
        "Nested ternary in JSX expression. Extract into a helper function with if/else for better readability.",
    },
    schema: [],
  },

  create(context) {
    // Track ternaries we've already reported to avoid duplicate reports
    const reportedTernaries = new Set()

    return {
      ConditionalExpression(node) {
        // Skip if we've already reported this ternary as part of a parent
        if (reportedTernaries.has(node)) return

        // Only check ternaries that are inside JSX
        const container = getJsxExpressionContainer(node)
        if (!container) return

        // Check for nested ternaries in the consequent and alternate
        const nestedInConsequent = findNestedTernaries(node.consequent, node)
        const nestedInAlternate = findNestedTernaries(node.alternate, node)
        const allNested = [...nestedInConsequent, ...nestedInAlternate]

        if (allNested.length > 0) {
          // Mark all nested ternaries as reported to avoid duplicate reports
          for (const nested of allNested) {
            reportedTernaries.add(nested)
          }

          context.report({
            node,
            messageId: "noNestedTernary",
          })
        }
      },
    }
  },
}
