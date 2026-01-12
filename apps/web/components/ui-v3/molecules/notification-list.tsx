"use client"

import { useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { JourneyNotificationChannel, JourneyNotificationFormState } from "@/types/journey"
import { NOTIFICATION_CHANNEL_META } from "@/types/journey"

import { Button } from "../atoms/button"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  EmailIcon,
  LinearIcon,
  PlusIcon,
  SendIcon,
  SlackIcon,
} from "../atoms/icons"
import { NotificationCard } from "./notification-card"

interface NotificationListProps {
  readonly stepId: string
  readonly notifications: JourneyNotificationFormState[]
  readonly onAddNotification: (stepId: string, channel: JourneyNotificationChannel) => void
  readonly onUpdateNotification: (
    stepId: string,
    notificationId: string,
    updates: Partial<JourneyNotificationFormState>
  ) => void
  readonly onDeleteNotification: (stepId: string, notificationId: string) => void
  readonly onToggleNotificationEnabled: (stepId: string, notificationId: string) => void
}

const ChannelIcon = {
  EMAIL: EmailIcon,
  SLACK: SlackIcon,
  LINEAR: LinearIcon,
}

// Small badge showing channel icon with count
function ChannelBadge({
  channel,
  count,
  label,
}: {
  readonly channel: JourneyNotificationChannel
  readonly count: number
  readonly label: string
}) {
  const Icon = ChannelIcon[channel]
  const colors = {
    EMAIL: "bg-blue-50 text-blue-600",
    SLACK: "bg-purple-50 text-purple-600",
    LINEAR: "bg-gray-100 text-gray-700",
  }[channel]

  return (
    <span className="group relative">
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

export function NotificationList({
  stepId,
  notifications,
  onAddNotification,
  onUpdateNotification,
  onDeleteNotification,
  onToggleNotificationEnabled,
}: NotificationListProps) {
  const t = useTranslations()
  const [isExpanded, setIsExpanded] = useState(false)
  const [expandedNotificationId, setExpandedNotificationId] = useState<string | null>(null)
  const [showChannelSelector, setShowChannelSelector] = useState(false)

  const enabledCount = notifications.filter((n) => n.isEnabled).length
  const successCount = notifications.filter(
    (n) => n.triggerOn === "success" || n.triggerOn === "both"
  ).length
  const failureCount = notifications.filter(
    (n) => n.triggerOn === "failure" || n.triggerOn === "both"
  ).length

  // Channel counts for collapsed preview
  const emailCount = notifications.filter((n) => n.channel === "EMAIL").length
  const slackCount = notifications.filter((n) => n.channel === "SLACK").length
  const linearCount = notifications.filter((n) => n.channel === "LINEAR").length

  const handleAddNotification = (channel: JourneyNotificationChannel) => {
    onAddNotification(stepId, channel)
    setShowChannelSelector(false)
    setIsExpanded(true)
  }

  return (
    <div className="mt-4 border-t border-gray-200 pt-4">
      {/* Header */}
      <Button
        variant="ghost"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between text-left hover:bg-transparent"
      >
        <div className="flex items-center gap-2">
          <SendIcon size="sm" className="text-purple-500" />
          <span className="text-sm font-medium text-gray-900">{t("journeys.actions.title")}</span>
          {notifications.length > 0 && (
            <>
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                {enabledCount}/{notifications.length}
              </span>
              {/* Channel badges - shown when collapsed */}
              {!isExpanded && (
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
              )}
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <div className="flex items-center gap-1 text-xs">
              {successCount > 0 && (
                <span className="rounded bg-green-100 px-1.5 py-0.5 text-green-700">
                  {successCount} {t("journeys.notifications.success").toLowerCase()}
                </span>
              )}
              {failureCount > 0 && (
                <span className="rounded bg-red-100 px-1.5 py-0.5 text-red-700">
                  {failureCount} {t("journeys.notifications.failure").toLowerCase()}
                </span>
              )}
            </div>
          )}
          {isExpanded ? (
            <ChevronUpIcon size="sm" className="text-gray-400" />
          ) : (
            <ChevronDownIcon size="sm" className="text-gray-400" />
          )}
        </div>
      </Button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="mt-3 space-y-2">
          {/* Action Cards */}
          {notifications.length === 0 ? (
            <div className="rounded-sm border border-dashed border-gray-200 bg-gray-50 p-4 text-center">
              <SendIcon size="md" className="mx-auto mb-2 text-gray-300" />
              <p className="text-sm text-gray-500">{t("journeys.actions.empty")}</p>
              <p className="text-xs text-gray-400">{t("journeys.actions.emptyHint")}</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                isExpanded={expandedNotificationId === notification.id}
                onToggleExpand={() =>
                  setExpandedNotificationId(
                    expandedNotificationId === notification.id ? null : notification.id
                  )
                }
                onUpdate={(updates) => onUpdateNotification(stepId, notification.id, updates)}
                onDelete={() => onDeleteNotification(stepId, notification.id)}
                onToggleEnabled={() => onToggleNotificationEnabled(stepId, notification.id)}
              />
            ))
          )}

          {/* Add Action Button */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowChannelSelector(!showChannelSelector)}
              className="w-full border border-dashed border-gray-300 text-gray-500 hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700"
            >
              <PlusIcon size="xs" className="mr-1" />
              {t("journeys.actions.add")}
            </Button>

            {/* Channel Selector Dropdown */}
            {showChannelSelector && (
              <>
                {/* Backdrop to close dropdown */}
                <div className="fixed inset-0 z-10" onClick={() => setShowChannelSelector(false)} />
                <div className="absolute top-full right-0 left-0 z-20 mt-1 rounded-sm border bg-white p-2 shadow-lg">
                  {(["EMAIL", "SLACK", "LINEAR"] as JourneyNotificationChannel[]).map((channel) => {
                    const meta = NOTIFICATION_CHANNEL_META[channel]
                    const Icon = ChannelIcon[channel]
                    const isDisabled = channel === "SLACK" || channel === "LINEAR"
                    return (
                      <Button
                        key={channel}
                        variant="ghost"
                        onClick={() => !isDisabled && handleAddNotification(channel)}
                        disabled={isDisabled}
                        className={cn(
                          "flex h-auto w-full items-center justify-start gap-3 rounded-sm px-3 py-2 text-left",
                          isDisabled ? "cursor-not-allowed opacity-50" : "hover:bg-gray-50"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-sm",
                            meta.colorClass
                          )}
                        >
                          <Icon size="sm" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {meta.label}
                            {isDisabled && (
                              <span className="ml-1 text-xs text-gray-400">
                                ({t("common.comingSoon")})
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-gray-500">{meta.description}</p>
                        </div>
                      </Button>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
