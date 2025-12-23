"use strict"

const fs = require("fs")
const path = require("path")

/**
 * Cache for parsed API client endpoints
 * Format: Set of "METHOD /normalized/path" strings
 */
let cachedEndpoints = null
let cachedMTime = null
let cachedFilePath = null

/**
 * Cache for method-to-endpoint mapping
 * Format: Map<methodName, { method: string, path: string }>
 */
let cachedMethods = null
let cachedMethodsMTime = null
let cachedMethodsFilePath = null

/**
 * Cache for method invocations in the frontend
 * Format: Set<methodName> - methods that are actually called
 */
let cachedInvocations = null
let cachedInvocationsTime = null
let cachedInvocationsWorkspaceRoot = null

/**
 * Normalize a path by replacing template literal expressions with :param syntax
 * Examples:
 *   "/users/${id}" -> "/users/:id"
 *   "/organizations/${organizationId}/teams/${teamId}" -> "/organizations/:organizationId/teams/:teamId"
 *   "/users/me/connected-accounts${params}" -> "/users/me/connected-accounts"
 */
function normalizePath(pathStr) {
  let normalized = pathStr

  // Remove template literal conditional suffixes like ${query ? `?${query}` : ""}
  normalized = normalized.replace(/\$\{[^}]*\?[^}]*:[^}]*\}/g, "")

  // Remove template expressions that are query strings (ending the path)
  // e.g., ${params} at the end where params = "?query=value"
  normalized = normalized.replace(/\$\{(params|query)\}$/g, "")

  // Remove any remaining incomplete template expressions (e.g., "${query ")
  normalized = normalized.replace(/\$\{[^}]*$/g, "")

  // Replace ${varName} with :varName only for path segments (has / before or after)
  // Pattern: Look for ${var} that's a path segment (surrounded by / or at start/end of path)
  normalized = normalized.replace(/\$\{(\w+Id)\}/g, ":$1") // IDs like ${userId}, ${organizationId}
  normalized = normalized.replace(/\$\{(id)\}/g, ":$1") // Simple ${id}
  normalized = normalized.replace(/\$\{(token)\}/g, ":$1") // ${token}

  // Remove any other ${...} expressions (these are likely query params or other non-path vars)
  normalized = normalized.replace(/\$\{[^}]+\}/g, "")

  // Remove query string parts (everything after ?)
  normalized = normalized.split("?")[0]

  // Remove any remaining $ or { or } characters that might be leftover
  normalized = normalized.replace(/[\$\{\}]/g, "")

  // Remove trailing slashes for consistency
  normalized = normalized.replace(/\/+$/, "")

  // Remove trailing colons (from incorrect parsing)
  normalized = normalized.replace(/:+$/, "")

  // Ensure leading slash
  if (!normalized.startsWith("/")) {
    normalized = "/" + normalized
  }

  // Clean up any double slashes
  normalized = normalized.replace(/\/+/g, "/")

  return normalized
}

/**
 * Extract method names and their corresponding endpoints from ApiClient
 * Returns a Map<methodName, { method: string, path: string }>
 */
function extractMethodsWithEndpoints(apiClientPath) {
  // Check cache validity
  try {
    const stats = fs.statSync(apiClientPath)
    if (
      cachedMethods &&
      cachedMethodsMTime &&
      cachedMethodsFilePath === apiClientPath &&
      stats.mtimeMs === cachedMethodsMTime
    ) {
      return cachedMethods
    }
    cachedMethodsMTime = stats.mtimeMs
    cachedMethodsFilePath = apiClientPath
  } catch {
    return new Map()
  }

  const methods = new Map()

  try {
    const content = fs.readFileSync(apiClientPath, "utf-8")

    // Match async method definitions that contain this.request calls
    // Pattern: async methodName(params): ReturnType { ... this.request<T>(...) ... }
    // We need to capture the method name and then find the request call within it
    const methodRegex = /async\s+(\w+)\s*\([^)]*\)(?:\s*:\s*[^{]+)?\s*\{([\s\S]*?)\n\s{2}\}/g

    let methodMatch
    while ((methodMatch = methodRegex.exec(content)) !== null) {
      const methodName = methodMatch[1]
      const methodBody = methodMatch[2]

      // Skip private methods and utility methods
      if (methodName.startsWith("_") || methodName === "request" || methodName === "requestBlob") {
        continue
      }

      // Find this.request call within the method body
      // Pattern for template literals (generic type is optional for requestBlob)
      const templateRequestMatch = methodBody.match(
        /this\.request(?:Blob)?(?:<[^>]*>)?\s*\(\s*`([^`]+)`(?:\s*,\s*\{([^}]*)\})?/
      )

      // Pattern for string literals (generic type is optional for requestBlob)
      const stringRequestMatch = methodBody.match(
        /this\.request(?:Blob)?(?:<[^>]*>)?\s*\(\s*["']([^"']+)["'](?:\s*,\s*\{([^}]*)\})?/
      )

      // Pattern for path variable
      const pathVarMatch = methodBody.match(/const\s+path\s*=\s*`([^`]+)`/)
      const pathVarRequestMatch = methodBody.match(
        /this\.request(?:Blob)?(?:<[^>]*>)?\s*\(\s*path(?:\s*,\s*\{([^}]*)\})?/
      )

      let pathStr = null
      let optionsStr = ""

      if (templateRequestMatch) {
        pathStr = templateRequestMatch[1]
        optionsStr = templateRequestMatch[2] || ""
      } else if (stringRequestMatch) {
        pathStr = stringRequestMatch[1]
        optionsStr = stringRequestMatch[2] || ""
      } else if (pathVarMatch && pathVarRequestMatch) {
        pathStr = pathVarMatch[1]
        optionsStr = pathVarRequestMatch[1] || ""
      }

      if (pathStr) {
        // Extract HTTP method, default to GET
        let httpMethod = "GET"
        const methodExtract = optionsStr.match(/method\s*:\s*["'](\w+)["']/)
        if (methodExtract) {
          httpMethod = methodExtract[1].toUpperCase()
        }

        const normalizedPath = normalizePath(pathStr)
        methods.set(methodName, { method: httpMethod, path: normalizedPath })
      }
    }

    cachedMethods = methods
    return methods
  } catch (error) {
    console.error("Error parsing API client methods:", error.message)
    return new Map()
  }
}

/**
 * Find all ApiClient methods that are actually invoked in the frontend codebase
 * Returns a Set<methodName>
 */
function findInvokedMethods(workspaceRoot) {
  // Check cache validity (cache for 30 seconds)
  const now = Date.now()
  if (
    cachedInvocations &&
    cachedInvocationsTime &&
    cachedInvocationsWorkspaceRoot === workspaceRoot &&
    now - cachedInvocationsTime < 30000
  ) {
    return cachedInvocations
  }

  const invokedMethods = new Set()
  const webDir = path.join(workspaceRoot, "apps", "web")

  // Skip if web directory doesn't exist
  if (!fs.existsSync(webDir)) {
    return invokedMethods
  }

  try {
    // Recursively find all .ts and .tsx files
    const files = findFilesRecursively(webDir, [".ts", ".tsx"], ["node_modules", ".next", "dist"])

    for (const file of files) {
      // Skip the api client file itself
      if (file.includes("lib/api/client.ts")) {
        continue
      }

      try {
        const content = fs.readFileSync(file, "utf-8")

        // Pattern 1: apiClient.methodName( - handles newlines between apiClient and method
        // e.g., apiClient.getUsers( or apiClient\n  .getUsers(
        const directCallRegex = /apiClient\s*\.\s*(\w+)\s*\(/g
        let match
        while ((match = directCallRegex.exec(content)) !== null) {
          invokedMethods.add(match[1])
        }

        // Pattern 2: Destructured usage - const { method1, method2 } = apiClient
        // Then method1() call
        const destructureMatch = content.match(/const\s*\{\s*([^}]+)\s*\}\s*=\s*apiClient/)
        if (destructureMatch) {
          const destructuredMethods = destructureMatch[1].split(",").map((m) => m.trim())
          for (const method of destructuredMethods) {
            // Check if this destructured method is actually called
            const methodCallRegex = new RegExp(`\\b${method}\\s*\\(`, "g")
            if (methodCallRegex.test(content)) {
              invokedMethods.add(method)
            }
          }
        }

        // Pattern 3: Variable reference - const fn = apiClient.methodName; fn()
        const varRefRegex = /(?:const|let|var)\s+\w+\s*=\s*apiClient\s*\.\s*(\w+)/g
        while ((match = varRefRegex.exec(content)) !== null) {
          invokedMethods.add(match[1])
        }
      } catch {
        // Skip files that can't be read
      }
    }

    cachedInvocations = invokedMethods
    cachedInvocationsTime = now
    cachedInvocationsWorkspaceRoot = workspaceRoot
    return invokedMethods
  } catch (error) {
    console.error("Error finding invoked methods:", error.message)
    return invokedMethods
  }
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
 * Extract all endpoints from the ApiClient file (legacy function for backward compatibility)
 * Returns a Set of "METHOD /normalized/path" strings
 */
function extractEndpointsFromApiClient(apiClientPath) {
  // Check cache validity
  try {
    const stats = fs.statSync(apiClientPath)
    if (
      cachedEndpoints &&
      cachedMTime &&
      cachedFilePath === apiClientPath &&
      stats.mtimeMs === cachedMTime
    ) {
      return cachedEndpoints
    }
    cachedMTime = stats.mtimeMs
    cachedFilePath = apiClientPath
  } catch {
    // File doesn't exist or can't be read
    return new Set()
  }

  const endpoints = new Set()

  try {
    const content = fs.readFileSync(apiClientPath, "utf-8")

    // Pattern 1: this.request<Type>(path) - GET by default
    // Pattern 2: this.request<Type>(path, { method: "POST" })
    // Pattern 3: this.requestBlob(path) - GET by default

    // Match this.request calls with string literal paths
    // Also handles optional third argument like: this.request<Type>("...", { method: "POST" }, true)
    // Generic type is optional for requestBlob
    const requestRegex =
      /this\.request(?:Blob)?(?:<[^>]*>)?\s*\(\s*["'`]([^"'`]+)["'`](?:\s*,\s*\{([^}]*)\})?(?:\s*,\s*\w+)?\s*\)/g

    let match
    while ((match = requestRegex.exec(content)) !== null) {
      const pathStr = match[1]
      const optionsStr = match[2] || ""

      // Extract method from options, default to GET
      let method = "GET"
      const methodMatch = optionsStr.match(/method\s*:\s*["'](\w+)["']/)
      if (methodMatch) {
        method = methodMatch[1].toUpperCase()
      }

      const normalizedPath = normalizePath(pathStr)
      endpoints.add(`${method} ${normalizedPath}`)
    }

    // Pattern for template literal paths with variables
    // Match: this.request<Type>(`/path/${var}/more`)
    // Also handles optional third argument like: this.request<Type>(`...`, { method: "POST" }, true)
    // Generic type is optional for requestBlob
    const templateRegex =
      /this\.request(?:Blob)?(?:<[^>]*>)?\s*\(\s*`([^`]+)`(?:\s*,\s*\{([^}]*)\})?(?:\s*,\s*\w+)?\s*\)/g

    while ((match = templateRegex.exec(content)) !== null) {
      const pathStr = match[1]
      const optionsStr = match[2] || ""

      let method = "GET"
      const methodMatch = optionsStr.match(/method\s*:\s*["'](\w+)["']/)
      if (methodMatch) {
        method = methodMatch[1].toUpperCase()
      }

      const normalizedPath = normalizePath(pathStr)
      endpoints.add(`${method} ${normalizedPath}`)
    }

    // Pattern for variable paths: const path = `...`; return this.request<T>(path)
    // First find all const path = `...` declarations
    const pathVarRegex = /(?:const|let)\s+path\s*=\s*`([^`]+)`/g
    const pathVariables = new Map()

    while ((match = pathVarRegex.exec(content)) !== null) {
      // We'll use line position as a rough key
      const lineNum = content.slice(0, match.index).split("\n").length
      pathVariables.set(lineNum, match[1])
    }

    // Then find this.request(path) calls (generic type is optional for requestBlob)
    const pathVarRequestRegex =
      /this\.request(?:Blob)?(?:<[^>]*>)?\s*\(\s*path(?:\s*,\s*\{([^}]*)\})?\s*\)/g

    while ((match = pathVarRequestRegex.exec(content)) !== null) {
      const optionsStr = match[1] || ""
      const lineNum = content.slice(0, match.index).split("\n").length

      // Find the nearest path variable declaration above this line
      let nearestPath = null
      let nearestLine = 0
      for (const [varLine, varPath] of pathVariables) {
        if (varLine < lineNum && varLine > nearestLine) {
          nearestLine = varLine
          nearestPath = varPath
        }
      }

      if (nearestPath) {
        let method = "GET"
        const methodMatch = optionsStr.match(/method\s*:\s*["'](\w+)["']/)
        if (methodMatch) {
          method = methodMatch[1].toUpperCase()
        }

        const normalizedPath = normalizePath(nearestPath)
        endpoints.add(`${method} ${normalizedPath}`)
      }
    }

    // Also capture direct fetch calls for special cases
    // Pattern: await fetch(`${API_BASE_URL}/auth/refresh`, { method: "POST" })
    const fetchRegex = /fetch\s*\(\s*`\$\{API_BASE_URL\}([^`]+)`\s*,\s*\{([^}]*)\}/g

    while ((match = fetchRegex.exec(content)) !== null) {
      const pathStr = match[1]
      const optionsStr = match[2] || ""

      let method = "GET"
      const methodMatch = optionsStr.match(/method\s*:\s*["'](\w+)["']/)
      if (methodMatch) {
        method = methodMatch[1].toUpperCase()
      }

      const normalizedPath = normalizePath(pathStr)
      endpoints.add(`${method} ${normalizedPath}`)
    }

    cachedEndpoints = endpoints
    return endpoints
  } catch (error) {
    console.error("Error parsing API client:", error.message)
    return new Set()
  }
}

/**
 * Get the default API client path relative to the workspace root
 */
function getDefaultApiClientPath(workspaceRoot) {
  return path.join(workspaceRoot, "apps", "web", "lib", "api", "client.ts")
}

/**
 * Check if two endpoint paths match (accounting for parameter variations)
 */
function pathsMatch(controllerPath, clientPath) {
  // Direct match
  if (controllerPath === clientPath) {
    return true
  }

  // Fuzzy match: Replace specific param names with generic pattern
  const controllerPattern = controllerPath.replace(/:\w+/g, ":PARAM")
  const clientPattern = clientPath.replace(/:\w+/g, ":PARAM")

  return controllerPattern === clientPattern
}

/**
 * Check if an endpoint is used by the frontend
 * @param {string} method - HTTP method (GET, POST, PATCH, DELETE)
 * @param {string} controllerPath - The full path from controller (e.g., "/organizations/:organizationId/teams/:teamId")
 * @param {Set<string>} usedEndpoints - Set of used endpoints from ApiClient (legacy, kept for compatibility)
 * @param {string} workspaceRoot - Workspace root path for method invocation search
 * @returns {boolean}
 */
function isEndpointUsed(method, controllerPath, usedEndpoints, workspaceRoot) {
  const normalizedControllerPath = normalizePath(controllerPath)

  // If workspaceRoot is provided, use the enhanced method-based detection
  if (workspaceRoot) {
    const apiClientPath = getDefaultApiClientPath(workspaceRoot)
    const methods = extractMethodsWithEndpoints(apiClientPath)
    const invokedMethods = findInvokedMethods(workspaceRoot)

    // Find which ApiClient method(s) match this endpoint
    for (const [methodName, endpoint] of methods) {
      if (
        endpoint.method === method.toUpperCase() &&
        pathsMatch(normalizedControllerPath, endpoint.path)
      ) {
        // Check if this method is actually invoked in the codebase
        if (invokedMethods.has(methodName)) {
          return true
        }
      }
    }

    // No matching invoked method found
    return false
  }

  // Legacy behavior (fallback)
  const endpointKey = `${method.toUpperCase()} ${normalizedControllerPath}`

  // Direct match
  if (usedEndpoints.has(endpointKey)) {
    return true
  }

  // Fuzzy match: Replace specific param names with generic pattern
  // e.g., :organizationId in controller matches :id or :organizationId in client
  const controllerPattern = normalizedControllerPath.replace(/:\w+/g, ":PARAM")

  for (const usedEndpoint of usedEndpoints) {
    const [usedMethod, usedPath] = usedEndpoint.split(" ")
    if (usedMethod !== method.toUpperCase()) continue

    const usedPattern = usedPath.replace(/:\w+/g, ":PARAM")
    if (controllerPattern === usedPattern) {
      return true
    }
  }

  return false
}

module.exports = {
  extractEndpointsFromApiClient,
  extractMethodsWithEndpoints,
  findInvokedMethods,
  getDefaultApiClientPath,
  isEndpointUsed,
}
