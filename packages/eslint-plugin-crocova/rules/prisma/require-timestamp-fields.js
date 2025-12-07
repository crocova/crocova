"use strict"

/**
 * Enforces that all Prisma models have required timestamp fields.
 *
 * REQUIRED FIELDS:
 *   createdAt  DateTime @default(now()) @map("created_at")
 *   updatedAt  DateTime @updatedAt @map("updated_at")
 *   deletedAt  DateTime? @map("deleted_at")
 *
 * No exceptions - all models must have these three fields.
 */

const REQUIRED_TIMESTAMP_FIELDS = ["createdAt", "updatedAt", "deletedAt"]

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Require all models to have createdAt, updatedAt, and deletedAt fields",
      category: "Prisma Conventions",
      recommended: true,
    },
    messages: {
      missingTimestampField:
        "Model '{{ modelName }}' is missing required timestamp field '{{ fieldName }}'.",
    },
    schema: [],
  },

  create(context) {
    return {
      PrismaModel(node) {
        const existingFieldNames = node.fields
          .filter((f) => f.type === "PrismaField")
          .map((f) => f.name)

        for (const requiredField of REQUIRED_TIMESTAMP_FIELDS) {
          if (!existingFieldNames.includes(requiredField)) {
            context.report({
              node,
              messageId: "missingTimestampField",
              data: {
                modelName: node.name,
                fieldName: requiredField,
              },
            })
          }
        }
      },
    }
  },
}
