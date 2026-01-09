"use client"

import { useCallback, useEffect, useState } from "react"

import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  AvailabilityWindowInput,
  CreateAvailabilityDto,
  InterviewerAvailabilityDto,
  MemberAvailabilityDto,
} from "@/types/interview-template"
import type { TimezoneDto } from "@/types/timezone"

import { Button } from "../../atoms/button"
import { CalendarIcon, CheckIcon, ClockIcon, SettingsIcon, WarningIcon } from "../../atoms/icons"
import { Label } from "../../atoms/label"
import { SearchableSelect } from "../../atoms/searchable-select"
import { Spinner } from "../../atoms/spinner"
import { Tabs } from "../../atoms/tabs"
import { BlockedTimeList } from "./blocked-time-list"
import { WeeklyAvailabilityGrid } from "./weekly-availability-grid"

/*
 * Common timezones - static IANA timezone identifiers with standard abbreviations.
 * These labels are international standards (e.g., "ET" for Eastern Time, "JST" for Japan Standard Time)
 * and should NOT be translated as they are technical identifiers, not user-facing content.
 */
/* eslint-disable crocova/no-hardcoded-text */
const COMMON_TIMEZONES = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Phoenix", label: "Arizona (AZ)" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Central European (CET)" },
  { value: "Asia/Tokyo", label: "Japan (JST)" },
  { value: "Asia/Shanghai", label: "China (CST)" },
  { value: "Australia/Sydney", label: "Sydney (AEST)" },
]
/* eslint-enable crocova/no-hardcoded-text */

// Default weekday schedule: Monday-Friday 9am-5pm
const DEFAULT_WEEKDAY_SCHEDULE: AvailabilityWindowInput[] = [
  { dayOfWeek: 1, startTime: "09:00", endTime: "17:00" }, // Monday
  { dayOfWeek: 2, startTime: "09:00", endTime: "17:00" }, // Tuesday
  { dayOfWeek: 3, startTime: "09:00", endTime: "17:00" }, // Wednesday
  { dayOfWeek: 4, startTime: "09:00", endTime: "17:00" }, // Thursday
  { dayOfWeek: 5, startTime: "09:00", endTime: "17:00" }, // Friday
]

// Format timezone for display in header banner
function formatTimezoneDisplay(timezoneCode: string, userTimezone?: TimezoneDto | null): string {
  // Check common timezones for friendly label
  const commonTz = COMMON_TIMEZONES.find((tz) => tz.value === timezoneCode)
  if (commonTz) return commonTz.label

  // Use user's full timezone data if available
  if (userTimezone?.code === timezoneCode) {
    return `${userTimezone.label} (UTC${userTimezone.utcOffset})`
  }

  return timezoneCode
}

interface AvailabilityEditorProps {
  readonly memberAvailability?: MemberAvailabilityDto | null
  readonly isLoading?: boolean
  readonly isSaving?: boolean
  readonly onSave: (data: CreateAvailabilityDto) => Promise<void>
  readonly onAddBlockedTime: (startTime: string, endTime: string, reason?: string) => Promise<void>
  readonly onRemoveBlockedTime: (id: string) => Promise<void>
  readonly className?: string
  /** User's timezone from their profile - used as default */
  readonly userTimezone?: TimezoneDto | null
}

interface CalendarStatus {
  connected: boolean
  hasCalendarScope: boolean
  requiresReauth: boolean
}

type TabId = "schedule" | "blocked" | "settings"

export function AvailabilityEditor({
  memberAvailability,
  isLoading,
  isSaving,
  onSave,
  onAddBlockedTime,
  onRemoveBlockedTime,
  className,
  userTimezone,
}: AvailabilityEditorProps) {
  const t = useTranslations()
  const notify = useNotification()
  const [activeTab, setActiveTab] = useState<TabId>("schedule")
  const [windows, setWindows] = useState<AvailabilityWindowInput[]>([])
  const [timezone, setTimezone] = useState(() => {
    // Priority: 1. User profile timezone, 2. Browser detection, 3. Default
    if (userTimezone?.code) {
      return userTimezone.code
    }
    if (typeof Intl !== "undefined") {
      return Intl.DateTimeFormat().resolvedOptions().timeZone
    }
    return "America/New_York"
  })
  const [hasChanges, setHasChanges] = useState(false)
  const [isAddingBlocked, setIsAddingBlocked] = useState(false)
  const [removingBlockedId, setRemovingBlockedId] = useState<string | null>(null)
  const [calendarStatus, setCalendarStatus] = useState<CalendarStatus | null>(null)
  const [isLoadingCalendarStatus, setIsLoadingCalendarStatus] = useState(true)

  const tabs = [
    {
      id: "schedule" as const,
      label: t("availability.tabs.schedule"),
      icon: <ClockIcon size="sm" />,
    },
    {
      id: "blocked" as const,
      label: t("availability.tabs.blockedTimes"),
      icon: <CalendarIcon size="sm" />,
    },
    {
      id: "settings" as const,
      label: t("availability.tabs.settings"),
      icon: <SettingsIcon size="sm" />,
    },
  ]

  // Fetch calendar connection status
  useEffect(() => {
    const fetchCalendarStatus = async () => {
      try {
        const status = await apiClient.getCalendarStatus()
        setCalendarStatus(status)
      } catch (error) {
        console.error("Failed to fetch calendar status:", error)
        notify.error(t("notifications.fetchFailed"))
        setCalendarStatus(null)
      } finally {
        setIsLoadingCalendarStatus(false)
      }
    }
    fetchCalendarStatus()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Only run on mount
  }, [])

  // Initialize windows from existing availability or pre-fill defaults for new users
  useEffect(() => {
    if (memberAvailability?.availabilities) {
      const existingWindows: AvailabilityWindowInput[] = memberAvailability.availabilities.map(
        (a: InterviewerAvailabilityDto) => ({
          dayOfWeek: a.dayOfWeek,
          startTime: a.startTime,
          endTime: a.endTime,
        })
      )

      // First-time setup: no existing availability → pre-fill Mon-Fri 9-5 defaults
      if (existingWindows.length === 0) {
        setWindows([...DEFAULT_WEEKDAY_SCHEDULE])
        setHasChanges(true) // Mark dirty so user knows to save
      } else {
        setWindows(existingWindows)
        setHasChanges(false)
      }

      // Set timezone from first availability if exists
      if (memberAvailability.availabilities.length > 0) {
        setTimezone(memberAvailability.availabilities[0].timezone)
      }
    } else if (memberAvailability === null) {
      // Explicitly null = no availability record exists → pre-fill defaults
      setWindows([...DEFAULT_WEEKDAY_SCHEDULE])
      setHasChanges(true)
    }
  }, [memberAvailability])

  const handleWindowsChange = useCallback((newWindows: AvailabilityWindowInput[]) => {
    setWindows(newWindows)
    setHasChanges(true)
  }, [])

  const handleTimezoneChange = useCallback((newTimezone: string) => {
    setTimezone(newTimezone)
    setHasChanges(true)
  }, [])

  const handleSave = async () => {
    await onSave({
      timezone,
      windows,
      isRecurring: true,
    })
    setHasChanges(false)
  }

  const handleAddBlockedTime = async (startTime: string, endTime: string, reason?: string) => {
    setIsAddingBlocked(true)
    try {
      await onAddBlockedTime(startTime, endTime, reason)
    } finally {
      setIsAddingBlocked(false)
    }
  }

  const handleRemoveBlockedTime = async (id: string) => {
    setRemovingBlockedId(id)
    try {
      await onRemoveBlockedTime(id)
    } finally {
      setRemovingBlockedId(null)
    }
  }

  const handleConnectCalendar = () => {
    // Redirect to Google OAuth to get calendar permissions
    apiClient.initiateGoogleLogin()
  }

  if (isLoading) {
    return (
      <div className={cn("flex flex-col items-center justify-center py-12", className)}>
        <Spinner size="lg" />
        <p className="mt-3 text-sm text-gray-500">{t("common.loading")}</p>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Google Calendar connection status - compact banner */}
      {!isLoadingCalendarStatus && (
        <div
          className={cn(
            "flex items-center justify-between rounded-lg px-3 py-2",
            calendarStatus?.hasCalendarScope
              ? "border border-green-200 bg-green-50"
              : "border border-amber-200 bg-amber-50"
          )}
        >
          <div className="flex items-center gap-2">
            {calendarStatus?.hasCalendarScope ? (
              <>
                <CheckIcon size="sm" className="text-green-600" />
                <span className="text-sm text-green-800">
                  {t("availability.calendarConnected")}
                </span>
              </>
            ) : (
              <>
                <WarningIcon size="sm" className="text-amber-600" />
                <span className="text-sm text-amber-800">
                  {t("availability.calendarNotConnected")}
                </span>
              </>
            )}
          </div>
          {!calendarStatus?.hasCalendarScope && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleConnectCalendar}
              className="text-xs"
            >
              {t("availability.connectCalendar")}
            </Button>
          )}
        </div>
      )}

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={(id) => setActiveTab(id as TabId)} />

      {/* Tab content */}
      <div className="h-[420px] overflow-y-auto">
        {activeTab === "schedule" && (
          <div className="space-y-4">
            {/* Timezone header banner */}
            <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-3 py-2">
              <div className="flex items-center gap-2">
                <ClockIcon size="sm" className="text-blue-600" />
                <span className="text-sm text-blue-800">
                  {t("availability.timezoneHeader", {
                    timezone: formatTimezoneDisplay(timezone, userTimezone),
                  })}
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab("settings")}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                {t("common.edit")}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{t("availability.weeklyScheduleDesc")}</p>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={!hasChanges || isSaving}
              >
                {isSaving ? <Spinner size="sm" /> : <CheckIcon size="sm" />}
                <span className="ml-2">{t("common.save")}</span>
              </Button>
            </div>
            <WeeklyAvailabilityGrid
              windows={windows}
              onChange={handleWindowsChange}
              disabled={isSaving}
            />
          </div>
        )}

        {activeTab === "blocked" && (
          <BlockedTimeList
            blockedTimes={memberAvailability?.blockedTimes || []}
            onAdd={handleAddBlockedTime}
            onRemove={handleRemoveBlockedTime}
            isAdding={isAddingBlocked}
            removingId={removingBlockedId}
          />
        )}

        {activeTab === "settings" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{t("availability.settingsDesc")}</p>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={!hasChanges || isSaving}
              >
                {isSaving ? <Spinner size="sm" /> : <CheckIcon size="sm" />}
                <span className="ml-2">{t("common.save")}</span>
              </Button>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                {t("availability.timezone")}
              </Label>
              <SearchableSelect
                value={timezone}
                onChange={(value) => handleTimezoneChange(value as string)}
                options={
                  COMMON_TIMEZONES.find((tz) => tz.value === timezone)
                    ? COMMON_TIMEZONES
                    : [...COMMON_TIMEZONES, { value: timezone, label: timezone }]
                }
                placeholder={t("availability.selectTimezone")}
                searchPlaceholder={t("account.searchTimezone")}
                size="sm"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
