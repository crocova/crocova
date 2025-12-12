"use strict"

/**
 * TypeScript-based reference finder for NestJS services and repositories.
 * Uses TypeScript's type checker instead of regex for accurate method usage detection.
 */

/**
 * NestJS lifecycle hooks that should never be flagged as unused.
 * These are called by the framework, not by application code.
 */
const NESTJS_LIFECYCLE_HOOKS = new Set([
  "onModuleInit",
  "onModuleDestroy",
  "onApplicationBootstrap",
  "onApplicationShutdown",
  "beforeApplicationShutdown",
])

/**
 * Checks if a class has the @Injectable() decorator.
 * @param {Object} node - ESLint AST ClassDeclaration node
 * @returns {boolean}
 */
function hasInjectableDecorator(node) {
  if (!node.decorators || !Array.isArray(node.decorators)) {
    return false
  }

  return node.decorators.some((decorator) => {
    const expression = decorator.expression

    // Handle @Injectable() - CallExpression
    if (expression && expression.type === "CallExpression") {
      const callee = expression.callee
      return callee && callee.type === "Identifier" && callee.name === "Injectable"
    }

    // Handle @Injectable without parentheses (rare but valid)
    if (expression && expression.type === "Identifier") {
      return expression.name === "Injectable"
    }

    return false
  })
}

/**
 * Checks if a method has the @OnEvent() decorator.
 * Event handlers are called by the event emitter, not directly.
 * @param {Object} node - ESLint AST MethodDefinition node
 * @returns {boolean}
 */
function hasOnEventDecorator(node) {
  if (!node.decorators || !Array.isArray(node.decorators)) {
    return false
  }

  return node.decorators.some((decorator) => {
    const expression = decorator.expression

    if (expression && expression.type === "CallExpression") {
      const callee = expression.callee
      return callee && callee.type === "Identifier" && callee.name === "OnEvent"
    }

    return false
  })
}

/**
 * Checks if a method has the @Cron() decorator.
 * Cron handlers are called by the scheduler, not directly.
 * @param {Object} node - ESLint AST MethodDefinition node
 * @returns {boolean}
 */
function hasCronDecorator(node) {
  if (!node.decorators || !Array.isArray(node.decorators)) {
    return false
  }

  return node.decorators.some((decorator) => {
    const expression = decorator.expression

    if (expression && expression.type === "CallExpression") {
      const callee = expression.callee
      return callee && callee.type === "Identifier" && callee.name === "Cron"
    }

    return false
  })
}

/**
 * Gets the accessibility modifier of a method using TypeScript's type system.
 * @param {Object} eslintNode - ESLint AST MethodDefinition node
 * @param {Object} tsNode - TypeScript AST node
 * @returns {'public' | 'protected' | 'private'}
 */
function getMethodAccessibility(eslintNode, tsNode) {
  // Check ESLint AST first (typescript-eslint adds this)
  if (eslintNode.accessibility) {
    return eslintNode.accessibility
  }

  // Check TypeScript node modifiers
  if (tsNode && tsNode.modifiers) {
    const ts = require("typescript")

    for (const modifier of tsNode.modifiers) {
      if (modifier.kind === ts.SyntaxKind.PrivateKeyword) {
        return "private"
      }
      if (modifier.kind === ts.SyntaxKind.ProtectedKeyword) {
        return "protected"
      }
      if (modifier.kind === ts.SyntaxKind.PublicKeyword) {
        return "public"
      }
    }
  }

  // TypeScript default is public
  return "public"
}

/**
 * Compares two TypeScript symbols to check if they refer to the same declaration.
 * @param {Object} symbol1 - First TypeScript Symbol
 * @param {Object} symbol2 - Second TypeScript Symbol
 * @returns {boolean}
 */
function symbolsMatch(symbol1, symbol2) {
  if (!symbol1 || !symbol2) {
    return false
  }

  // Direct equality check
  if (symbol1 === symbol2) {
    return true
  }

  // Check if declarations match
  const decl1 = symbol1.declarations && symbol1.declarations[0]
  const decl2 = symbol2.declarations && symbol2.declarations[0]

  if (decl1 && decl2 && decl1 === decl2) {
    return true
  }

  return false
}

/**
 * Finds all call-site references to a method symbol across the TypeScript program.
 * Uses the type checker to accurately identify references.
 *
 * @param {Object} methodSymbol - TypeScript Symbol for the method
 * @param {Object} program - TypeScript Program
 * @param {Object} typeChecker - TypeScript TypeChecker
 * @param {string} declaringFileName - File where the method is declared (to exclude self-references from declaration)
 * @returns {number} - Count of call-site references
 */
function findMethodReferences(methodSymbol, program, typeChecker, declaringFileName) {
  const ts = require("typescript")

  if (!methodSymbol) {
    return 0
  }

  let referenceCount = 0
  const sourceFiles = program.getSourceFiles()

  for (const sourceFile of sourceFiles) {
    // Skip declaration files (.d.ts)
    if (sourceFile.isDeclarationFile) {
      continue
    }

    // Skip node_modules
    if (sourceFile.fileName.includes("node_modules")) {
      continue
    }

    /**
     * Recursively visit AST nodes to find method references.
     * @param {Object} node - TypeScript AST node
     */
    function visit(node) {
      // Check property access expressions: obj.method
      if (ts.isPropertyAccessExpression(node)) {
        const accessedSymbol = typeChecker.getSymbolAtLocation(node.name)

        if (symbolsMatch(accessedSymbol, methodSymbol)) {
          // Check if this is a call expression (not just property access)
          const parent = node.parent
          if (parent && ts.isCallExpression(parent) && parent.expression === node) {
            // This is an actual method call
            // Exclude the declaration itself
            const isDeclaration =
              sourceFile.fileName === declaringFileName &&
              node.name.getStart() === methodSymbol.declarations?.[0]?.name?.getStart()

            if (!isDeclaration) {
              referenceCount++
            }
          }
        }
      }

      // Also check element access expressions: obj["method"]
      if (ts.isElementAccessExpression(node)) {
        const argument = node.argumentExpression
        if (ts.isStringLiteral(argument)) {
          // Get the symbol of the accessed property
          const accessedSymbol = typeChecker.getSymbolAtLocation(node)
          if (symbolsMatch(accessedSymbol, methodSymbol)) {
            const parent = node.parent
            if (parent && ts.isCallExpression(parent) && parent.expression === node) {
              referenceCount++
            }
          }
        }
      }

      ts.forEachChild(node, visit)
    }

    visit(sourceFile)
  }

  return referenceCount
}

/**
 * Gets the TypeScript Symbol for a class method.
 * @param {Object} methodKeyNode - ESLint AST node for the method key (identifier)
 * @param {Map} esTreeNodeToTSNodeMap - Map from ESLint nodes to TypeScript nodes
 * @param {Object} typeChecker - TypeScript TypeChecker
 * @returns {Object|null} - TypeScript Symbol or null
 */
function getMethodSymbol(methodKeyNode, esTreeNodeToTSNodeMap, typeChecker) {
  const tsNode = esTreeNodeToTSNodeMap.get(methodKeyNode)
  if (!tsNode) {
    return null
  }

  return typeChecker.getSymbolAtLocation(tsNode)
}

module.exports = {
  NESTJS_LIFECYCLE_HOOKS,
  hasInjectableDecorator,
  hasOnEventDecorator,
  hasCronDecorator,
  getMethodAccessibility,
  symbolsMatch,
  findMethodReferences,
  getMethodSymbol,
}
