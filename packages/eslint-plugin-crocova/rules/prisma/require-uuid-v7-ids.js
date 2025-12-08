"use strict"

/**
 * Prisma ESLint rule to enforce UUID v7 ID generation.
 *
 * REQUIRED (on String @id fields):
 * - @default(uuid(7))
 *
 * BLOCKED (on id fields):
 * - @default(cuid())
 * - @default(uuid()) without version argument
 * - @default(nanoid())
 * - @default(autoincrement()) on @id fields
 * - No @default on String @id fields
 *
 * This rule ensures all entity IDs are generated using Prisma's native UUID v7
 * database-level generation.
 */

/**
 * Get the @default attribute and its raw value.
 * @param {Array} attributes - Array of field attributes
 * @returns {Object|null} The default attribute info or null
 */
function getDefaultInfo(attributes) {
  const defaultAttr = attributes.find((attr) => attr.name === "default")
  if (!defaultAttr || !defaultAttr.args || !defaultAttr.args[0]) return null

  const arg = defaultAttr.args[0]

  // Handle function calls like uuid(7), cuid(), etc.
  if (arg.type === "function" || arg.function) {
    const funcName = arg.function || arg.name || ""
    const funcArgs = arg.args || []
    return {
      function: funcName,
      args: funcArgs,
      raw: defaultAttr.raw || `${funcName}(${funcArgs.join(", ")})`,
    }
  }

  // Handle string values
  if (typeof arg === "string") return { raw: arg }
  if (arg.value) return { raw: String(arg.value) }

  return null
}

/**
 * Check if field is an @id field.
 * @param {Array} attributes - Array of field attributes
 * @returns {boolean}
 */
function hasIdAttribute(attributes) {
  return attributes.some((attr) => attr.name === "id")
}

/**
 * Check if field has @default attribute.
 * @param {Array} attributes - Array of field attributes
 * @returns {boolean}
 */
function hasDefaultAttribute(attributes) {
  return attributes.some((attr) => attr.name === "default")
}

/**
 * Check if the default is uuid(7).
 * @param {Object} defaultInfo - The default info object
 * @returns {boolean}
 */
function isUuidV7Default(defaultInfo) {
  if (!defaultInfo || !defaultInfo.function) return false

  const funcName = String(defaultInfo.function).replace(/[()]/g, "")
  if (funcName !== "uuid") return false

  // Check for version argument of 7
  const args = defaultInfo.args || []
  if (args.length === 1) {
    const versionArg = args[0]
    // Handle both numeric and string representations
    if (versionArg === 7 || versionArg === "7" || (versionArg && versionArg.value === 7)) {
      return true
    }
  }

  return false
}

// Blocked default functions for ID fields (not uuid(7))
const BLOCKED_ID_DEFAULTS = ["cuid", "nanoid"]

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Enforce UUID v7 ID generation with @default(uuid(7)) on String @id fields",
      category: "Prisma Conventions",
      recommended: true,
    },
    messages: {
      missingUuidV7Default:
        'ID field "{{ name }}" must have @default(uuid(7)) for UUID v7 generation.',
      blockedIdDefault:
        'ID field "{{ name }}" must not use @default({{ default }}()). Use @default(uuid(7)) instead.',
      blockedUuidWithoutVersion:
        'ID field "{{ name }}" must use @default(uuid(7)), not @default(uuid()). The version 7 argument is required.',
      blockedAutoincrementId:
        'ID field "{{ name }}" must not use @default(autoincrement()). Use String type with @default(uuid(7)) instead.',
    },
    schema: [],
  },

  create(context) {
    return {
      PrismaField(node) {
        const fieldName = node.name
        const fieldType = node.fieldType
        const attributes = node.attributes || []

        // Only check @id fields
        if (!hasIdAttribute(attributes)) return

        // Check if field has @default
        if (!hasDefaultAttribute(attributes)) {
          // String @id fields MUST have @default(uuid(7))
          if (fieldType === "String") {
            context.report({
              node,
              messageId: "missingUuidV7Default",
              data: { name: fieldName },
            })
          }
          return
        }

        const defaultInfo = getDefaultInfo(attributes)
        if (!defaultInfo) return

        // Check if it's the correct uuid(7) default
        if (isUuidV7Default(defaultInfo)) {
          return // Valid - uuid(7)
        }

        // Get the function name from the default value
        let defaultFunc = ""
        if (defaultInfo.function) {
          defaultFunc = String(defaultInfo.function).replace(/[()]/g, "")
        }

        // Block uuid() without version (must be uuid(7))
        if (defaultFunc === "uuid") {
          context.report({
            node,
            messageId: "blockedUuidWithoutVersion",
            data: { name: fieldName },
          })
          return
        }

        // Block cuid(), nanoid()
        if (BLOCKED_ID_DEFAULTS.includes(defaultFunc)) {
          context.report({
            node,
            messageId: "blockedIdDefault",
            data: { name: fieldName, default: defaultFunc },
          })
          return
        }

        // Block autoincrement() on @id fields
        if (defaultFunc === "autoincrement") {
          context.report({
            node,
            messageId: "blockedAutoincrementId",
            data: { name: fieldName },
          })
        }
      },
    }
  },
}
