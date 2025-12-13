"use strict"

/**
 * ESLint rule to prevent using NestJS Logger and console.* methods.
 * Developers must use CrocovaLogger with dependency injection instead.
 *
 * BLOCKED:
 * - import { Logger } from "@nestjs/common"
 * - new Logger(...)
 * - console.log/warn/error/debug/info(...)
 *
 * ALLOWED:
 * - import { CrocovaLogger } from "@crocova/logger"
 * - @Inject(getLoggerToken(...)) private readonly logger: CrocovaLogger
 */

const CONSOLE_METHODS = ["log", "warn", "error", "debug", "info", "trace"]

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow NestJS Logger and console.* - use CrocovaLogger instead",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      noNestJSLoggerImport:
        "Do not import Logger from @nestjs/common. Use CrocovaLogger from @crocova/logger instead.",
      noNewLogger:
        "Do not instantiate Logger directly. Use @Inject(getLoggerToken(...)) with CrocovaLogger instead.",
      noConsole: "Do not use console.{{ method }}(). Use CrocovaLogger instead.",
    },
    schema: [],
  },

  create(context) {
    return {
      // Check import { Logger } from "@nestjs/common"
      ImportDeclaration(node) {
        const source = node.source.value

        // Only check @nestjs/common imports
        if (source !== "@nestjs/common") {
          return
        }

        // Check if Logger is being imported
        for (const specifier of node.specifiers) {
          if (
            specifier.type === "ImportSpecifier" &&
            specifier.imported &&
            specifier.imported.name === "Logger"
          ) {
            context.report({
              node: specifier,
              messageId: "noNestJSLoggerImport",
            })
          }
        }
      },

      // Check new Logger(...)
      NewExpression(node) {
        if (node.callee.type === "Identifier" && node.callee.name === "Logger") {
          context.report({
            node,
            messageId: "noNewLogger",
          })
        }
      },

      // Check console.log/warn/error/debug/info(...)
      CallExpression(node) {
        if (
          node.callee.type === "MemberExpression" &&
          node.callee.object.type === "Identifier" &&
          node.callee.object.name === "console" &&
          node.callee.property.type === "Identifier" &&
          CONSOLE_METHODS.includes(node.callee.property.name)
        ) {
          context.report({
            node,
            messageId: "noConsole",
            data: { method: node.callee.property.name },
          })
        }
      },
    }
  },
}
