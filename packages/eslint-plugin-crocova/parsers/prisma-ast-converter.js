"use strict"

/**
 * Converts prisma-ast schema to ESTree-compatible AST.
 *
 * Key responsibilities:
 * 1. Add required ESTree properties: range, loc, parent
 * 2. Create Program node as root
 * 3. Transform model/field/enum/attribute nodes
 * 4. Generate tokens and comments arrays
 */

/**
 * Extract location info from a prisma-ast node.
 * @param {object} node - The prisma-ast node
 * @param {string} sourceCode - The original source code
 * @returns {object} Location info with range and loc
 */
function extractLocation(node, sourceCode) {
  // prisma-ast provides location when configured with nodeTrackingLocation: "full"
  if (node.location) {
    return {
      range: [node.location.startOffset, node.location.endOffset],
      loc: {
        start: {
          line: node.location.startLine,
          column: node.location.startColumn - 1,
        },
        end: {
          line: node.location.endLine,
          column: node.location.endColumn - 1,
        },
      },
    }
  }

  // Fallback: return default location
  return {
    range: [0, sourceCode.length],
    loc: {
      start: { line: 1, column: 0 },
      end: { line: 1, column: 0 },
    },
  }
}

/**
 * Convert a field attribute (e.g., @map, @id, @default)
 */
function convertFieldAttribute(attrNode, sourceCode) {
  return {
    type: "PrismaAttribute",
    name: attrNode.name,
    args: attrNode.args || [],
    ...extractLocation(attrNode, sourceCode),
  }
}

/**
 * Convert a block attribute (e.g., @@map, @@index)
 */
function convertBlockAttribute(attrNode, sourceCode) {
  return {
    type: "PrismaBlockAttribute",
    name: attrNode.name,
    args: attrNode.args || [],
    ...extractLocation(attrNode, sourceCode),
  }
}

/**
 * Convert a field node
 */
function convertField(fieldNode, sourceCode) {
  const attributes = (fieldNode.attributes || []).map((attr) =>
    convertFieldAttribute(attr, sourceCode)
  )

  const node = {
    type: "PrismaField",
    name: fieldNode.name,
    fieldType: fieldNode.fieldType,
    isOptional: fieldNode.optional || false,
    isArray: fieldNode.array || false,
    attributes,
    ...extractLocation(fieldNode, sourceCode),
  }

  // Set parent references for attributes
  attributes.forEach((attr) => {
    attr.parent = node
  })

  return node
}

/**
 * Convert a model node
 */
function convertModel(modelNode, sourceCode) {
  const fields = []
  const blockAttributes = []

  for (const prop of modelNode.properties || []) {
    if (prop.type === "field") {
      fields.push(convertField(prop, sourceCode))
    } else if (prop.type === "attribute") {
      blockAttributes.push(convertBlockAttribute(prop, sourceCode))
    }
  }

  const node = {
    type: "PrismaModel",
    name: modelNode.name,
    fields,
    blockAttributes,
    ...extractLocation(modelNode, sourceCode),
  }

  // Set parent references
  fields.forEach((field) => {
    field.parent = node
  })
  blockAttributes.forEach((attr) => {
    attr.parent = node
  })

  return node
}

/**
 * Convert an enum value
 */
function convertEnumValue(enumValue, sourceCode) {
  return {
    type: "PrismaEnumValue",
    name: enumValue.name,
    ...extractLocation(enumValue, sourceCode),
  }
}

/**
 * Convert an enum node
 */
function convertEnum(enumNode, sourceCode) {
  const values = (enumNode.enumerators || [])
    .filter((e) => e.type === "enumerator")
    .map((e) => convertEnumValue(e, sourceCode))

  const node = {
    type: "PrismaEnum",
    name: enumNode.name,
    values,
    ...extractLocation(enumNode, sourceCode),
  }

  // Set parent references
  values.forEach((value) => {
    value.parent = node
  })

  return node
}

/**
 * Convert a generator block
 */
function convertGenerator(generatorNode, sourceCode) {
  return {
    type: "PrismaGenerator",
    name: generatorNode.name,
    assignments: generatorNode.assignments || [],
    ...extractLocation(generatorNode, sourceCode),
  }
}

/**
 * Convert a datasource block
 */
function convertDatasource(datasourceNode, sourceCode) {
  return {
    type: "PrismaDatasource",
    name: datasourceNode.name,
    assignments: datasourceNode.assignments || [],
    ...extractLocation(datasourceNode, sourceCode),
  }
}

/**
 * Main function to convert prisma-ast schema to ESTree-compatible AST.
 * @param {object} prismaSchema - The parsed schema from @mrleebo/prisma-ast
 * @param {string} sourceCode - The original source code
 * @returns {object} ESTree-compatible AST
 */
function convertToESTree(prismaSchema, sourceCode) {
  const lines = sourceCode.split("\n")
  const tokens = []
  const comments = []
  const body = []

  // Convert each top-level block
  for (const block of prismaSchema.list || []) {
    switch (block.type) {
      case "model":
        body.push(convertModel(block, sourceCode))
        break
      case "enum":
        body.push(convertEnum(block, sourceCode))
        break
      case "generator":
        body.push(convertGenerator(block, sourceCode))
        break
      case "datasource":
        body.push(convertDatasource(block, sourceCode))
        break
      case "comment":
        // Skip comments for now - they're not essential for linting
        break
    }
  }

  // Build Program node
  const program = {
    type: "Program",
    body,
    tokens,
    comments,
    range: [0, sourceCode.length],
    loc: {
      start: { line: 1, column: 0 },
      end: {
        line: lines.length,
        column: lines[lines.length - 1]?.length || 0,
      },
    },
  }

  // Set parent references for body nodes
  body.forEach((node) => {
    node.parent = program
  })

  return program
}

module.exports = { convertToESTree }
