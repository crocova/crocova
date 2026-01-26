"use strict"

const fs = require("fs")
const path = require("path")

/**
 * Prisma scalar types that should not be treated as model references.
 */
const PRISMA_SCALARS = new Set([
  "String",
  "Int",
  "Float",
  "Boolean",
  "DateTime",
  "Json",
  "Bytes",
  "Decimal",
  "BigInt",
])

/**
 * Module-level cache to avoid re-scanning files for every .prisma file.
 */
let cachedUsage = null
let cachedUsageTime = null
let cachedWorkspaceRoot = null

/**
 * Find the workspace root by walking up from a file path.
 */
function findWorkspaceRoot(filename) {
  let dir = path.dirname(filename)
  while (dir !== "/" && dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))) {
      return dir
    }
    try {
      const pkgPath = path.join(dir, "package.json")
      if (fs.existsSync(pkgPath)) {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"))
        if (pkg.workspaces) return dir
      }
    } catch {
      // Continue searching up
    }
    dir = path.dirname(dir)
  }
  return null
}

/**
 * Recursively find all .ts files under a directory.
 */
function findTsFiles(dir) {
  const files = []
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        if (entry.name !== "node_modules" && entry.name !== "dist" && entry.name !== "coverage") {
          files.push(...findTsFiles(fullPath))
        }
      } else if (entry.isFile() && entry.name.endsWith(".ts")) {
        files.push(fullPath)
      }
    }
  } catch {
    // Skip unreadable directories
  }
  return files
}

/**
 * Convert PascalCase to camelCase (Prisma client convention).
 * JobPosting -> jobPosting
 */
function toCamelCase(str) {
  return str[0].toLowerCase() + str.slice(1)
}

/**
 * Scan the API codebase and return a Set of model names that are referenced.
 * Uses a combined regex to scan each file only once.
 */
function scanApiForModelUsage(workspaceRoot, modelNames) {
  // Check cache (30s TTL)
  const now = Date.now()
  if (
    cachedUsage &&
    cachedUsageTime &&
    cachedWorkspaceRoot === workspaceRoot &&
    now - cachedUsageTime < 30000
  ) {
    return cachedUsage
  }

  const usedModels = new Set()

  if (modelNames.length === 0) {
    cachedUsage = usedModels
    cachedUsageTime = now
    cachedWorkspaceRoot = workspaceRoot
    return usedModels
  }

  const apiSrcDir = path.join(workspaceRoot, "apps", "api", "src")
  if (!fs.existsSync(apiSrcDir)) {
    cachedUsage = usedModels
    cachedUsageTime = now
    cachedWorkspaceRoot = workspaceRoot
    return usedModels
  }

  // Build combined regex patterns:
  // 1. prisma.camelCase. (client access)
  // 2. Prisma.ModelName\b (type reference)
  const camelCases = modelNames.map(toCamelCase)
  const clientPattern = new RegExp(
    "prisma\\.(" +
      camelCases.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
      ")\\.",
    "g"
  )
  const typePattern = new RegExp(
    "Prisma\\.(" +
      modelNames.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
      ")\\b",
    "g"
  )

  // Reverse lookup: camelCase -> PascalCase
  const camelToPascal = new Map()
  for (const name of modelNames) {
    camelToPascal.set(toCamelCase(name), name)
  }

  const files = findTsFiles(apiSrcDir)

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, "utf-8")

      // Check client access pattern
      let match
      clientPattern.lastIndex = 0
      while ((match = clientPattern.exec(content)) !== null) {
        const pascal = camelToPascal.get(match[1])
        if (pascal) usedModels.add(pascal)
      }

      // Check type reference pattern
      typePattern.lastIndex = 0
      while ((match = typePattern.exec(content)) !== null) {
        usedModels.add(match[1])
      }
    } catch {
      // Skip unreadable files
    }
  }

  cachedUsage = usedModels
  cachedUsageTime = now
  cachedWorkspaceRoot = workspaceRoot
  return usedModels
}

/**
 * Propagate usage through model relations (transitive closure).
 * If model A is used and has a relation to model B, mark B as used.
 */
function propagateRelations(usedModels, relationGraph) {
  const queue = [...usedModels]
  const visited = new Set(usedModels)

  while (queue.length > 0) {
    const model = queue.shift()
    const relations = relationGraph.get(model)
    if (!relations) continue

    for (const related of relations) {
      if (!visited.has(related)) {
        visited.add(related)
        queue.push(related)
      }
    }
  }

  return visited
}

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow Prisma models that are not used anywhere in the API codebase",
      category: "Prisma Conventions",
      recommended: true,
    },
    messages: {
      unusedModel:
        'Model "{{ name }}" is not used anywhere in the API codebase. Remove it or add to whitelist.',
    },
    schema: [
      {
        type: "object",
        properties: {
          whitelist: {
            type: "array",
            items: { type: "string" },
            description: "Model names to ignore",
          },
        },
        additionalProperties: false,
      },
    ],
  },

  create(context) {
    const options = context.options[0] || {}
    const whitelist = new Set(options.whitelist || [])

    // Collected during AST traversal
    const models = new Map() // modelName -> AST node
    const relationGraph = new Map() // modelName -> Set<relatedModelName>

    return {
      PrismaModel(node) {
        const modelName = node.name
        models.set(modelName, node)

        // Extract relation references from field types
        const relations = new Set()
        for (const field of node.fields || []) {
          const fieldType = field.fieldType
          if (typeof fieldType === "string" && !PRISMA_SCALARS.has(fieldType)) {
            // Only track if it looks like a model reference (PascalCase, not an enum —
            // we can't distinguish enums here, but propagation only matters if the
            // referenced name is actually in the models map, checked later)
            relations.add(fieldType)
          }
        }
        relationGraph.set(modelName, relations)
      },

      "Program:exit"() {
        if (models.size === 0) return

        const filename = context.getFilename()
        const workspaceRoot = findWorkspaceRoot(filename)
        if (!workspaceRoot) return

        const modelNames = [...models.keys()]

        // Phase 1: Scan API codebase for direct usage
        const directlyUsed = scanApiForModelUsage(workspaceRoot, modelNames)

        // Phase 2: Propagate through relations
        // Filter relation graph to only include actual model names
        const filteredGraph = new Map()
        for (const [model, relations] of relationGraph) {
          const filtered = new Set()
          for (const rel of relations) {
            if (models.has(rel)) {
              filtered.add(rel)
            }
          }
          filteredGraph.set(model, filtered)
        }

        const allUsed = propagateRelations(directlyUsed, filteredGraph)

        // Phase 3: Report unused models
        for (const [modelName, node] of models) {
          if (whitelist.has(modelName)) continue
          if (allUsed.has(modelName)) continue

          context.report({
            node,
            messageId: "unusedModel",
            data: { name: modelName },
          })
        }
      },
    }
  },
}
