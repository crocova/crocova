"use strict"

const fs = require("fs")
const path = require("path")

/**
 * Cache for service method invocations
 * Format: Map<workspaceRoot, { invocations: Map<propertyName, Set<methodName>>, timestamp: number }>
 */
const serviceInvocationCache = new Map()

/**
 * Cache for repository method invocations
 * Format: Map<workspaceRoot, { invocations: Map<propertyName, Set<methodName>>, timestamp: number }>
 */
const repositoryInvocationCache = new Map()

/**
 * NestJS lifecycle hooks that should never be flagged as unused
 */
const NESTJS_LIFECYCLE_HOOKS = new Set([
  "onModuleInit",
  "onModuleDestroy",
  "onApplicationBootstrap",
  "onApplicationShutdown",
  "beforeApplicationShutdown",
])

/**
 * Find workspace root by looking for pnpm-workspace.yaml or package.json with workspaces
 */
function findWorkspaceRoot(startPath) {
  let currentPath = startPath
  while (currentPath !== "/" && currentPath !== path.dirname(currentPath)) {
    const pnpmWorkspacePath = path.join(currentPath, "pnpm-workspace.yaml")
    if (fs.existsSync(pnpmWorkspacePath)) {
      return currentPath
    }
    try {
      const packageJsonPath = path.join(currentPath, "package.json")
      if (fs.existsSync(packageJsonPath)) {
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"))
        if (packageJson.workspaces) {
          return currentPath
        }
      }
    } catch {
      // Continue searching
    }
    currentPath = path.dirname(currentPath)
  }
  return startPath
}

/**
 * Recursively find files matching suffix patterns
 */
function findFilesRecursively(dir, suffixes, ignoreDirs) {
  const files = []
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        if (!ignoreDirs.includes(entry.name)) {
          files.push(...findFilesRecursively(fullPath, suffixes, ignoreDirs))
        }
      } else if (entry.isFile()) {
        if (suffixes.some((suffix) => fullPath.endsWith(suffix))) {
          files.push(fullPath)
        }
      }
    }
  } catch {
    // Skip unreadable directories
  }
  return files
}

/**
 * Extract class name from file content
 * Returns the class name or null if not found
 */
function extractClassName(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf-8")
    // Match: export class ClassName or @Injectable() export class ClassName
    const classMatch = content.match(/(?:export\s+)?class\s+(\w+)/)
    return classMatch ? classMatch[1] : null
  } catch {
    return null
  }
}

/**
 * Convert class name to property name (camelCase)
 * e.g., DepartmentsService -> departmentsService
 */
function classNameToPropertyName(className) {
  if (!className) return null
  return className.charAt(0).toLowerCase() + className.slice(1)
}

/**
 * Check if a method has an @OnEvent decorator
 */
function isEventHandler(methodName, fileContent) {
  // Check if method has @OnEvent decorator directly above it
  const eventHandlerRegex = new RegExp(
    `@OnEvent\\s*\\([^)]+\\)\\s*(?:async\\s+)?${methodName}\\s*\\(`,
    "m"
  )
  return eventHandlerRegex.test(fileContent)
}

/**
 * Find all service method invocations across the codebase
 * Scans controllers, services, and listeners for this.xxxService.methodName() calls
 * Returns Map<propertyName, Set<methodName>>
 */
function findServiceInvocations(workspaceRoot) {
  const cacheTimeout = 30000 // 30 seconds
  const cached = serviceInvocationCache.get(workspaceRoot)
  const now = Date.now()

  if (cached && now - cached.timestamp < cacheTimeout) {
    return cached.invocations
  }

  const invocations = new Map()
  const apiDir = path.join(workspaceRoot, "apps", "api", "src")

  if (!fs.existsSync(apiDir)) {
    return invocations
  }

  // Find all TypeScript files that may call service methods
  const files = findFilesRecursively(
    apiDir,
    [".controller.ts", ".service.ts", ".listener.ts", ".executor.ts"],
    ["node_modules", "dist", "__tests__", "test"]
  )

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, "utf-8")

      // Pattern: this.serviceName.methodName( - matches service calls
      // Captures property names ending in "Service" (case insensitive for the suffix)
      const directCallRegex = /this\.(\w+Service)\s*\.\s*(\w+)\s*\(/gi
      let match
      while ((match = directCallRegex.exec(content)) !== null) {
        const propertyName = match[1]
        const methodName = match[2]

        // Normalize property name to lowercase first char for consistency
        const normalizedProperty = classNameToPropertyName(propertyName) || propertyName

        if (!invocations.has(normalizedProperty)) {
          invocations.set(normalizedProperty, new Set())
        }
        invocations.get(normalizedProperty).add(methodName)
      }

      // Also check for calls like: await this.serviceName.methodName(
      // and: return this.serviceName.methodName(
      // These are already captured by the regex above
    } catch {
      // Skip unreadable files
    }
  }

  serviceInvocationCache.set(workspaceRoot, { invocations, timestamp: now })
  return invocations
}

/**
 * Find all repository method invocations from services
 * Scans only service files for this.xxxRepository.methodName() calls
 * Returns Map<propertyName, Set<methodName>>
 */
function findRepositoryInvocations(workspaceRoot) {
  const cacheTimeout = 30000 // 30 seconds
  const cached = repositoryInvocationCache.get(workspaceRoot)
  const now = Date.now()

  if (cached && now - cached.timestamp < cacheTimeout) {
    return cached.invocations
  }

  const invocations = new Map()
  const apiDir = path.join(workspaceRoot, "apps", "api", "src")

  if (!fs.existsSync(apiDir)) {
    return invocations
  }

  // Find only service files (repositories are called from services)
  const files = findFilesRecursively(
    apiDir,
    [".service.ts"],
    ["node_modules", "dist", "__tests__", "test"]
  )

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, "utf-8")

      // Pattern: this.repositoryName.methodName( - matches repository calls
      const repoCallRegex = /this\.(\w+Repository)\s*\.\s*(\w+)\s*\(/gi
      let match
      while ((match = repoCallRegex.exec(content)) !== null) {
        const propertyName = match[1]
        const methodName = match[2]

        // Normalize property name to lowercase first char for consistency
        const normalizedProperty = classNameToPropertyName(propertyName) || propertyName

        if (!invocations.has(normalizedProperty)) {
          invocations.set(normalizedProperty, new Set())
        }
        invocations.get(normalizedProperty).add(methodName)
      }
    } catch {
      // Skip unreadable files
    }
  }

  repositoryInvocationCache.set(workspaceRoot, { invocations, timestamp: now })
  return invocations
}

module.exports = {
  NESTJS_LIFECYCLE_HOOKS,
  findWorkspaceRoot,
  extractClassName,
  classNameToPropertyName,
  isEventHandler,
  findServiceInvocations,
  findRepositoryInvocations,
}
