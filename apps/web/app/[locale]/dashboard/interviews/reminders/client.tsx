"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { RemindersSettingsTemplate } from "@/components/ui-v3/templates/reminders-settings-template"
import { useNotificationContext } from "@/contexts/notification"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { DEFAULT_REMINDER_SETTINGS, type ReminderSettings } from "@/types/reminder-settings"

export function RemindersClient() {
  const t = useTranslations()
  const router = useRouter()
  const params = useParams()
  const locale = (params?.locale as string) || "en"
  const { currentOrganization } = useOrganization()
  const { showNotification } = useNotificationContext()

  const [settings, setSettings] = useState<ReminderSettings>(DEFAULT_REMINDER_SETTINGS)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [originalSettings, setOriginalSettings] =
    useState<ReminderSettings>(DEFAULT_REMINDER_SETTINGS)

  // Load reminder settings
  useEffect(() => {
    const loadSettings = async () => {
      if (!currentOrganization) return

      try {
        setIsLoading(true)
        const data = await apiClient.getReminderSettings(currentOrganization.id)
        setSettings(data)
        setOriginalSettings(data)
      } catch (error) {
        console.error("Failed to load reminder settings:", error)
        showNotification("error", t("notifications.fetchFailed"))
        // Use defaults on error
        setSettings(DEFAULT_REMINDER_SETTINGS)
        setOriginalSettings(DEFAULT_REMINDER_SETTINGS)
      } finally {
        setIsLoading(false)
      }
    }

    loadSettings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentOrganization])

  // Track changes
  useEffect(() => {
    setHasChanges(JSON.stringify(settings) !== JSON.stringify(originalSettings))
  }, [settings, originalSettings])

  const handleSave = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsSaving(true)
      const updated = await apiClient.updateReminderSettings(currentOrganization.id, settings)
      setSettings(updated)
      setOriginalSettings(updated)
      setHasChanges(false)
      showNotification("success", t("reminders.saveSuccess"))
    } catch (error) {
      console.error("Failed to save reminder settings:", error)
      showNotification("error", t("notifications.saveFailed"))
    } finally {
      setIsSaving(false)
    }
  }, [currentOrganization, settings, showNotification, t])

  const handleBack = useCallback(() => {
    router.push(`/${locale}/dashboard/interviews/templates`)
  }, [router, locale])

  const handleSettingsChange = useCallback((newSettings: ReminderSettings) => {
    setSettings(newSettings)
  }, [])

  return (
    <RemindersSettingsTemplate
      settings={settings}
      isLoading={isLoading}
      isSaving={isSaving}
      hasChanges={hasChanges}
      onSettingsChange={handleSettingsChange}
      onSave={handleSave}
      onBack={handleBack}
    />
  )
}
