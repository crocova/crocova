/**
 * Cookie Management Utilities
 *
 * Provides both client-side and server-side cookie helpers
 * for managing user preferences across the application
 */

import type { NextRequest, NextResponse } from "next/server"

// Cookie names
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE"

// Cookie options
interface CookieOptions {
  maxAge?: number // in seconds
  expires?: Date
  path?: string
  domain?: string
  secure?: boolean
  httpOnly?: boolean
  sameSite?: "strict" | "lax" | "none"
}

// Default cookie options
const DEFAULT_COOKIE_OPTIONS: CookieOptions = {
  path: "/",
  sameSite: "lax",
  // secure: true in production (handled by Next.js automatically)
}

// ==========================================
// Client-side cookie helpers
// ==========================================

/**
 * Check if we're in a browser environment
 */
const isBrowser = (): boolean => {
  return typeof window !== "undefined" && typeof document !== "undefined"
}

/**
 * Set a cookie (client-side)
 */
export function setCookie(name: string, value: string, options: CookieOptions = {}): void {
  if (!isBrowser()) {
    console.warn("[Cookies] Cannot set cookie in non-browser environment")
    return
  }

  const mergedOptions = { ...DEFAULT_COOKIE_OPTIONS, ...options }

  let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`

  if (mergedOptions.maxAge) {
    cookieString += `; max-age=${mergedOptions.maxAge}`
  }

  if (mergedOptions.expires) {
    cookieString += `; expires=${mergedOptions.expires.toUTCString()}`
  }

  if (mergedOptions.path) {
    cookieString += `; path=${mergedOptions.path}`
  }

  if (mergedOptions.domain) {
    cookieString += `; domain=${mergedOptions.domain}`
  }

  if (mergedOptions.secure) {
    cookieString += "; secure"
  }

  if (mergedOptions.httpOnly) {
    cookieString += "; httponly"
  }

  if (mergedOptions.sameSite) {
    cookieString += `; samesite=${mergedOptions.sameSite}`
  }

  document.cookie = cookieString
}

/**
 * Get a cookie value (client-side)
 */
export function getCookie(name: string): string | undefined {
  if (!isBrowser()) {
    return undefined
  }

  const cookies = document.cookie.split(";")

  for (const cookie of cookies) {
    const [cookieName, cookieValue] = cookie.split("=").map((c) => c.trim())

    if (decodeURIComponent(cookieName) === name) {
      return decodeURIComponent(cookieValue)
    }
  }

  return undefined
}

/**
 * Delete a cookie (client-side)
 */
export function deleteCookie(name: string, options: CookieOptions = {}): void {
  if (!isBrowser()) {
    console.warn("[Cookies] Cannot delete cookie in non-browser environment")
    return
  }

  // Set expiry to past date to delete
  setCookie(name, "", {
    ...options,
    maxAge: -1,
    expires: new Date(0),
  })
}

// ==========================================
// Server-side cookie helpers
// ==========================================

/**
 * Get a cookie value from NextRequest (server-side)
 */
export function getServerCookie(request: NextRequest, name: string): string | undefined {
  return request.cookies.get(name)?.value
}

/**
 * Set a cookie on NextResponse (server-side)
 */
export function setServerCookie(
  response: NextResponse,
  name: string,
  value: string,
  options: CookieOptions = {}
): void {
  const mergedOptions = { ...DEFAULT_COOKIE_OPTIONS, ...options }

  response.cookies.set(name, value, {
    maxAge: mergedOptions.maxAge,
    expires: mergedOptions.expires,
    path: mergedOptions.path,
    domain: mergedOptions.domain,
    secure: mergedOptions.secure,
    httpOnly: mergedOptions.httpOnly,
    sameSite: mergedOptions.sameSite,
  })
}

// ==========================================
// Locale-specific helpers
// ==========================================

/**
 * Set the locale cookie (client-side)
 * Cookie expires in 30 days
 */
export function setLocaleCookie(locale: string): void {
  setCookie(LOCALE_COOKIE_NAME, locale, {
    maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
    path: "/",
  })
}

/**
 * Get the locale cookie (client-side)
 */
export function getLocaleCookie(): string | undefined {
  return getCookie(LOCALE_COOKIE_NAME)
}

/**
 * Delete the locale cookie (client-side)
 */
export function deleteLocaleCookie(): void {
  deleteCookie(LOCALE_COOKIE_NAME)
}

/**
 * Get the locale cookie from NextRequest (server-side)
 */
export function getServerLocaleCookie(request: NextRequest): string | undefined {
  return getServerCookie(request, LOCALE_COOKIE_NAME)
}

/**
 * Set the locale cookie on NextResponse (server-side)
 */
export function setServerLocaleCookie(response: NextResponse, locale: string): void {
  setServerCookie(response, LOCALE_COOKIE_NAME, locale, {
    maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
    path: "/",
  })
}
