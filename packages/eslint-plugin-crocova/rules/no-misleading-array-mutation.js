"use strict"

const MUTATING_METHODS = ["sort", "reverse"]

const NON_MUTATING_ALTERNATIVES = {
  sort: "toSorted",
  reverse: "toReversed",
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow assigning return value of array-mutating methods",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      misleadingAssignment:
        "Assigning .{{ method }}() is misleading - it mutates the original array. " +
        "Use [...arr].{{ method }}() to create a copy, or .{{ alternative }}() (ES2023+).",
      misleadingReturn:
        "Returning .{{ method }}() directly mutates the original array. " +
        "Use [...arr].{{ method }}() to avoid mutation, or .{{ alternative }}() (ES2023+).",
    },
    schema: [
      {
        type: "object",
        properties: {
          checkReturnStatements: { type: "boolean", default: false },
        },
        additionalProperties: false,
      },
    ],
  },

  create(context) {
    const options = context.options[0] || {}
    const checkReturnStatements = options.checkReturnStatements || false

    function isSafeCopyPattern(node) {
      if (!node) return false

      // [...arr] - spread creates new array
      if (node.type === "ArrayExpression") return true

      if (node.type === "CallExpression" && node.callee.type === "MemberExpression") {
        const method = node.callee.property?.name
        // .slice(), .concat(), .map(), .filter() etc create new arrays
        const copyMethods = [
          "slice",
          "concat",
          "map",
          "filter",
          "flatMap",
          "flat",
          "toSorted",
          "toReversed",
          "toSpliced",
          "with",
        ]
        if (method && copyMethods.includes(method)) return true
      }

      // Array.from(arr)
      if (
        node.type === "CallExpression" &&
        node.callee.type === "MemberExpression" &&
        node.callee.object?.name === "Array" &&
        node.callee.property?.name === "from"
      )
        return true

      return false
    }

    return {
      CallExpression(node) {
        if (node.callee.type !== "MemberExpression") return

        const methodName = node.callee.property?.name
        if (!methodName || !MUTATING_METHODS.includes(methodName)) return

        // Skip if callee is a safe copy pattern
        if (isSafeCopyPattern(node.callee.object)) return

        const parent = node.parent

        // const sorted = arr.sort()
        if (parent.type === "VariableDeclarator") {
          context.report({
            node,
            messageId: "misleadingAssignment",
            data: { method: methodName, alternative: NON_MUTATING_ALTERNATIVES[methodName] },
          })
          return
        }

        // x = arr.sort()
        if (parent.type === "AssignmentExpression" && parent.right === node) {
          context.report({
            node,
            messageId: "misleadingAssignment",
            data: { method: methodName, alternative: NON_MUTATING_ALTERNATIVES[methodName] },
          })
          return
        }

        // return arr.sort() (optional)
        if (checkReturnStatements && parent.type === "ReturnStatement") {
          context.report({
            node,
            messageId: "misleadingReturn",
            data: { method: methodName, alternative: NON_MUTATING_ALTERNATIVES[methodName] },
          })
        }

        // () => arr.sort() (optional)
        if (
          checkReturnStatements &&
          parent.type === "ArrowFunctionExpression" &&
          parent.body === node
        ) {
          context.report({
            node,
            messageId: "misleadingReturn",
            data: { method: methodName, alternative: NON_MUTATING_ALTERNATIVES[methodName] },
          })
        }
      },
    }
  },
}
