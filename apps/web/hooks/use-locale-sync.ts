"use client"

import { useEffect } from "react"
import { useParams } from "next/navigation"

import type { Locale } from "@/i18n/config"
import { getLocaleCookie, setLocaleCookie } from "@/lib/cookies"
import { getLocalePreference, setLocalePreference } from "@/lib/user-preferences"

/**
 * Hook to sync locale between URL, localStorage, and cookie
 *
 * This ensures locale preference is persisted across:
 * - Page refreshes
 * - OAuth redirects
 * - Navigation
 *
 * Usage: Call this hook once at the app root (layout.tsx)
 */
export function useLocaleSync() {
  const params = useParams()
  const currentLocale = params?.locale as Locale | undefined

  useEffect(() => {
    if (!currentLocale) {
      return
    }

    // Get stored preferences
    const storedLocale = getLocalePreference()
    const cookieLocale = getLocaleCookie()

    // Sync: ensure URL locale is saved to storage and cookie
    // This handles cases where user navigates via direct URL
    if (storedLocale !== currentLocale) {
      console.log(`[LocaleSync] Syncing localStorage: ${storedLocale} → ${currentLocale}`)
      setLocalePreference(currentLocale)
    }

    if (cookieLocale !== currentLocale) {
      console.log(`[LocaleSync] Syncing cookie: ${cookieLocale} → ${currentLocale}`)
      setLocaleCookie(currentLocale)
    }
  }, [currentLocale])
}
