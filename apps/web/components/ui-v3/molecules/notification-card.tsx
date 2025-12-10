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
} from "../atoms/icons"
import { Label } from "../atoms/label"
import { Select } from "../atoms/select"
import { Switch } from "../atoms/switch"
import { NotificationConfigEmail } from "./notification-config-email"
import { NotificationConfigLinear } from "./notification-config-linear"
import { NotificationConfigSlack } from "./notification-config-slack"

interface NotificationCardProps {
  notification: JourneyNotificationFormState
  isExpanded: boolean
  onToggleExpand: () => void
  onUpdate: (updates: Partial<JourneyNotificationFormState>) => void
  onDelete: () => void
  onToggleEnabled: () => void
}

const ChannelIcon = {
  EMAIL: EmailIcon,
  SLACK: SlackIcon,
  LINEAR: LinearIcon,
}

function getNotificationSummary(notification: JourneyNotificationFormState): string {
  switch (notification.channel) {
    case "EMAIL":
      if (notification.emailConfig?.recipient === "CUSTOM_EMAIL") {
        return notification.emailConfig.customEmail || "Custom email"
      }
      return (
        notification.emailConfig?.recipient?.toLowerCase().replace("_", " ") ||
        "Configure recipient"
      )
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

  const triggerOptions = [
    { value: "success", label: t("journeys.notifications.success") },
    { value: "failure", label: t("journeys.notifications.failure") },
    { value: "both", label: t("common.all") },
  ]

  return (
    <div
      className={cn(
        "rounded-sm border border-l-4 bg-white transition-all",
        !notification.isEnabled && "opacity-60",
        triggerMeta.borderClass
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-3 py-2">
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
            <Badge
              variant={
                notification.triggerOn === "success"
                  ? "success"
                  : notification.triggerOn === "failure"
                    ? "error"
                    : "neutral"
              }
            >
              {triggerMeta.label}
            </Badge>
          </div>
          {!isExpanded && (
            <p className="truncate text-xs text-gray-500">{getNotificationSummary(notification)}</p>
          )}
        </div>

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
          {/* Trigger selector */}
          <div className="mb-4">
            <Label className="mb-2 block">{t("journeys.actions.triggerWhen")}</Label>
            <Select
              options={triggerOptions}
              value={notification.triggerOn}
              onChange={(e) =>
                onUpdate({ triggerOn: e.target.value as "success" | "failure" | "both" })
              }
              size="md"
            />
          </div>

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
        </div>
      )}
    </div>
  )
}
