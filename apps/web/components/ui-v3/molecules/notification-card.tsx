"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  EmailNotificationConfig,
  JourneyNotificationFormState,
  LinearNotificationConfig,
  SlackNotificationConfig,
} from "@/types/journey"
import { NOTIFICATION_CHANNEL_META, NOTIFICATION_TRIGGER_META } from "@/types/journey"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  EmailIcon,
  LinearIcon,
  SlackIcon,
  TrashIcon,
  WarningIcon,
} from "../atoms/icons"
import { Switch } from "../atoms/switch"
import { NotificationConfigEmail } from "./notification-config-email"
import { NotificationConfigLinear } from "./notification-config-linear"
import { NotificationConfigSlack } from "./notification-config-slack"

interface NotificationCardProps {
  readonly notification: JourneyNotificationFormState
  readonly isDuplicate?: boolean
  readonly isExpanded: boolean
  readonly onToggleExpand: () => void
  readonly onUpdate: (updates: Partial<JourneyNotificationFormState>) => void
  readonly onDelete: () => void
  readonly onToggleEnabled: () => void
}

const ChannelIcon = {
  EMAIL: EmailIcon,
  SLACK: SlackIcon,
  LINEAR: LinearIcon,
}

// Get badge variant based on trigger type
function getTriggerBadgeVariant(triggerOn: string): "success" | "error" | "neutral" {
  if (triggerOn === "success") return "success"
  if (triggerOn === "failure") return "error"
  return "neutral"
}

function getNotificationSummary(notification: JourneyNotificationFormState): string {
  switch (notification.channel) {
    case "EMAIL": {
      const parts: string[] = []

      // Add template name
      if (notification.emailConfig?.templateName) {
        parts.push(notification.emailConfig.templateName)
      }

      // Add recipient
      if (notification.emailConfig?.recipient === "CUSTOM_EMAIL") {
        parts.push(notification.emailConfig.customEmail || "Custom email")
      } else if (notification.emailConfig?.recipient) {
        const recipientLabel = notification.emailConfig.recipient.toLowerCase().replace(/_/g, " ")
        parts.push(`to ${recipientLabel}`)
      }

      return parts.length > 0 ? parts.join(" → ") : "Configure email"
    }
    case "SLACK":
      return notification.slackConfig?.channelName || "Configure Slack channel"
    case "LINEAR":
      return notification.linearConfig?.teamName || "Configure Linear team"
    default:
      return "Configure notification"
  }
}

export function NotificationCard({
  notification,
  isDuplicate = false,
  isExpanded,
  onToggleExpand,
  onUpdate,
  onDelete,
  onToggleEnabled,
}: NotificationCardProps) {
  const t = useTranslations()
  const channelMeta = NOTIFICATION_CHANNEL_META[notification.channel]
  const triggerMeta = NOTIFICATION_TRIGGER_META[notification.triggerOn]
  const Icon = ChannelIcon[notification.channel]

  // Check if notification is fully configured
  const isConfigured = (() => {
    switch (notification.channel) {
      case "EMAIL":
        return !!(
          notification.emailConfig?.senderAccountId &&
          notification.emailConfig?.recipient &&
          notification.emailConfig?.templateId &&
          (notification.emailConfig?.recipient !== "CUSTOM_EMAIL" ||
            notification.emailConfig?.customEmail)
        )
      case "SLACK":
      case "LINEAR":
        return true // Coming soon, always valid for now
      default:
        return true
    }
  })()

  return (
    <div
      className={cn(
        "rounded-sm border border-l-4 bg-white transition-all",
        !notification.isEnabled && "opacity-60",
        !isConfigured || isDuplicate ? "border-l-amber-400" : triggerMeta.borderClass
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-3 py-2">
        {/* Clickable area: Icon + Info */}
        <Button
          variant="ghost"
          onClick={onToggleExpand}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-none p-0 text-left hover:bg-transparent"
        >
          {/* Channel Icon */}
          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-sm",
              channelMeta.colorClass
            )}
          >
            <Icon size="sm" />
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-900">{channelMeta.label}</span>
              <Badge variant={getTriggerBadgeVariant(notification.triggerOn)}>
                {triggerMeta.label}
              </Badge>
              {/* Warning badge when not configured */}
              {!isConfigured && (
                <Badge variant="warning" className="gap-0.5">
                  <WarningIcon size="xs" />
                  {t("common.incomplete")}
                </Badge>
              )}
              {/* Warning badge when duplicate */}
              {isDuplicate && (
                <Badge variant="warning" className="gap-0.5">
                  <WarningIcon size="xs" />
                  {t("common.duplicate")}
                </Badge>
              )}
            </div>
            {!isExpanded && (
              <p className="truncate text-xs text-gray-500">
                {getNotificationSummary(notification)}
              </p>
            )}
          </div>
        </Button>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Toggle switch */}
          <Switch checked={notification.isEnabled} onChange={onToggleEnabled} size="sm" />
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="h-7 w-7 p-0 text-gray-400 hover:bg-red-50 hover:text-red-600"
            title={t("common.delete")}
          >
            <TrashIcon size="xs" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleExpand}
            className="h-7 w-7 p-0 text-gray-400 hover:text-gray-600"
          >
            {isExpanded ? <ChevronUpIcon size="xs" /> : <ChevronDownIcon size="xs" />}
          </Button>
        </div>
      </div>

      {/* Expanded Configuration */}
      {isExpanded && (
        <div className="border-t border-gray-100 px-3 py-3">
          {/* Channel-specific config */}
          {notification.channel === "EMAIL" && (
            <NotificationConfigEmail
              config={notification.emailConfig}
              onUpdate={(emailConfig: EmailNotificationConfig) => onUpdate({ emailConfig })}
            />
          )}
          {notification.channel === "SLACK" && (
            <NotificationConfigSlack
              config={notification.slackConfig}
              onUpdate={(slackConfig: SlackNotificationConfig) => onUpdate({ slackConfig })}
            />
          )}
          {notification.channel === "LINEAR" && (
            <NotificationConfigLinear
              config={notification.linearConfig}
              onUpdate={(linearConfig: LinearNotificationConfig) => onUpdate({ linearConfig })}
            />
          )}

          {/* Action buttons */}
          <div className="mt-4 flex justify-end gap-2 border-t border-gray-100 pt-3">
            <Button
              size="sm"
              variant="outline"
              onClick={onDelete}
              className="border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50"
            >
              {t("common.delete")}
            </Button>
            <Button size="sm" disabled={!isConfigured || isDuplicate} onClick={onToggleExpand}>
              {t("common.save")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
