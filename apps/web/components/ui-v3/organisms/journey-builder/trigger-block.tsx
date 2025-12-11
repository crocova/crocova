"use client"

import type { JobPostingSummaryDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  JourneyNotificationChannel,
  JourneyNotificationFormState,
  JourneyTriggerType,
  TriggerConfig,
  TriggerConfigApplicationReceived,
} from "@/types/journey"

import { Button } from "../../atoms/button"
import { Dropdown } from "../../atoms/dropdown"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  EmailIcon,
  LinearIcon,
  SendIcon,
  SlackIcon,
  TriggerIcon,
} from "../../atoms/icons"
import { Label } from "../../atoms/label"
import { MultiSelectDropdown } from "../../atoms/multi-select-dropdown"
import { NotificationList } from "../../molecules/notification-list"

interface TriggerBlockProps {
  readonly triggerType: JourneyTriggerType
  readonly triggerConfig: TriggerConfig
  readonly onTriggerTypeChange: (type: JourneyTriggerType) => void
  readonly onTriggerConfigChange: (config: TriggerConfig) => void
  readonly jobPostings: JobPostingSummaryDto[]
  readonly isLoadingJobPostings?: boolean
  readonly isExpanded: boolean
  readonly onToggleExpand: () => void
  readonly onContinue?: () => void
  readonly error?: string
  readonly highlightMessage?: boolean
  // Notification props
  readonly notifications: JourneyNotificationFormState[]
  readonly onAddNotification: (channel: JourneyNotificationChannel) => void
  readonly onUpdateNotification: (
    notificationId: string,
    updates: Partial<JourneyNotificationFormState>
  ) => void
  readonly onDeleteNotification: (notificationId: string) => void
  readonly onToggleNotificationEnabled: (notificationId: string) => void
}

// Notification Preview Component (same style as step-card)
interface TriggerNotificationPreviewProps {
  readonly notifications: JourneyNotificationFormState[]
  readonly t: ReturnType<typeof useTranslations>
}

function TriggerNotificationPreview({ notifications, t }: TriggerNotificationPreviewProps) {
  const emailCount = notifications.filter((n) => n.channel === "EMAIL").length
  const slackCount = notifications.filter((n) => n.channel === "SLACK").length
  const linearCount = notifications.filter((n) => n.channel === "LINEAR").length
  const successCount = notifications.filter(
    (n) => n.triggerOn === "success" || n.triggerOn === "both"
  ).length
  const failureCount = notifications.filter(
    (n) => n.triggerOn === "failure" || n.triggerOn === "both"
  ).length

  const tooltipText =
    notifications.length === 1
      ? t("journeys.actions.configured", { count: 1 })
      : t("journeys.actions.configuredPlural", { count: notifications.length })

  return (
    <div className="mt-1 flex items-center gap-2">
      <div className="group relative flex items-center gap-1 text-gray-400">
        <SendIcon size="xs" />
        <span className="text-xs">{notifications.length}</span>
        {/* Tooltip */}
        <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-gray-900/90 px-2 py-0.5 text-xs whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100">
          {tooltipText}
        </span>
      </div>
      <div className="flex items-center gap-1">
        {emailCount > 0 && (
          <ChannelBadge
            channel={"EMAIL" as JourneyNotificationChannel}
            count={emailCount}
            label={t("common.email")}
          />
        )}
        {slackCount > 0 && (
          <ChannelBadge
            channel={"SLACK" as JourneyNotificationChannel}
            count={slackCount}
            label={t("common.slack")}
          />
        )}
        {linearCount > 0 && (
          <ChannelBadge
            channel={"LINEAR" as JourneyNotificationChannel}
            count={linearCount}
            label={t("common.linear")}
          />
        )}
      </div>
      <div className="flex items-center gap-1 text-xs leading-none">
        {successCount > 0 && <span className="text-green-600">✓{successCount}</span>}
        {failureCount > 0 && <span className="text-red-600">✗{failureCount}</span>}
      </div>
    </div>
  )
}

function ChannelBadge({
  channel,
  count,
  label,
}: {
  channel: JourneyNotificationChannel
  count: number
  label: string
}) {
  const Icon = { EMAIL: EmailIcon, SLACK: SlackIcon, LINEAR: LinearIcon }[channel]
  const colors = {
    EMAIL: "bg-blue-50 text-blue-600",
    SLACK: "bg-purple-50 text-purple-600",
    LINEAR: "bg-gray-100 text-gray-700",
  }[channel]

  return (
    <span className="group relative inline-flex items-center">
      <span className={cn("inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-xs", colors)}>
        <Icon size="xs" />
        <span>{count}</span>
      </span>
      {/* Instant CSS tooltip */}
      <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-gray-900/90 px-2 py-0.5 text-xs whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100">
        {label}
      </span>
    </span>
  )
}

export function TriggerBlock({
  triggerType,
  triggerConfig,
  onTriggerTypeChange,
  onTriggerConfigChange,
  jobPostings,
  isLoadingJobPostings,
  isExpanded,
  onToggleExpand,
  onContinue,
  error,
  highlightMessage,
  notifications,
  onAddNotification,
  onUpdateNotification,
  onDeleteNotification,
  onToggleNotificationEnabled,
}: TriggerBlockProps) {
  const t = useTranslations()

  // Trigger type options with "coming soon" disabled options
  const triggerOptions = [
    { value: "APPLICATION_RECEIVED", label: t("journeys.trigger.applicationReceived") },
    {
      value: "GREENHOUSE",
      label: t("journeys.trigger.greenhouseComingSoon"),
      disabled: true,
    },
    {
      value: "WORKABLE",
      label: t("journeys.trigger.workableComingSoon"),
      disabled: true,
    },
  ]

  // Get current trigger label
  const currentTriggerLabel =
    triggerOptions.find((o) => o.value === triggerType)?.label ||
    t("journeys.trigger.applicationReceived")

  // Cast to application received config for easy access
  const appReceivedConfig = triggerConfig as TriggerConfigApplicationReceived

  // Get selected count
  const selectedCount = appReceivedConfig.jobPostingIds?.length || 0

  // Build options for MultiSelectDropdown
  const jobPostingOptions = jobPostings.map((jp) => ({
    value: jp.id,
    label: jp.title,
    description: jp.department?.name,
    badge: {
      label: jp.status.charAt(0) + jp.status.slice(1).toLowerCase(),
      colorClass: cn(
        jp.status === "PUBLISHED" && "bg-green-100 text-green-700",
        jp.status === "DRAFT" && "bg-amber-100 text-amber-700",
        jp.status === "CLOSED" && "bg-gray-100 text-gray-700"
      ),
    },
  }))

  // Handle job posting selection change
  const handleJobPostingChange = (ids: string[]) => {
    onTriggerConfigChange({
      ...triggerConfig,
      jobPostingIds: ids,
    } as TriggerConfig)
  }

  // Build selected count text
  const selectedCountText =
    selectedCount === 0
      ? t("journeys.trigger.noJobPostingsSelected")
      : selectedCount === 1
        ? t("journeys.trigger.jobPostingsSelected", { count: selectedCount })
        : t("journeys.trigger.jobPostingsSelectedPlural", { count: selectedCount })

  return (
    <div
      className={cn(
        "rounded-sm border bg-white shadow-sm transition-all",
        error && "border-red-300"
      )}
    >
      {/* Header - Always visible */}
      <div
        className={cn(
          "flex items-center gap-3 px-4 py-3",
          isExpanded && "border-b border-gray-100"
        )}
      >
        {/* Purple icon badge */}
        <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-purple-100">
          <TriggerIcon size="sm" className="text-purple-600" />
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
              {t("journeys.trigger.start")}
            </span>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-purple-500" />
            </span>
          </div>
          <p className="font-medium text-gray-900">{currentTriggerLabel}</p>
          {!isExpanded && (
            <>
              <p className="truncate text-xs text-gray-500">{selectedCountText}</p>
              <TriggerNotificationPreview notifications={notifications} t={t} />
            </>
          )}
        </div>

        {/* Expand/Collapse */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleExpand}
          className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
          aria-label={isExpanded ? t("journeys.trigger.collapse") : t("journeys.trigger.expand")}
        >
          {isExpanded ? <ChevronUpIcon size="sm" /> : <ChevronDownIcon size="sm" />}
        </Button>
      </div>

      {/* Expanded Configuration */}
      {isExpanded && (
        <div className="space-y-4 p-4">
          {/* Trigger Type Dropdown */}
          <div>
            <Label className="mb-1.5 block text-sm font-medium text-gray-700">
              {t("journeys.trigger.type")}
            </Label>
            <Dropdown
              options={triggerOptions}
              value={triggerType}
              onChange={(value) => onTriggerTypeChange(value as JourneyTriggerType)}
              size="md"
              fullWidth
            />
            <p className="mt-1.5 text-xs text-gray-500">{t("journeys.trigger.typeDesc")}</p>
          </div>

          {/* Job Posting Selector - always shown for APPLICATION_RECEIVED */}
          {triggerType === "APPLICATION_RECEIVED" && (
            <div className="space-y-3 border-t border-gray-200 pt-4">
              <Label className="block text-sm font-medium text-gray-700">
                {t("journeys.trigger.selectJobPostings")}
              </Label>

              <MultiSelectDropdown
                options={jobPostingOptions}
                values={appReceivedConfig.jobPostingIds || []}
                onChange={handleJobPostingChange}
                placeholder={t("journeys.trigger.selectJobPostingsPlaceholder")}
                showSelectAll
                isLoading={isLoadingJobPostings}
                emptyMessage={t("journeys.trigger.noJobPostings")}
                error={!!error}
                fullWidth
                maxVisibleChips={3}
              />

              {/* Validation message */}
              {selectedCount === 0 && (
                <p
                  className={cn(
                    "text-xs text-amber-600 transition-all duration-300",
                    highlightMessage && "animate-pulse rounded bg-amber-100 px-2 py-1 font-medium"
                  )}
                >
                  {t("journeys.trigger.selectAtLeastOne")}
                </p>
              )}
            </div>
          )}

          {/* Notifications */}
          <NotificationList
            stepId="trigger"
            notifications={notifications}
            onAddNotification={(_, channel) => onAddNotification(channel)}
            onUpdateNotification={(_, notificationId, updates) =>
              onUpdateNotification(notificationId, updates)
            }
            onDeleteNotification={(_, notificationId) => onDeleteNotification(notificationId)}
            onToggleNotificationEnabled={(_, notificationId) =>
              onToggleNotificationEnabled(notificationId)
            }
          />

          {/* Error message */}
          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          {/* Continue button */}
          <div className="mt-4 flex justify-end border-t border-gray-100 pt-4">
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                onToggleExpand()
                onContinue?.()
              }}
              disabled={selectedCount === 0}
            >
              {t("common.continue")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
