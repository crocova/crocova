"use client"

import React, { createContext, useCallback, useContext } from "react"

import enHelpAdmin from "@/locales/en/help/admin.json"
import enHelpAnalytics from "@/locales/en/help/analytics.json"
import enHelpAvailability from "@/locales/en/help/availability.json"
import enHelpBooking from "@/locales/en/help/booking.json"
// Help translations - English
import enHelpCommon from "@/locales/en/help/common.json"
import enHelpGettingStarted from "@/locales/en/help/getting-started.json"
import enHelpIntroduction from "@/locales/en/help/introduction.json"
import enHelpJobs from "@/locales/en/help/jobs.json"
import enHelpJourneys from "@/locales/en/help/journeys.json"
import enHelpPools from "@/locales/en/help/pools.json"
import enHelpReminders from "@/locales/en/help/reminders.json"
import enHelpScheduler from "@/locales/en/help/scheduler.json"
import enHelpSearch from "@/locales/en/help/search.json"
import enHelpTemplates from "@/locales/en/help/templates.json"
import enHelpTroubleshooting from "@/locales/en/help/troubleshooting.json"
import en from "@/locales/en/messages.json"
// Help translations - Spanish
import esHelpAvailability from "@/locales/es/help/availability.json"
import esHelpBooking from "@/locales/es/help/booking.json"
import esHelpCommon from "@/locales/es/help/common.json"
import esHelpGettingStarted from "@/locales/es/help/getting-started.json"
import esHelpIntroduction from "@/locales/es/help/introduction.json"
import esHelpPools from "@/locales/es/help/pools.json"
import esHelpReminders from "@/locales/es/help/reminders.json"
import esHelpScheduler from "@/locales/es/help/scheduler.json"
import esHelpSearch from "@/locales/es/help/search.json"
import esHelpTemplates from "@/locales/es/help/templates.json"
import esHelpTroubleshooting from "@/locales/es/help/troubleshooting.json"
import es from "@/locales/es/messages.json"
// Help translations - Portuguese BR
import ptBRHelpAvailability from "@/locales/pt-BR/help/availability.json"
import ptBRHelpBooking from "@/locales/pt-BR/help/booking.json"
import ptBRHelpCommon from "@/locales/pt-BR/help/common.json"
import ptBRHelpGettingStarted from "@/locales/pt-BR/help/getting-started.json"
import ptBRHelpIntroduction from "@/locales/pt-BR/help/introduction.json"
import ptBRHelpPools from "@/locales/pt-BR/help/pools.json"
import ptBRHelpReminders from "@/locales/pt-BR/help/reminders.json"
import ptBRHelpScheduler from "@/locales/pt-BR/help/scheduler.json"
import ptBRHelpSearch from "@/locales/pt-BR/help/search.json"
import ptBRHelpTemplates from "@/locales/pt-BR/help/templates.json"
import ptBRHelpTroubleshooting from "@/locales/pt-BR/help/troubleshooting.json"
import ptBR from "@/locales/pt-BR/messages.json"

/**
 * Deep merge utility that uses source (English) as fallback for missing keys in target.
 * This ensures type consistency across all locales while allowing partial translations.
 */
function deepMergeWithFallback<T extends Record<string, unknown>>(
  source: T,
  target: Record<string, unknown>
): T {
  const result = { ...source } as T

  for (const key of Object.keys(source)) {
    const sourceValue = source[key]
    const targetValue = target[key]

    if (targetValue === undefined) {
      // Keep source value as fallback
      continue
    }

    if (
      sourceValue &&
      typeof sourceValue === "object" &&
      !Array.isArray(sourceValue) &&
      targetValue &&
      typeof targetValue === "object" &&
      !Array.isArray(targetValue)
    ) {
      // Recursively merge nested objects
      ;(result as Record<string, unknown>)[key] = deepMergeWithFallback(
        sourceValue as Record<string, unknown>,
        targetValue as Record<string, unknown>
      )
    } else {
      // Use target value if it exists
      ;(result as Record<string, unknown>)[key] = targetValue
    }
  }

  return result
}

// Merge messages with help namespace
const enMessages = {
  ...en,
  help: {
    common: enHelpCommon,
    introduction: enHelpIntroduction,
    scheduler: enHelpScheduler,
    gettingStarted: enHelpGettingStarted,
    templates: enHelpTemplates,
    pools: enHelpPools,
    availability: enHelpAvailability,
    booking: enHelpBooking,
    reminders: enHelpReminders,
    troubleshooting: enHelpTroubleshooting,
    jobs: enHelpJobs,
    journeys: enHelpJourneys,
    admin: enHelpAdmin,
    analytics: enHelpAnalytics,
    search: enHelpSearch,
  },
}
// Spanish messages with English fallback for missing keys
const esMessages: typeof enMessages = {
  ...deepMergeWithFallback(en, es),
  help: {
    common: deepMergeWithFallback(enHelpCommon, esHelpCommon),
    introduction: deepMergeWithFallback(enHelpIntroduction, esHelpIntroduction),
    scheduler: deepMergeWithFallback(enHelpScheduler, esHelpScheduler),
    gettingStarted: deepMergeWithFallback(enHelpGettingStarted, esHelpGettingStarted),
    templates: deepMergeWithFallback(enHelpTemplates, esHelpTemplates),
    pools: deepMergeWithFallback(enHelpPools, esHelpPools),
    availability: deepMergeWithFallback(enHelpAvailability, esHelpAvailability),
    booking: deepMergeWithFallback(enHelpBooking, esHelpBooking),
    reminders: deepMergeWithFallback(enHelpReminders, esHelpReminders),
    troubleshooting: deepMergeWithFallback(enHelpTroubleshooting, esHelpTroubleshooting),
    // Jobs, journeys, admin, analytics - use English until translated
    jobs: enHelpJobs,
    journeys: enHelpJourneys,
    admin: enHelpAdmin,
    analytics: enHelpAnalytics,
    search: deepMergeWithFallback(enHelpSearch, esHelpSearch),
  },
}

// Portuguese BR messages with English fallback for missing keys
const ptBRMessages: typeof enMessages = {
  ...deepMergeWithFallback(en, ptBR),
  help: {
    common: deepMergeWithFallback(enHelpCommon, ptBRHelpCommon),
    introduction: deepMergeWithFallback(enHelpIntroduction, ptBRHelpIntroduction),
    scheduler: deepMergeWithFallback(enHelpScheduler, ptBRHelpScheduler),
    gettingStarted: deepMergeWithFallback(enHelpGettingStarted, ptBRHelpGettingStarted),
    templates: deepMergeWithFallback(enHelpTemplates, ptBRHelpTemplates),
    pools: deepMergeWithFallback(enHelpPools, ptBRHelpPools),
    availability: deepMergeWithFallback(enHelpAvailability, ptBRHelpAvailability),
    booking: deepMergeWithFallback(enHelpBooking, ptBRHelpBooking),
    reminders: deepMergeWithFallback(enHelpReminders, ptBRHelpReminders),
    troubleshooting: deepMergeWithFallback(enHelpTroubleshooting, ptBRHelpTroubleshooting),
    // Jobs, journeys, admin, analytics - use English until translated
    jobs: enHelpJobs,
    journeys: enHelpJourneys,
    admin: enHelpAdmin,
    analytics: enHelpAnalytics,
    search: deepMergeWithFallback(enHelpSearch, ptBRHelpSearch),
  },
}

type Messages = typeof enMessages
type Locale = "en" | "es" | "pt-BR"

const messages: Record<Locale, Messages> = {
  en: enMessages,
  es: esMessages,
  "pt-BR": ptBRMessages,
}

interface I18nContextType {
  locale: Locale
  messages: Messages
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

// Parse ICU plural format: {count, plural, =0 {zero} =1 {one} other {many}}
function parsePlural(value: string, params: Record<string, string | number>): string | null {
  const pluralMatch = value.match(/^\{(\w+),\s*plural,\s*(.+)\}$/)
  if (!pluralMatch) return null

  const [, paramName, rulesStr] = pluralMatch
  const count = Number(params[paramName])
  if (isNaN(count)) return null

  // Parse rules like: =0 {zero} =1 {one} other {many}
  const rules: Record<string, string> = {}
  const ruleRegex = /(=\d+|other)\s*\{([^}]*)\}/g
  let match
  while ((match = ruleRegex.exec(rulesStr)) !== null) {
    rules[match[1]] = match[2]
  }

  // Find matching rule: exact match first, then "other"
  const exactMatch = rules[`=${count}`]
  const result = exactMatch ?? rules["other"]
  if (!result) return null

  // Replace # with the count value
  return result.replace(/#/g, count.toString())
}

export function I18nProvider({
  children,
  locale,
}: {
  readonly children: React.ReactNode
  readonly locale: Locale
}) {
  return (
    <I18nContext.Provider value={{ locale, messages: messages[locale] }}>
      {children}
    </I18nContext.Provider>
  )
}

export type { Locale }

export function useLocale(): Locale {
  const context = useContext(I18nContext)
  return context?.locale ?? "en"
}

export function useTranslations() {
  const context = useContext(I18nContext)

  // Memoize the translation function to prevent infinite loops in useEffect dependencies
  // This ensures the same function reference is returned unless context changes
  return useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      // Return the key when used outside I18nProvider
      // This is necessary for components rendered in the root layout (like Toast)
      // that may be rendered during static page generation for routes outside [locale]
      if (!context) {
        return key
      }

      const keys = key.split(".")
      let value: unknown = context.messages

      for (const k of keys) {
        if (value && typeof value === "object" && k in value) {
          value = (value as Record<string, unknown>)[k]
        } else {
          return key
        }
      }

      if (typeof value !== "string") {
        return key
      }

      // Handle ICU plural format or simple interpolation
      if (params) {
        // Try ICU plural format first: {count, plural, =1 {one} other {many}}
        const pluralResult = parsePlural(value, params)
        if (pluralResult !== null) {
          return pluralResult
        }

        // Fallback to simple interpolation: {name}
        return value.replace(/\{(\w+)\}/g, (_, paramKey) => {
          return params[paramKey]?.toString() ?? `{${paramKey}}`
        })
      }

      return value
    },
    [context]
  )
}

/**
 * Hook to retrieve nested translation objects (not just strings).
 * Use this when you need to access arrays or objects from translations.
 *
 * @example
 * const tObject = useTranslationObject()
 * const items = tObject<string[]>("help.section.items")
 * const config = tObject<{ title: string; description: string }>("help.section.config")
 */
export function useTranslationObject() {
  const context = useContext(I18nContext)

  return useCallback(
    <T = unknown,>(key: string): T | null => {
      if (!context) {
        return null
      }

      const keys = key.split(".")
      let value: unknown = context.messages

      for (const k of keys) {
        if (value && typeof value === "object" && k in value) {
          value = (value as Record<string, unknown>)[k]
        } else {
          return null
        }
      }

      return value as T
    },
    [context]
  )
}
