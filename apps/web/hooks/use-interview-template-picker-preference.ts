"use client"

import { useCallback, useEffect, useState } from "react"

import type { InterviewTemplatePickerPreference } from "@/types/interview-template-picker"

const STORAGE_KEY = "interview-template-picker-preference"

const defaultPreference: InterviewTemplatePickerPreference = {
  skipTemplatePicker: false,
  lastUsedTemplateId: null,
}

/**
 * Hook to manage user preferences for the interview template picker
 * Persists to localStorage
 */
export function useInterviewTemplatePickerPreference() {
  const [preference, setPreference] = useState<InterviewTemplatePickerPreference>(defaultPreference)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load preference from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as InterviewTemplatePickerPreference
        setPreference(parsed)
      }
    } catch (error) {
      console.error("Failed to load interview template picker preference:", error)
    }
    setIsLoaded(true)
  }, [])

  // Save preference to localStorage
  const savePreference = useCallback((newPreference: InterviewTemplatePickerPreference) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newPreference))
      setPreference(newPreference)
    } catch (error) {
      console.error("Failed to save interview template picker preference:", error)
    }
  }, [])

  // Set skip preference
  const setSkipPreference = useCallback(
    (skip: boolean) => {
      savePreference({ ...preference, skipTemplatePicker: skip })
    },
    [preference, savePreference]
  )

  // Set last used template
  const setLastUsedTemplate = useCallback(
    (templateId: string | null) => {
      savePreference({ ...preference, lastUsedTemplateId: templateId })
    },
    [preference, savePreference]
  )

  // Reset preferences
  const resetPreferences = useCallback(() => {
    savePreference(defaultPreference)
  }, [savePreference])

  return {
    /** Whether to skip showing the picker */
    shouldSkipPicker: preference.skipTemplatePicker,
    /** ID of the last used template */
    lastUsedTemplateId: preference.lastUsedTemplateId,
    /** Set whether to skip the picker */
    setSkipPreference,
    /** Set the last used template ID */
    setLastUsedTemplate,
    /** Reset all preferences to defaults */
    resetPreferences,
    /** Whether the preference has been loaded from localStorage */
    isLoaded,
  }
}
