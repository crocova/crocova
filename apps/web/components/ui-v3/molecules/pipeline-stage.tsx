"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  JourneyNotificationFormState,
  JourneyStepFormState,
  JourneyStepType,
  JourneyTriggerType,
} from "@/types/journey"
import { STEP_TYPE_META, TRIGGER_TYPE_META } from "@/types/journey"

import { Button } from "../atoms/button"
import {
  BrainIcon,
  CheckCircleIcon,
  EmailIcon,
  LinearIcon,
  PhoneIcon,
  PlusIcon,
  SlackIcon,
  TrashIcon,
  TriggerIcon,
  UsersIcon,
  VideoIcon,
  WarningIcon,
} from "../atoms/icons"

// Icon mapping for step types
const STEP_ICONS: Record<
  JourneyStepType,
  React.ComponentType<{ size?: "xs" | "sm" | "md" | "lg"; className?: string }>
> = {
  ANALYZE_CV: BrainIcon,
  AI_SCREEN_CALL: PhoneIcon,
  AI_SCREEN_VIDEO: VideoIcon,
  HIRING_MANAGER_SCREEN: UsersIcon,
  END: CheckCircleIcon,
}

// Helper to check if a notification is properly configured
function isNotificationConfigured(notification: JourneyNotificationFormState): boolean {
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
}

// ============================================================================
// Pipeline Stage - Step Variant
// ============================================================================

interface PipelineStepStageProps {
  step: JourneyStepFormState
  index: number
  isSelected: boolean
  onClick: () => void
  hasError?: boolean
  isDraggable?: boolean
  onDelete?: () => void
}

export function PipelineStepStage({
  step,
  index,
  isSelected,
  onClick,
  hasError,
  isDraggable = true,
  onDelete,
}: PipelineStepStageProps) {
  const meta = STEP_TYPE_META[step.type]
  const Icon = STEP_ICONS[step.type]

  // Sortable hook for drag-and-drop
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id,
    disabled: !isDraggable,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const t = useTranslations()

  // Compute notification counts by channel
  const emailCount = step.notifications.filter((n) => n.channel === "EMAIL").length
  const slackCount = step.notifications.filter((n) => n.channel === "SLACK").length
  const linearCount = step.notifications.filter((n) => n.channel === "LINEAR").length
  const unconfiguredCount = step.notifications.filter((n) => !isNotificationConfigured(n)).length

  return (
    <Button
      ref={setNodeRef}
      style={style}
      type="button"
      variant="ghost"
      onClick={onClick}
      className={cn(
        "group relative flex h-auto min-w-[130px] flex-col items-center gap-2 rounded-xl border px-4 py-3",
        "overflow-visible",
        "transition-all duration-200 ease-out",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a800b7]/50 focus-visible:ring-offset-2",
        // Default state - softer borders and subtle hover
        !isSelected &&
          !hasError &&
          "border-gray-100 bg-white shadow-sm hover:border-purple-200 hover:bg-white hover:shadow-md",
        // Selected state - lighter purple tint
        isSelected &&
          "border-purple-200 bg-purple-50/70 shadow-sm ring-1 ring-purple-100 hover:bg-purple-50/70",
        // Error state
        hasError && !isSelected && "border-red-200 bg-red-50/50 hover:bg-red-50/50",
        // Dragging state
        isDragging && "cursor-grabbing opacity-60 shadow-lg ring-2 ring-purple-300",
        // Draggable cursor
        isDraggable && !isDragging && "cursor-grab",
        // Disabled state
        !step.isEnabled && "opacity-50"
      )}
      {...(isDraggable ? { ...attributes, ...listeners } : {})}
    >
      {/* Step number badge */}
      <div className="absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-semibold text-gray-500 shadow-sm ring-1 ring-gray-100">
        {index + 1}
      </div>

      {/* Icon */}
      <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", meta.colorClass)}>
        <Icon size="sm" />
      </div>

      {/* Label */}
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">{meta.label}</p>
      </div>

      {/* Action badges */}
      <div className="flex items-center justify-center gap-1">
        {step.notifications.length === 0 ? (
          <span className="text-[10px] text-gray-300">{t("journeys.actions.noActions")}</span>
        ) : (
          <>
            {/* Email count */}
            {emailCount > 0 && (
              <div className="flex items-center gap-0.5 rounded bg-blue-50 px-1.5 py-0.5">
                <EmailIcon size="xs" className="text-blue-500" />
                <span className="text-[10px] font-medium text-blue-600">{emailCount}</span>
              </div>
            )}
            {/* Slack count */}
            {slackCount > 0 && (
              <div className="flex items-center gap-0.5 rounded bg-purple-50 px-1.5 py-0.5">
                <SlackIcon size="xs" className="text-purple-500" />
                <span className="text-[10px] font-medium text-purple-600">{slackCount}</span>
              </div>
            )}
            {/* Linear count */}
            {linearCount > 0 && (
              <div className="flex items-center gap-0.5 rounded bg-indigo-50 px-1.5 py-0.5">
                <LinearIcon size="xs" className="text-indigo-500" />
                <span className="text-[10px] font-medium text-indigo-600">{linearCount}</span>
              </div>
            )}
            {/* Unconfigured warning */}
            {unconfiguredCount > 0 && (
              <div className="flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5">
                <WarningIcon size="xs" className="text-amber-500" />
                <span className="text-[10px] font-medium text-amber-600">{unconfiguredCount}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Error indicator */}
      {hasError && (
        <div className="absolute -top-1 -right-1">
          <WarningIcon size="sm" className="text-red-400" />
        </div>
      )}

      {/* Trash icon on hover (only when no error, deletable, and not END step) */}
      {onDelete && !hasError && step.type !== "END" && (
        <div
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.stopPropagation()
              e.preventDefault()
              onDelete()
            }
          }}
          className="absolute -top-1 -right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-100 text-red-500 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-200"
        >
          <TrashIcon size="xs" />
        </div>
      )}
    </Button>
  )
}

// ============================================================================
// Pipeline Stage - Trigger Variant
// ============================================================================

interface PipelineTriggerStageProps {
  triggerType: JourneyTriggerType
  jobPostingsCount?: number
  isSelected: boolean
  onClick: () => void
  hasError?: boolean
  notifications?: JourneyNotificationFormState[]
}

export function PipelineTriggerStage({
  triggerType,
  jobPostingsCount = 0,
  isSelected,
  onClick,
  hasError,
  notifications = [],
}: PipelineTriggerStageProps) {
  const t = useTranslations()
  const meta = TRIGGER_TYPE_META[triggerType]

  // Compute notification counts by channel
  const emailCount = notifications.filter((n) => n.channel === "EMAIL").length
  const slackCount = notifications.filter((n) => n.channel === "SLACK").length
  const linearCount = notifications.filter((n) => n.channel === "LINEAR").length
  const unconfiguredCount = notifications.filter((n) => !isNotificationConfigured(n)).length

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className={cn(
        "group relative flex h-auto min-w-[130px] flex-col items-center gap-2 rounded-xl border px-4 py-3",
        "overflow-visible",
        "transition-all duration-200 ease-out",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a800b7]/50 focus-visible:ring-offset-2",
        // Default state - softer borders and subtle hover
        !isSelected &&
          !hasError &&
          "border-gray-100 bg-white shadow-sm hover:border-purple-200 hover:bg-white hover:shadow-md",
        // Selected state - lighter purple tint
        isSelected &&
          "border-purple-200 bg-purple-50/70 shadow-sm ring-1 ring-purple-100 hover:bg-purple-50/70",
        // Error state
        hasError && !isSelected && "border-red-200 bg-red-50/50 hover:bg-red-50/50"
      )}
    >
      {/* START badge */}
      <div className="absolute -top-2 -left-2 flex h-5 items-center justify-center rounded-full bg-gradient-to-r from-[#a800b7] to-purple-500 px-2.5 text-xs font-semibold text-white shadow-sm">
        {t("journeys.trigger.start")}
      </div>

      {/* Icon */}
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-[#a800b7]">
        <TriggerIcon size="sm" />
      </div>

      {/* Label */}
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">{meta.label}</p>
        {triggerType === "APPLICATION_RECEIVED" && jobPostingsCount > 0 && (
          <p className="text-xs text-gray-400">
            {jobPostingsCount} {t("journeys.trigger.jobsSelected")}
            {jobPostingsCount !== 1 ? "" : ""}
          </p>
        )}
      </div>

      {/* Action badges */}
      <div className="flex flex-wrap items-center justify-center gap-1">
        {/* Setup needed warning for trigger */}
        {triggerType === "APPLICATION_RECEIVED" && jobPostingsCount === 0 && (
          <div className="flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5">
            <WarningIcon size="xs" className="text-amber-500" />
            <span className="text-[10px] font-medium text-amber-600">
              {t("journeys.trigger.setupNeeded")}
            </span>
          </div>
        )}
        {notifications.length === 0 &&
        (triggerType !== "APPLICATION_RECEIVED" || jobPostingsCount > 0) ? (
          <span className="text-[10px] text-gray-300">{t("journeys.actions.noActions")}</span>
        ) : notifications.length > 0 ? (
          <>
            {/* Email count */}
            {emailCount > 0 && (
              <div className="flex items-center gap-0.5 rounded bg-blue-50 px-1.5 py-0.5">
                <EmailIcon size="xs" className="text-blue-500" />
                <span className="text-[10px] font-medium text-blue-600">{emailCount}</span>
              </div>
            )}
            {/* Slack count */}
            {slackCount > 0 && (
              <div className="flex items-center gap-0.5 rounded bg-purple-50 px-1.5 py-0.5">
                <SlackIcon size="xs" className="text-purple-500" />
                <span className="text-[10px] font-medium text-purple-600">{slackCount}</span>
              </div>
            )}
            {/* Linear count */}
            {linearCount > 0 && (
              <div className="flex items-center gap-0.5 rounded bg-indigo-50 px-1.5 py-0.5">
                <LinearIcon size="xs" className="text-indigo-500" />
                <span className="text-[10px] font-medium text-indigo-600">{linearCount}</span>
              </div>
            )}
            {/* Unconfigured warning */}
            {unconfiguredCount > 0 && (
              <div className="flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5">
                <WarningIcon size="xs" className="text-amber-500" />
                <span className="text-[10px] font-medium text-amber-600">{unconfiguredCount}</span>
              </div>
            )}
          </>
        ) : null}
      </div>

      {/* Error indicator */}
      {hasError && (
        <div className="absolute -top-1 -right-1">
          <WarningIcon size="sm" className="text-red-400" />
        </div>
      )}
    </Button>
  )
}

// ============================================================================
// Pipeline Stage - Add New Variant
// ============================================================================

interface PipelineAddStageProps {
  onClick: () => void
  label?: string
}

export function PipelineAddStage({ onClick, label }: PipelineAddStageProps) {
  const t = useTranslations()
  const displayLabel = label || t("journeys.builder.addStep")

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className={cn(
        "flex h-auto min-w-[110px] flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-3",
        "border-gray-200 bg-gray-50/50 text-gray-400",
        "transition-all duration-200 ease-out",
        "hover:border-purple-300 hover:bg-purple-50/50 hover:text-[#a800b7]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a800b7]/50 focus-visible:ring-offset-2"
      )}
    >
      {/* Icon */}
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-dashed border-current bg-white">
        <PlusIcon size="sm" />
      </div>

      {/* Label */}
      <p className="text-xs font-medium">{displayLabel}</p>
    </Button>
  )
}
