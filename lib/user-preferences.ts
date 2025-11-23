/**
 * User Preferences Storage Library
 *
 * A type-safe CRUD system for managing user preferences in localStorage
 * Supports subgroups: user_preferences.locale, user_preferences.theme, etc.
 */

// Storage key for all user preferences
const STORAGE_KEY = "user_preferences"

// Supported preference keys
export type PreferenceKey = "locale" | "theme"

// Preference value types
export type PreferenceValue = string | number | boolean | null

// User preferences object structure
export interface UserPreferences {
  locale?: string
  theme?: "light" | "dark" | "system"
}

/**
 * Check if we're in a browser environment (SSR-safe)
 */
const isBrowser = (): boolean => {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

/**
 * Get all user preferences from localStorage
 */
export function getAllPreferences(): UserPreferences {
  if (!isBrowser()) {
    return {}
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return {}
    }
    return JSON.parse(stored) as UserPreferences
  } catch (error) {
    console.error("[UserPreferences] Error reading preferences:", error)
    return {}
  }
}

/**
 * Get a specific preference value
 */
export function getPreference<K extends PreferenceKey>(key: K): UserPreferences[K] | undefined {
  const preferences = getAllPreferences()
  return preferences[key]
}

/**
 * Set a specific preference value
 */
export function setPreference<K extends PreferenceKey>(key: K, value: UserPreferences[K]): void {
  if (!isBrowser()) {
    console.warn("[UserPreferences] Cannot set preference in non-browser environment")
    return
  }

  try {
    const preferences = getAllPreferences()
    preferences[key] = value

    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
  } catch (error) {
    console.error("[UserPreferences] Error setting preference:", error)
  }
}

/**
 * Remove a specific preference
 */
export function removePreference(key: PreferenceKey): void {
  if (!isBrowser()) {
    console.warn("[UserPreferences] Cannot remove preference in non-browser environment")
    return
  }

  try {
    const preferences = getAllPreferences()
    delete preferences[key]

    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
  } catch (error) {
    console.error("[UserPreferences] Error removing preference:", error)
  }
}

/**
 * Clear all user preferences
 */
export function clearPreferences(): void {
  if (!isBrowser()) {
    console.warn("[UserPreferences] Cannot clear preferences in non-browser environment")
    return
  }

  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error("[UserPreferences] Error clearing preferences:", error)
  }
}

// ==========================================
// Locale-specific helpers
// ==========================================

/**
 * Get the saved locale preference
 */
export function getLocalePreference(): string | undefined {
  return getPreference("locale")
}

/**
 * Set the locale preference
 */
export function setLocalePreference(locale: string): void {
  setPreference("locale", locale)
}

// ==========================================
// Theme-specific helpers
// ==========================================

/**
 * Get the saved theme preference
 */
export function getThemePreference(): "light" | "dark" | "system" | undefined {
  return getPreference("theme")
}

/**
 * Set the theme preference
 */
export function setThemePreference(theme: "light" | "dark" | "system"): void {
  setPreference("theme", theme)
}

/**
 * Get the resolved theme (handles 'system' by checking OS preference)
 */
export function getResolvedTheme(): "light" | "dark" {
  const theme = getThemePreference()

  // If no preference or set to system, check OS preference
  if (!theme || theme === "system") {
    if (!isBrowser()) {
      return "light" // Default for SSR
    }

    // Check if user prefers dark mode
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    return prefersDark ? "dark" : "light"
  }

  return theme
}
