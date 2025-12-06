"use strict"

/**
 * ESLint rule to prevent hard deletes in the codebase.
 * Enforces soft deletes (setting deletedAt) instead of permanent deletion.
 *
 * BLOCKED methods:
 * - .delete() - Single record hard delete
 * - .deleteMany() - Bulk hard delete
 *
 * ALLOWED exceptions:
 * - Test files (for cleanup)
 * - sessions.repository.ts (ephemeral session data)
 *
 * USE INSTEAD:
 * - .update({ data: { deletedAt: new Date() } }) for single record
 * - .updateMany({ data: { deletedAt: new Date() } }) for bulk
 */

const BLOCKED_METHODS = ["delete", "deleteMany"]

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow hard deletes - use soft deletes (deletedAt) instead",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      noHardDelete:
        "Hard delete '.{{ method }}()' is not allowed. Use soft delete by updating deletedAt field instead: .update({ data: { deletedAt: new Date() } })",
    },
    schema: [],
  },

  create(context) {
    const filename = context.getFilename()

    // Allow in test files
    if (
      filename.includes("/test/") ||
      filename.includes(".spec.") ||
      filename.includes(".test.") ||
      filename.includes(".e2e-spec.")
    ) {
      return {}
    }

    // Allow in sessions repository (ephemeral session data)
    if (filename.includes("sessions.repository.ts")) {
      return {}
    }

    return {
      // Check for .delete() and .deleteMany() calls on Prisma models
      CallExpression(node) {
        if (node.callee.type !== "MemberExpression") {
          return
        }

        const methodName = node.callee.property?.name
        if (!BLOCKED_METHODS.includes(methodName)) {
          return
        }

        // Check if this is a Prisma call (this.prisma.model.delete)
        if (isPrismaDeleteCall(node.callee)) {
          context.report({
            node,
            messageId: "noHardDelete",
            data: { method: methodName },
          })
        }
      },
    }

    /**
     * Check if a MemberExpression represents a Prisma delete call.
     * Pattern: this.prisma.<model>.delete() or this.prisma.<model>.deleteMany()
     *
     * AST structure:
     * CallExpression {
     *   callee: MemberExpression {
     *     object: MemberExpression {        // this.prisma.user
     *       object: MemberExpression {      // this.prisma
     *         object: ThisExpression        // this
     *         property: Identifier "prisma"
     *       }
     *       property: Identifier "user"     // model name
     *     }
     *     property: Identifier "delete"     // method name
     *   }
     * }
     */
    function isPrismaDeleteCall(callee) {
      // callee is the MemberExpression for .delete()
      // callee.object should be the model (this.prisma.user)
      const modelAccess = callee.object

      if (!modelAccess || modelAccess.type !== "MemberExpression") {
        return false
      }

      // modelAccess.object should be this.prisma
      const prismaAccess = modelAccess.object

      if (!prismaAccess || prismaAccess.type !== "MemberExpression") {
        return false
      }

      // prismaAccess.object should be 'this'
      // prismaAccess.property should be 'prisma'
      if (
        prismaAccess.object?.type === "ThisExpression" &&
        prismaAccess.property?.name === "prisma"
      ) {
        return true
      }

      return false
    }
  },
}
