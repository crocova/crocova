"use strict"

/**
 * Enforces that Prisma field names are camelCase with @map("snake_case").
 *
 * VALID:
 *   userId     String   @map("user_id")
 *   createdAt  DateTime @map("created_at")
 *   id         String   @id              // Single-word fields don't need @map
 *   name       String                    // Single-word fields don't need @map
 *   user       User     @relation(...)   // Relation fields don't need @map
 *
 * INVALID:
 *   user_id    String                    // Should be camelCase with @map
 *   userId     String                    // Multi-word camelCase needs @map
 */

const CAMEL_CASE_REGEX = /^[a-z][a-zA-Z0-9]*$/
const SINGLE_WORD_REGEX = /^[a-z]+$/

/**
 * Convert snake_case to camelCase.
 * @param {string} str - snake_case string
 * @returns {string} camelCase string
 */
function toCamelCase(str) {
  return str.toLowerCase().replace(/_([a-z])/g, (_, c) => c.toUpperCase())
}

/**
 * Convert camelCase to snake_case.
 * @param {string} str - camelCase string
 * @returns {string} snake_case string
 */
function toSnakeCase(str) {
  return str.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase()
}

/**
 * Get the value from a @map attribute.
 * @param {Array} attributes - Array of field attributes
 * @returns {string|null} The map value or null
 */
function getMapValue(attributes) {
  const mapAttr = attributes.find((attr) => attr.name === "map")
  if (!mapAttr || !mapAttr.args || !mapAttr.args[0]) return null

  const arg = mapAttr.args[0]
  if (typeof arg === "string") return arg.replace(/^["']|["']$/g, "")
  if (arg.value) return String(arg.value).replace(/^["']|["']$/g, "")
  return null
}

/**
 * Check if a field is a relation field.
 * Relation fields either:
 * - Have @relation attribute
 * - Have a type that is an array (e.g., TeamMember[])
 * - Have a type that starts with uppercase (references another model)
 * @param {Object} node - The field node
 * @returns {boolean}
 */
function isRelationField(node) {
  // Check for @relation attribute
  if (node.attributes && node.attributes.some((attr) => attr.name === "relation")) {
    return true
  }

  // Check if type is an array (e.g., "TeamMember[]")
  if (node.fieldType && typeof node.fieldType === "string" && node.fieldType.endsWith("[]")) {
    return true
  }

  // Check if type references another model (starts with uppercase, not a scalar type)
  const scalarTypes = [
    "String",
    "Int",
    "Float",
    "Boolean",
    "DateTime",
    "Json",
    "Bytes",
    "Decimal",
    "BigInt",
  ]
  if (node.fieldType && typeof node.fieldType === "string") {
    const baseType = node.fieldType.replace(/[\[\]\?]/g, "")
    if (/^[A-Z]/.test(baseType) && !scalarTypes.includes(baseType)) {
      return true
    }
  }

  return false
}

/**
 * Check if a field needs @map (multi-word camelCase fields).
 * @param {string} fieldName - The field name
 * @returns {boolean}
 */
function needsMapping(fieldName) {
  // Single lowercase words don't need mapping
  if (SINGLE_WORD_REGEX.test(fieldName)) return false
  // camelCase fields with uppercase letters need mapping
  return /[A-Z]/.test(fieldName)
}

/**
 * Check if the field name contains snake_case pattern.
 * @param {string} fieldName - The field name
 * @returns {boolean}
 */
function isSnakeCase(fieldName) {
  return fieldName.includes("_")
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Enforce camelCase field names with @map for snake_case columns",
      category: "Prisma Conventions",
      recommended: true,
    },
    messages: {
      notCamelCase:
        'Field name "{{ name }}" must be camelCase. Rename to "{{ suggested }}" with @map("{{ name }}").',
      missingMap: 'Field "{{ name }}" should have @map("{{ expected }}") for the database column.',
      wrongMapValue:
        'Field "{{ name }}" @map value should be "{{ expected }}" but found "{{ actual }}".',
    },
    schema: [],
  },

  create(context) {
    return {
      PrismaField(node) {
        const fieldName = node.name

        // Skip relation fields (they don't map to columns)
        if (isRelationField(node)) return

        // Check if field name is snake_case (should be camelCase)
        if (isSnakeCase(fieldName)) {
          const suggested = toCamelCase(fieldName)

          context.report({
            node,
            messageId: "notCamelCase",
            data: { name: fieldName, suggested },
          })
          return
        }

        // Check if it's valid camelCase
        if (!CAMEL_CASE_REGEX.test(fieldName)) {
          const suggested = fieldName.charAt(0).toLowerCase() + fieldName.slice(1)

          context.report({
            node,
            messageId: "notCamelCase",
            data: { name: fieldName, suggested },
          })
          return
        }

        // Check if @map is needed and present for multi-word fields
        if (needsMapping(fieldName)) {
          const expectedColumn = toSnakeCase(fieldName)
          const actualMap = getMapValue(node.attributes)

          if (!actualMap) {
            context.report({
              node,
              messageId: "missingMap",
              data: { name: fieldName, expected: expectedColumn },
            })
          } else if (actualMap !== expectedColumn) {
            context.report({
              node,
              messageId: "wrongMapValue",
              data: { name: fieldName, expected: expectedColumn, actual: actualMap },
            })
          }
        }
      },
    }
  },
}
