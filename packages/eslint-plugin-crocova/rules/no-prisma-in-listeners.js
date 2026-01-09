"use strict"

/**
 * ESLint rule to prevent direct Prisma usage in listener files.
 * Listeners must use the repository pattern for data access.
 *
 * ALLOWED imports from @prisma/client (enums only):
 * - UserRole, UserStatus, OrganizationRole, OrganizationStatus, OrganizationPlan
 * - TeamRole, InvitationStatus, MemberStatus, AuthEventAction, OrganizationEventAction
 * - Journey enums: JourneyStatus, JourneyTriggerType, JourneyStepType, etc.
 *
 * BLOCKED:
 * - PrismaService import/injection
 * - Prisma namespace (even for type hints)
 * - All model imports (User, Account, Session, etc.)
 * - Direct usage: this.prisma.*, $transaction, $queryRaw, $executeRaw
 */

const ALLOWED_IMPORTS = [
  "UserRole",
  "UserStatus",
  "OrganizationRole",
  "OrganizationStatus",
  "OrganizationPlan",
  "TeamRole",
  "InvitationStatus",
  "MemberStatus",
  "AuthEventAction",
  "OrganizationEventAction",
  "JobPostingStatus",
  "JobPostingEventAction",
  "PreviewLayout",
  "ApplicationStatus",
  "ApplicationEventAction",
  "EmailTemplateCategory",
  "EmailTemplateStatus",
  "EmailTemplateEventAction",
  // Journey enums
  "JourneyStatus",
  "JourneyTriggerType",
  "JourneyStepType",
  "JourneyNotificationChannel",
  "NotificationTriggerCondition",
  "JourneyExecutionStatus",
  "JourneyStepExecutionStatus",
  "JourneyEventAction",
  // Scheduler enums
  "PoolSelectionMode",
  "InterviewFormat",
  "InterviewStatus",
  "ParticipantStatus",
  "ReminderType",
  "ReminderRecipientType",
  "ReminderStatus",
  "NotificationDispatchStatus",
]

const BLOCKED_METHODS = ["$transaction", "$queryRaw", "$executeRaw", "$connect", "$disconnect"]

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow direct Prisma usage in listener files - use repositories instead",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      blockedPrismaImport:
        "Import '{{ name }}' from @prisma/client is not allowed in listeners. Only enums are permitted: {{ allowed }}",
      prismaServiceImport:
        "PrismaService import is not allowed in listeners. Inject repositories instead.",
      prismaServiceInjection:
        "PrismaService injection is not allowed in listeners. Inject repositories instead.",
      directPrismaUsage:
        "Direct Prisma usage (this.prisma.*) is not allowed in listeners. Use repository methods.",
      blockedPrismaMethod:
        "Prisma method '{{ method }}' is not allowed in listeners. Move to repository.",
    },
    schema: [],
  },

  create(context) {
    const filename = context.getFilename()

    // Only apply to listener files in /listeners/ directories
    if (!filename.includes("/listeners/") || !filename.endsWith(".listener.ts")) {
      return {}
    }

    return {
      // Check import declarations
      ImportDeclaration(node) {
        const source = node.source.value

        // Block @prisma/client non-enum imports
        if (source === "@prisma/client") {
          node.specifiers.forEach((specifier) => {
            if (specifier.type === "ImportSpecifier") {
              const importedName = specifier.imported.name
              if (!ALLOWED_IMPORTS.includes(importedName)) {
                context.report({
                  node: specifier,
                  messageId: "blockedPrismaImport",
                  data: {
                    name: importedName,
                    allowed: ALLOWED_IMPORTS.join(", "),
                  },
                })
              }
            }
          })
        }

        // Block PrismaService import (various path patterns)
        if (
          source.includes("prisma.service") ||
          source.includes("prisma/prisma.service") ||
          source.endsWith("/prisma")
        ) {
          context.report({
            node,
            messageId: "prismaServiceImport",
          })
        }
      },

      // Check constructor for PrismaService injection
      MethodDefinition(node) {
        if (node.kind !== "constructor") return

        const params = node.value.params || []
        params.forEach((param) => {
          // Handle TSParameterProperty (e.g., private prisma: PrismaService)
          const typeAnnotation =
            param.parameter?.typeAnnotation?.typeAnnotation || param.typeAnnotation?.typeAnnotation

          if (typeAnnotation?.typeName?.name === "PrismaService") {
            context.report({
              node: param,
              messageId: "prismaServiceInjection",
            })
          }
        })
      },

      // Check for this.prisma.* usage and blocked methods
      MemberExpression(node) {
        // Detect this.prisma.model pattern (e.g., this.prisma.user.findMany())
        if (
          node.object.type === "MemberExpression" &&
          node.object.object.type === "ThisExpression" &&
          node.object.property.name === "prisma"
        ) {
          context.report({
            node,
            messageId: "directPrismaUsage",
          })
          return
        }

        // Detect blocked methods ($transaction, $queryRaw, $executeRaw, etc.)
        if (node.property.type === "Identifier" && BLOCKED_METHODS.includes(node.property.name)) {
          // Check if this is on a prisma-like object
          const objectName = getObjectName(node.object)
          if (
            objectName === "prisma" ||
            objectName === "this.prisma" ||
            objectName.endsWith(".prisma")
          ) {
            context.report({
              node,
              messageId: "blockedPrismaMethod",
              data: { method: node.property.name },
            })
          }
        }
      },
    }

    /**
     * Helper to get the full name of an object in a member expression
     */
    function getObjectName(node) {
      if (node.type === "Identifier") {
        return node.name
      }
      if (node.type === "ThisExpression") {
        return "this"
      }
      if (node.type === "MemberExpression") {
        const obj = getObjectName(node.object)
        const prop = node.property.name || node.property.value
        return `${obj}.${prop}`
      }
      return ""
    }
  },
}
