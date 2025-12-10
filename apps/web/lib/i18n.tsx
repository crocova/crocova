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

export function I18nProvider({ children, locale }: { children: React.ReactNode; locale: Locale }) {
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

      // Interpolate parameters like {name} with provided values
      if (params) {
        return value.replace(/\{(\w+)\}/g, (_, paramKey) => {
          return params[paramKey]?.toString() ?? `{${paramKey}}`
        })
      }

      return value
    },
    [context]
  )
}
