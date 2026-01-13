"use strict"

const fs = require("fs")
const path = require("path")

/**
 * Cache for component imports found in the codebase
 * Format: Map<componentName, Set<importingFilePath>>
 */
let cachedImports = null
let cachedImportsTime = null
let cachedWorkspaceRoot = null

/**
 * Directories to scan for imports
 */
const SCAN_DIRS = ["app", "components", "hooks", "lib", "contexts"]

/**
 * Directories to ignore when scanning
 */
const IGNORE_DIRS = ["node_modules", ".next", "dist", "coverage", ".turbo"]

/**
 * Find the workspace root by looking for pnpm-workspace.yaml
 */
function findWorkspaceRoot(filename) {
  let dir = path.dirname(filename)
  while (dir !== "/" && dir !== path.dirname(dir)) {
    const pnpmPath = path.join(dir, "pnpm-workspace.yaml")
    if (fs.existsSync(pnpmPath)) {
      return dir
    }
    dir = path.dirname(dir)
  }
  return null
}

/**
 * Recursively find all files with given extensions
 */
function findFilesRecursively(dir, extensions, ignoreDirs) {
  const files = []

  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)

      if (entry.isDirectory()) {
        if (!ignoreDirs.includes(entry.name)) {
          files.push(...findFilesRecursively(fullPath, extensions, ignoreDirs))
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name)
        if (extensions.includes(ext)) {
          files.push(fullPath)
        }
      }
    }
  } catch {
    // Skip directories that can't be read
  }

  return files
}

/**
 * Check if an import path looks like a ui-v3 component import
 * Matches:
 * - Absolute paths: @/components/ui-v3/..., ../components/ui-v3/...
 * - Relative paths within ui-v3: ../atoms/..., ./button, ../../molecules/...
 */
function isUIComponentImportPath(importPath) {
  // Match absolute paths with ui-v3
  if (importPath.includes("ui-v3")) {
    return true
  }

  // Match relative paths to atomic design folders
  // e.g., ../atoms/button, ./molecules/card, ../../organisms/data-table
  const atomicFolderPattern =
    /^\.\.?\/(?:\.\.\/)*(?:atoms|molecules|organisms|templates|pages)(?:\/|$)/
  if (atomicFolderPattern.test(importPath)) {
    return true
  }

  // Match simple relative paths that could be sibling or parent component imports
  // e.g., ./button (within atoms folder), ../badge (from __tests__ to parent)
  // ../data-table-pagination (sibling in organism folder)
  if (/^\.\.?\/[\w-]+$/.test(importPath)) {
    return true
  }

  return false
}

/**
 * Parse import specifiers and add component names to the set
 */
function parseImportSpecifiers(specifiersStr, imports) {
  const specifiers = specifiersStr.split(",")
  for (const specifier of specifiers) {
    let trimmed = specifier.trim()
    if (!trimmed) continue

    // Remove "type " prefix if present
    trimmed = trimmed.replace(/^type\s+/, "")

    // Handle "ComponentName as Alias" - we want ComponentName
    const asMatch = trimmed.match(/^(\w+)\s+as\s+\w+$/)
    if (asMatch) {
      imports.add(asMatch[1])
    } else if (/^\w+$/.test(trimmed)) {
      imports.add(trimmed)
    }
  }
}

/**
 * Extract imported component names from a file's content
 * Returns a Set of component names imported from ui-v3
 */
function extractUIComponentImports(content) {
  const imports = new Set()

  // Pattern 1: Named imports
  // import { Button, Input } from "@/components/ui-v3/atoms/button"
  // import { Button } from "../atoms/button"
  // import { DataTable } from "./data-table"
  const namedImportRegex = /import\s*\{([^}]+)\}\s*from\s*["']([^"']+)["']/g

  let match
  while ((match = namedImportRegex.exec(content)) !== null) {
    const importSpecifiers = match[1]
    const importPath = match[2]

    if (isUIComponentImportPath(importPath)) {
      parseImportSpecifiers(importSpecifiers, imports)
    }
  }

  // Pattern 2: Default imports
  // import Button from "@/components/ui-v3/atoms/button"
  // import DataTable from "../organisms/data-table"
  const defaultImportRegex = /import\s+(\w+)\s+from\s*["']([^"']+)["']/g

  while ((match = defaultImportRegex.exec(content)) !== null) {
    const componentName = match[1]
    const importPath = match[2]

    // Skip if it looks like a type import
    if (!componentName.startsWith("type ") && isUIComponentImportPath(importPath)) {
      imports.add(componentName)
    }
  }

  // Pattern 3: Type imports
  // import type { ButtonProps } from "@/components/ui-v3/atoms/button"
  const typeImportRegex = /import\s+type\s*\{([^}]+)\}\s*from\s*["']([^"']+)["']/g

  while ((match = typeImportRegex.exec(content)) !== null) {
    const importSpecifiers = match[1]
    const importPath = match[2]

    if (isUIComponentImportPath(importPath)) {
      parseImportSpecifiers(importSpecifiers, imports)
    }
  }

  return imports
}

/**
 * Find all UI component imports across the apps/web directory
 * Returns a Map<componentName, Set<importingFilePath>>
 */
function findComponentImports(workspaceRoot) {
  // Check cache validity (cache for 30 seconds)
  const now = Date.now()
  if (
    cachedImports &&
    cachedImportsTime &&
    cachedWorkspaceRoot === workspaceRoot &&
    now - cachedImportsTime < 30000
  ) {
    return cachedImports
  }

  const imports = new Map()
  const webDir = path.join(workspaceRoot, "apps", "web")

  // Skip if web directory doesn't exist
  if (!fs.existsSync(webDir)) {
    return imports
  }

  try {
    // Scan specific directories to improve performance
    for (const scanDir of SCAN_DIRS) {
      const dirPath = path.join(webDir, scanDir)
      if (!fs.existsSync(dirPath)) continue

      const files = findFilesRecursively(dirPath, [".ts", ".tsx"], IGNORE_DIRS)

      for (const file of files) {
        try {
          const content = fs.readFileSync(file, "utf-8")
          const fileImports = extractUIComponentImports(content)

          for (const componentName of fileImports) {
            if (!imports.has(componentName)) {
              imports.set(componentName, new Set())
            }
            imports.get(componentName).add(file)
          }
        } catch {
          // Skip files that can't be read
        }
      }
    }

    cachedImports = imports
    cachedImportsTime = now
    cachedWorkspaceRoot = workspaceRoot
    return imports
  } catch (error) {
    console.error("Error finding component imports:", error.message)
    return imports
  }
}

/**
 * Check if a component name is imported anywhere in the codebase
 */
function isComponentUsed(componentName, workspaceRoot) {
  const imports = findComponentImports(workspaceRoot)
  return imports.has(componentName)
}

module.exports = {
  findWorkspaceRoot,
  isComponentUsed,
}
