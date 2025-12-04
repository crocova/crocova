"use strict"

const { getSchema } = require("@mrleebo/prisma-ast")
const { convertToESTree } = require("./prisma-ast-converter")
const { visitorKeys } = require("./prisma-visitor-keys")

/**
 * Custom ESLint parser for Prisma schema files.
 * Converts Prisma schema to ESTree-compatible format for ESLint rules.
 */
module.exports = {
  meta: {
    name: "eslint-parser-prisma",
    version: "1.0.0",
  },

  /**
   * Parse Prisma schema file for ESLint.
   * @param {string} code - The source code to parse
   * @param {object} options - Parser options
   * @returns {object} Parse result with ast, visitorKeys, and services
   */
  parseForESLint(code, _options = {}) {
    // Parse using prisma-ast
    const prismaSchema = getSchema(code)

    // Convert to ESTree-compatible AST
    const ast = convertToESTree(prismaSchema, code)

    return {
      ast,
      visitorKeys,
      services: {
        // Expose raw prisma-ast for advanced rule access
        getPrismaSchema: () => prismaSchema,
      },
      scopeManager: null,
    }
  },

  /**
   * Simple parse function (required by ESLint).
   * @param {string} code - The source code to parse
   * @param {object} options - Parser options
   * @returns {object} The AST
   */
  parse(code, _options = {}) {
    return this.parseForESLint(code, _options).ast
  },
}
