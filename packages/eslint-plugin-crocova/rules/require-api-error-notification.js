"use strict"

/**
 * ESLint rule to require user-facing error notifications for API client calls.
 *
 * This rule ensures that all catch blocks handling apiClient.* calls include
 * a user-facing notification (notify.error, notify.warning, showNotification, etc.)
 * instead of just logging to console.
 *
 * VALID patterns in catch blocks:
 * - notify.error("...")
 * - notify.warning("...")
 * - showNotification("error", "...")
 * - setError(...) (setting error state)
 *
 * INVALID patterns (will trigger this rule):
 * - catch block with only console.error and no notification
 */

// Notification function/method names that indicate user-facing feedback
const NOTIFICATION_PATTERNS = [
  // useNotification hook methods
  "notify",
  // Context methods
  "showNotification",
  // Error state setters (common pattern)
  "setError",
  "setErrors",
  "setErrorMessage",
  // Page state setters that indicate error handling
  "setPageState",
  "setNotFound",
  // Auth state setters (user sees logged out state as feedback)
  "setUser",
  // Data state setters (user sees empty state as feedback)
  "setJobPosting",
]

// Property access patterns that indicate notification usage
const NOTIFICATION_PROPERTIES = ["error", "warning", "success", "info"]

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Require user-facing notification for API client errors",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      missingNotification:
        "API calls must show user-facing error notifications. Add notify.error() or showNotification() in the catch block instead of only using console.error().",
      hardcodedMessage:
        'Notification messages must use translations. Use notify.error(t("key")) instead of hardcoded strings.',
    },
    schema: [],
  },

  create(context) {
    const filename = context.getFilename()

    // Only apply to TypeScript/TSX files in apps/web
    if (
      !filename.includes("apps/web") ||
      (!filename.endsWith(".ts") && !filename.endsWith(".tsx"))
    ) {
      return {}
    }

    // Skip test files
    if (
      filename.includes(".test.") ||
      filename.includes(".spec.") ||
      filename.includes("__tests__")
    ) {
      return {}
    }

    /**
     * Check if a node is an apiClient method call
     */
    function isApiClientCall(node) {
      if (node.type === "CallExpression" && node.callee.type === "MemberExpression") {
        const callee = node.callee
        if (callee.object.type === "Identifier" && callee.object.name === "apiClient") {
          return true
        }
      }
      return false
    }

    /**
     * Check if a node is an await of an apiClient call
     */
    function isAwaitApiClientCall(node) {
      if (node.type === "AwaitExpression" && node.argument) {
        return isApiClientCall(node.argument)
      }
      return false
    }

    /**
     * Check if a node is a notification call
     */
    function isNotificationCall(node) {
      if (node.type !== "CallExpression") {
        return false
      }

      const callee = node.callee

      // Pattern 1: notify.error(), notify.warning(), etc.
      if (callee.type === "MemberExpression") {
        const objectName = callee.object.type === "Identifier" ? callee.object.name : ""
        const propertyName = callee.property.type === "Identifier" ? callee.property.name : ""

        // Check for notify.error, notify.warning, etc.
        if (
          NOTIFICATION_PATTERNS.includes(objectName) &&
          NOTIFICATION_PROPERTIES.includes(propertyName)
        ) {
          return true
        }

        // Check for showNotification call
        if (propertyName === "showNotification") {
          return true
        }
      }

      // Pattern 2: Direct function call like setError(...), setErrors(...)
      if (callee.type === "Identifier") {
        if (NOTIFICATION_PATTERNS.includes(callee.name)) {
          return true
        }
        // showNotification direct call
        if (callee.name === "showNotification") {
          return true
        }
      }

      return false
    }

    /**
     * Check if a notification call uses a hardcoded string instead of translation
     * Returns true if the first argument is a string literal or template literal
     */
    function hasHardcodedMessage(node) {
      if (node.type !== "CallExpression") {
        return false
      }

      const callee = node.callee

      // Only check notify.error, notify.warning, etc. calls
      if (callee.type === "MemberExpression") {
        const objectName = callee.object.type === "Identifier" ? callee.object.name : ""
        const propertyName = callee.property.type === "Identifier" ? callee.property.name : ""

        // Check for notify.error, notify.warning, etc.
        if (objectName === "notify" && NOTIFICATION_PROPERTIES.includes(propertyName)) {
          const firstArg = node.arguments?.[0]
          if (!firstArg) return false

          // String literal = hardcoded
          if (firstArg.type === "Literal" && typeof firstArg.value === "string") {
            return true
          }

          // Template literal = hardcoded
          if (firstArg.type === "TemplateLiteral") {
            return true
          }
        }
      }

      return false
    }

    /**
     * Find all hardcoded notification calls in a catch block
     */
    function findHardcodedNotificationCalls(catchBody) {
      const hardcodedCalls = []

      function visit(node) {
        if (!node) return

        if (hasHardcodedMessage(node)) {
          hardcodedCalls.push(node)
        }

        // Check nested structures
        if (Array.isArray(node)) {
          node.forEach(visit)
        } else if (typeof node === "object") {
          const visitableKeys = [
            "body",
            "expression",
            "argument",
            "arguments",
            "declarations",
            "init",
            "consequent",
            "alternate",
            "left",
            "right",
            "callee",
          ]

          for (const key of visitableKeys) {
            if (node[key]) {
              visit(node[key])
            }
          }
        }
      }

      visit(catchBody.body)
      return hardcodedCalls
    }

    /**
     * Check if the try block contains an apiClient call
     */
    function tryBlockHasApiClientCall(tryBlock) {
      let found = false

      // Use a simple visitor pattern on the statements
      function visit(node) {
        if (!node || found) return

        if (isApiClientCall(node) || isAwaitApiClientCall(node)) {
          found = true
          return
        }

        // Check nested structures
        if (Array.isArray(node)) {
          node.forEach(visit)
        } else if (typeof node === "object") {
          // Only visit specific child properties to avoid infinite loops
          const visitableKeys = [
            "body",
            "expression",
            "argument",
            "arguments",
            "declarations",
            "init",
            "consequent",
            "alternate",
            "left",
            "right",
            "callee",
            "object",
            "property",
          ]

          for (const key of visitableKeys) {
            if (node[key]) {
              visit(node[key])
            }
          }
        }
      }

      visit(tryBlock.body)
      return found
    }

    /**
     * Check if the catch block contains a notification call
     */
    function catchBlockHasNotificationCall(catchBody) {
      let found = false

      function visit(node) {
        if (!node || found) return

        if (isNotificationCall(node)) {
          found = true
          return
        }

        // Check nested structures
        if (Array.isArray(node)) {
          node.forEach(visit)
        } else if (typeof node === "object") {
          // Only visit specific child properties to avoid infinite loops
          const visitableKeys = [
            "body",
            "expression",
            "argument",
            "arguments",
            "declarations",
            "init",
            "consequent",
            "alternate",
            "left",
            "right",
            "callee",
          ]

          for (const key of visitableKeys) {
            if (node[key]) {
              visit(node[key])
            }
          }
        }
      }

      visit(catchBody.body)
      return found
    }

    return {
      TryStatement(node) {
        // Check if the try block contains apiClient calls
        if (!tryBlockHasApiClientCall(node.block)) {
          return
        }

        // Check if there's a catch clause
        if (!node.handler) {
          return
        }

        // Check if the catch block contains a notification call
        if (!catchBlockHasNotificationCall(node.handler.body)) {
          context.report({
            node: node.handler,
            messageId: "missingNotification",
          })
          return
        }

        // Check for hardcoded notification messages
        const hardcodedCalls = findHardcodedNotificationCalls(node.handler.body)
        for (const callNode of hardcodedCalls) {
          context.report({
            node: callNode,
            messageId: "hardcodedMessage",
          })
        }
      },
    }
  },
}
