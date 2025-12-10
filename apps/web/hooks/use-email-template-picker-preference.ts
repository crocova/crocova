"use client"

import { useCallback, useEffect, useState } from "react"

import type { EmailTemplatePickerPreference } from "@/types/email-template-picker"

const STORAGE_KEY = "email-template-picker-preference"

const DEFAULT_PREFERENCE: EmailTemplatePickerPreference = {
  skipTemplatePicker: false,
  lastUsedTemplateId: null,
}

/**
 * Hook to manage email template picker user preferences
 * Persists "Don't show again" setting and last used template to localStorage
 */
export function useEmailTemplatePickerPreference() {
  const [preference, setPreference] = useState<EmailTemplatePickerPreference>(DEFAULT_PREFERENCE)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load preference from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as EmailTemplatePickerPreference
        setPreference(parsed)
      }
    } catch (e) {
      console.error("Failed to load email template picker preference:", e)
    }
    setIsLoaded(true)
  }, [])

  // Update skip preference
  const setSkipPreference = useCallback((skip: boolean) => {
    setPreference((prev) => {
      const next = { ...prev, skipTemplatePicker: skip }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch (e) {
        console.error("Failed to save email template picker preference:", e)
      }
      return next
    })
  }, [])

  // Update last used template
  const setLastUsedTemplate = useCallback((templateId: string | null) => {
    setPreference((prev) => {
      const next = { ...prev, lastUsedTemplateId: templateId }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch (e) {
        console.error("Failed to save email template picker preference:", e)
      }
      return next
    })
  }, [])

  // Reset preferences (for testing or user request)
  const resetPreferences = useCallback(() => {
    setPreference(DEFAULT_PREFERENCE)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (e) {
      console.error("Failed to reset email template picker preference:", e)
    }
  }, [])

  return {
    /** Whether user has opted to skip the template picker */
    shouldSkipPicker: isLoaded && preference.skipTemplatePicker,
    /** Last template the user selected */
    lastUsedTemplateId: preference.lastUsedTemplateId,
    /** Set whether to skip showing the picker */
    setSkipPreference,
    /** Record which template was last used */
    setLastUsedTemplate,
    /** Reset all preferences */
    resetPreferences,
    /** Whether preferences have been loaded from storage */
    isLoaded,
  }
}
