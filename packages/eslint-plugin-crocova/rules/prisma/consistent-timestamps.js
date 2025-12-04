"use strict"

/**
 * Enforces consistent timestamp field naming and mapping in Prisma models.
 *
 * VALID:
 *   createdAt  DateTime @default(now()) @map("created_at")
 *   updatedAt  DateTime @updatedAt @map("updated_at")
 *   deletedAt  DateTime? @map("deleted_at")
 *
 * INVALID:
 *   created_at DateTime @default(now())    // Should be camelCase
 *   createdAt  DateTime @default(now())    // Missing @map
 *   createDate DateTime @default(now())    // Non-standard name
 */

const TIMESTAMP_PATTERNS = {
  createdAt: {
    snakeCase: "created_at",
    requiredAttributes: ["default"],
    invalidNames: ["created_at", "createDate", "createdDate", "create_date"],
  },
  updatedAt: {
    snakeCase: "updated_at",
    requiredAttributes: ["updatedAt"],
    invalidNames: [
      "updated_at",
      "updateDate",
      "updatedDate",
      "update_date",
      "modifiedAt",
      "modified_at",
    ],
  },
  deletedAt: {
    snakeCase: "deleted_at",
    requiredAttributes: [], // Optional, for soft deletes
    invalidNames: [
      "deleted_at",
      "deleteDate",
      "deletedDate",
      "delete_date",
      "removedAt",
      "removed_at",
    ],
  },
  joinedAt: {
    snakeCase: "joined_at",
    requiredAttributes: [],
    invalidNames: ["joined_at", "joinDate", "joinedDate", "join_date"],
  },
  expiresAt: {
    snakeCase: "expires_at",
    requiredAttributes: [],
    invalidNames: ["expires_at", "expiresDate", "expire_at", "expireDate"],
  },
  acceptedAt: {
    snakeCase: "accepted_at",
    requiredAttributes: [],
    invalidNames: ["accepted_at", "acceptDate", "acceptedDate", "accept_date"],
  },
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
 * Check if field has a specific attribute.
 * @param {Array} attributes - Array of field attributes
 * @param {string} name - Attribute name to find
 * @returns {boolean}
 */
function hasAttribute(attributes, name) {
  return attributes.some((attr) => attr.name === name)
}

/**
 * Check if field type is DateTime.
 * @param {string} fieldType - The field type
 * @returns {boolean}
 */
function isTimestampType(fieldType) {
  return fieldType === "DateTime"
}

/**
 * Find matching timestamp pattern for a field name.
 * @param {string} fieldName - The field name
 * @returns {object|null} Match info or null
 */
function findMatchingTimestampPattern(fieldName) {
  // Direct match
  if (TIMESTAMP_PATTERNS[fieldName]) {
    return { correct: fieldName, pattern: TIMESTAMP_PATTERNS[fieldName] }
  }

  // Check if it's an invalid variant
  for (const [correctName, pattern] of Object.entries(TIMESTAMP_PATTERNS)) {
    if (pattern.invalidNames.includes(fieldName)) {
      return { correct: correctName, pattern, isInvalidVariant: true }
    }
  }

  return null
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Enforce consistent timestamp field naming pattern",
      category: "Prisma Conventions",
      recommended: true,
    },
    messages: {
      invalidTimestampName:
        'Timestamp field "{{ name }}" should be named "{{ correct }}" with @map("{{ snakeCase }}").',
      missingTimestampMap: 'Timestamp field "{{ name }}" must have @map("{{ expected }}").',
      missingRequiredAttribute:
        'Timestamp field "{{ name }}" should have @{{ attribute }} attribute.',
    },
    schema: [],
  },

  create(context) {
    return {
      PrismaField(node) {
        const fieldName = node.name
        const fieldType = node.fieldType

        // Only check DateTime fields
        if (!isTimestampType(fieldType)) return

        const match = findMatchingTimestampPattern(fieldName)
        if (!match) return // Not a recognized timestamp field

        const { correct, pattern, isInvalidVariant } = match

        // Report invalid variant names
        if (isInvalidVariant) {
          context.report({
            node,
            messageId: "invalidTimestampName",
            data: { name: fieldName, correct, snakeCase: pattern.snakeCase },
          })
          return // Don't check other issues if name is wrong
        }

        // Check @map attribute
        const actualMap = getMapValue(node.attributes)
        if (!actualMap) {
          context.report({
            node,
            messageId: "missingTimestampMap",
            data: { name: fieldName, expected: pattern.snakeCase },
          })
        } else if (actualMap !== pattern.snakeCase) {
          context.report({
            node,
            messageId: "missingTimestampMap",
            data: { name: fieldName, expected: pattern.snakeCase },
          })
        }

        // Check required attributes (e.g., @default for createdAt, @updatedAt for updatedAt)
        for (const requiredAttr of pattern.requiredAttributes) {
          if (!hasAttribute(node.attributes, requiredAttr)) {
            context.report({
              node,
              messageId: "missingRequiredAttribute",
              data: { name: fieldName, attribute: requiredAttr },
            })
          }
        }
      },
    }
  },
}
