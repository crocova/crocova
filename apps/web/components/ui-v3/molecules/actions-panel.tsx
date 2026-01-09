"use client"

import { useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  JourneyNotificationChannel,
  JourneyNotificationFormState,
  NotificationTriggerCondition,
} from "@/types/journey"
import { isDuplicateEmailNotification, NOTIFICATION_CHANNEL_META } from "@/types/journey"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { CheckCircleIcon, CloseIcon, EmailIcon, LinearIcon, SlackIcon } from "../atoms/icons"
import { NotificationCard } from "./notification-card"

interface ActionsPanelProps {
  readonly stepId: string
  readonly notifications: JourneyNotificationFormState[]
  readonly onAddNotification: (
    stepId: string,
    channel: JourneyNotificationChannel,
    triggerOn?: NotificationTriggerCondition
  ) => string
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

interface AddNotificationButtonsProps {
  readonly onAdd: (channel: JourneyNotificationChannel) => void
}

function AddNotificationButtons({ onAdd }: AddNotificationButtonsProps) {
  const t = useTranslations()

  const channels: { channel: JourneyNotificationChannel; disabled: boolean }[] = [
    { channel: "EMAIL", disabled: false },
    { channel: "SLACK", disabled: true },
    { channel: "LINEAR", disabled: true },
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {channels.map(({ channel, disabled }) => {
        const meta = NOTIFICATION_CHANNEL_META[channel]
        const Icon = ChannelIcon[channel]
        return (
          <Button
            key={channel}
            variant="ghost"
            size="sm"
            onClick={() => !disabled && onAdd(channel)}
            disabled={disabled}
            className={cn(
              "flex items-center gap-1.5 border border-dashed px-2.5 py-1.5 text-xs",
              disabled
                ? "cursor-not-allowed border-gray-200 text-gray-400"
                : "border-gray-300 text-gray-600 hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700"
            )}
          >
            <Icon size="xs" />
            <span>{meta.label}</span>
            {disabled && (
              <span className="text-[10px] text-gray-400">({t("common.comingSoon")})</span>
            )}
          </Button>
        )
      })}
    </div>
  )
}

export function ActionsPanel({
  stepId,
  notifications,
  onAddNotification,
  onUpdateNotification,
  onDeleteNotification,
  onToggleNotificationEnabled,
}: ActionsPanelProps) {
  const t = useTranslations()
  const [expandedNotificationId, setExpandedNotificationId] = useState<string | null>(null)

  // Trigger step (Application Received) doesn't have failure semantics
  // - ON_SUCCESS: Application received successfully → journey starts
  // - ON_FAILURE: Doesn't make sense - if application fails to be received, journey never starts
  const isTriggerStep = stepId === "trigger"

  // Filter notifications by trigger type
  const successNotifications = notifications.filter(
    (n) => n.triggerOn === "success" || n.triggerOn === "both"
  )
  const failureNotifications = notifications.filter(
    (n) => n.triggerOn === "failure" || n.triggerOn === "both"
  )

  const handleAddNotification = (
    channel: JourneyNotificationChannel,
    triggerOn: NotificationTriggerCondition
  ) => {
    const newId = onAddNotification(stepId, channel, triggerOn)
    // Auto-expand the newly added notification
    setExpandedNotificationId(newId)
  }

  return (
    <div className="space-y-6">
      {/* On Success Section (or "On Application Received" for trigger) */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100">
            <CheckCircleIcon size="xs" className="text-green-600" />
          </div>
          <Heading level={4} size="sm" className="text-gray-700">
            {isTriggerStep
              ? t("journeys.actions.onApplicationReceived")
              : t("journeys.actions.onSuccess")}
          </Heading>
          {successNotifications.length > 0 && (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
              {successNotifications.length}
            </span>
          )}
        </div>

        <div className="space-y-2">
          {successNotifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              isDuplicate={isDuplicateEmailNotification(notification, notifications)}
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
          ))}

          {/* Add buttons for success */}
          <div className="rounded-lg border border-dashed border-gray-200 bg-white p-3">
            <p className="mb-2 text-xs text-gray-500">
              {isTriggerStep
                ? t("journeys.actions.addTriggerAction")
                : t("journeys.actions.addSuccessAction")}
            </p>
            <AddNotificationButtons
              onAdd={(channel) => handleAddNotification(channel, "success")}
            />
          </div>
        </div>
      </div>

      {/* On Failure Section - Hidden for trigger step since it doesn't make semantic sense */}
      {!isTriggerStep && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100">
              <CloseIcon size="xs" className="text-red-600" />
            </div>
            <Heading level={4} size="sm" className="text-gray-700">
              {t("journeys.actions.onFailure")}
            </Heading>
            {failureNotifications.length > 0 && (
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                {failureNotifications.length}
              </span>
            )}
          </div>

          <div className="space-y-2">
            {failureNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                isDuplicate={isDuplicateEmailNotification(notification, notifications)}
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
            ))}

            {/* Add buttons for failure */}
            <div className="rounded-lg border border-dashed border-gray-200 bg-white p-3">
              <p className="mb-2 text-xs text-gray-500">{t("journeys.actions.addFailureAction")}</p>
              <AddNotificationButtons
                onAdd={(channel) => handleAddNotification(channel, "failure")}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
