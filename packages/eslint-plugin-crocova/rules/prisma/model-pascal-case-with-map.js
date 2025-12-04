"use strict"

/**
 * Enforces that Prisma model names are PascalCase and have @@map("snake_case").
 *
 * VALID:
 *   model User { @@map("users") }
 *   model OrganizationMember { @@map("organization_members") }
 *
 * INVALID:
 *   model users { }                    // Not PascalCase
 *   model User { }                     // Missing @@map
 *   model organization_members { }     // snake_case model name
 */

const PASCAL_CASE_REGEX = /^[A-Z][a-zA-Z0-9]*$/

/**
 * Convert PascalCase to snake_case.
 * @param {string} str - PascalCase string
 * @returns {string} snake_case string
 */
function toSnakeCase(str) {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
    .toLowerCase()
}

/**
 * Convert snake_case to PascalCase.
 * @param {string} str - snake_case string
 * @returns {string} PascalCase string
 */
function toPascalCase(str) {
  return str
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("")
}

/**
 * Get the value from a @@map attribute.
 * @param {Array} blockAttributes - Array of block attributes
 * @returns {string|null} The map value or null
 */
function getMapValue(blockAttributes) {
  const mapAttr = blockAttributes.find((attr) => attr.name === "map")
  if (!mapAttr || !mapAttr.args || !mapAttr.args[0]) return null

  const arg = mapAttr.args[0]
  // Handle various argument formats
  if (typeof arg === "string") return arg.replace(/^["']|["']$/g, "")
  if (arg.value) return String(arg.value).replace(/^["']|["']$/g, "")
  return null
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Enforce PascalCase model names with @@map to snake_case table names",
      category: "Prisma Conventions",
      recommended: true,
    },
    messages: {
      notPascalCase: 'Model name "{{ name }}" must be PascalCase. Rename to "{{ suggested }}".',
      missingMap:
        'Model "{{ name }}" must have @@map("{{ expected }}") for the database table name.',
      wrongMapValue:
        'Model "{{ name }}" @@map value should be "{{ expected }}" but found "{{ actual }}".',
    },
    schema: [],
  },

  create(context) {
    return {
      PrismaModel(node) {
        const modelName = node.name

        // Check PascalCase
        if (!PASCAL_CASE_REGEX.test(modelName)) {
          const suggested = toPascalCase(modelName)

          context.report({
            node,
            messageId: "notPascalCase",
            data: { name: modelName, suggested },
          })
          return // Don't report map issues if name is wrong
        }

        // Check @@map exists with correct value
        const expectedTable = toSnakeCase(modelName) + "s" // Pluralize
        const actualMap = getMapValue(node.blockAttributes)

        if (!actualMap) {
          context.report({
            node,
            messageId: "missingMap",
            data: { name: modelName, expected: expectedTable },
          })
        } else {
          // Validate the map value is valid snake_case
          const isValidSnakeCase = /^[a-z][a-z0-9_]*$/.test(actualMap)
          if (!isValidSnakeCase) {
            context.report({
              node,
              messageId: "wrongMapValue",
              data: { name: modelName, expected: expectedTable, actual: actualMap },
            })
          }
        }
      },
    }
  },
}
