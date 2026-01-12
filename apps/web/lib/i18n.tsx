"use client"

import React, { createContext, useCallback, useContext } from "react"

import en from "@/locales/en/messages.json"
import es from "@/locales/es/messages.json"
import ptBR from "@/locales/pt-BR/messages.json"

type Messages = typeof en
type Locale = "en" | "es" | "pt-BR"

const messages = {
  en,
  es,
  "pt-BR": ptBR,
} as const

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
