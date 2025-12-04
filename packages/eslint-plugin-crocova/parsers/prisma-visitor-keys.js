"use strict"

/**
 * Custom visitor keys for Prisma AST nodes.
 * Tells ESLint which properties contain child nodes to traverse.
 */
const visitorKeys = {
  Program: ["body"],
  PrismaModel: ["fields", "blockAttributes"],
  PrismaField: ["attributes"],
  PrismaAttribute: [],
  PrismaBlockAttribute: [],
  PrismaEnum: ["values"],
  PrismaEnumValue: [],
  PrismaGenerator: [],
  PrismaDatasource: [],
}

module.exports = { visitorKeys }
