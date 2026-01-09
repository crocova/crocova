"use client"

import * as React from "react"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  AnalyzeCVConfig,
  JourneyNotificationFormState,
  JourneyStepFormState,
  JourneyStepType,
  JourneyTriggerType,
  ScheduleInterviewConfig,
} from "@/types/journey"
import {
  isNotificationConfigured,
  isScheduleInterviewConfigured,
  STEP_TYPE_META,
  TRIGGER_TYPE_META,
} from "@/types/journey"

import { Button } from "../atoms/button"
import {
  BrainIcon,
  CalendarIcon,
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
  APPLICATION_RECEIVED: TriggerIcon, // Internal trigger step
  ANALYZE_CV: BrainIcon,
  AI_SCREEN_CALL: PhoneIcon,
  AI_SCREEN_VIDEO: VideoIcon,
  HIRING_MANAGER_SCREEN: UsersIcon,
  SCHEDULE_INTERVIEW: CalendarIcon,
  END: CheckCircleIcon,
}

// ============================================================================
// Pipeline Stage - Step Variant
// ============================================================================

// Size variants for adaptive pipeline sizing based on step count
export type PipelineSizeVariant = "default" | "medium" | "large"

// Helper to get size classes based on variant
const SIZE_CLASSES: Record<PipelineSizeVariant, { width: string; padding: string }> = {
  default: { width: "min-w-[130px]", padding: "px-4 py-3" },
  medium: { width: "min-w-[150px]", padding: "px-5 py-3.5" },
  large: { width: "min-w-[180px]", padding: "px-6 py-4" },
}

interface PipelineStepStageProps {
  readonly step: JourneyStepFormState
  readonly index: number
  readonly isSelected: boolean
  readonly isHovered?: boolean
  readonly onClick: () => void
  readonly hasError?: boolean
  readonly isDraggable?: boolean
  readonly onDelete?: () => void
  readonly size?: PipelineSizeVariant
  /** Whether to show "Setup needed" badge for unconfigured steps. Default true. */
  readonly showSetupBadge?: boolean
}

export function PipelineStepStage({
  step,
  index,
  isSelected,
  isHovered = false,
  onClick,
  hasError,
  isDraggable = true,
  onDelete,
  size = "default",
  showSetupBadge = true,
}: PipelineStepStageProps) {
  const meta = STEP_TYPE_META[step.type]
  const sizeClasses = SIZE_CLASSES[size]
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

  // Check if step needs setup (missing required configuration)
  // Skip this check in read-only mode (applications view) where config isn't loaded
  const needsSetup = React.useMemo(() => {
    if (!showSetupBadge) return false

    if (step.type === "ANALYZE_CV") {
      const config = step.config as AnalyzeCVConfig
      return !config.criteria || config.criteria.length === 0
    }

    if (step.type === "SCHEDULE_INTERVIEW") {
      const config = step.config as ScheduleInterviewConfig
      return !isScheduleInterviewConfigured(config)
    }

    return false
  }, [step.type, step.config, showSetupBadge])

  // Keyboard handler for accessibility (Enter/Space triggers click)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onClick()
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "group relative flex h-auto cursor-pointer flex-col items-center gap-2 rounded-xl border",
        sizeClasses.width,
        sizeClasses.padding,
        "overflow-visible",
        "transition-all duration-200 ease-out",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a800b7]/50 focus-visible:ring-offset-2",
        // Default state - softer borders and subtle hover
        !isSelected &&
          !isHovered &&
          !hasError &&
          "border-gray-100 bg-white shadow-sm hover:border-purple-200 hover:bg-white hover:shadow-md",
        // Hovered state (external hover from parent) - purple tint
        isHovered && !isSelected && !hasError && "border-purple-200 bg-purple-50/70 shadow-md",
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
      // dnd-kit attributes includes tabIndex, spread first then override if needed
      {...(isDraggable ? { ...attributes, ...listeners } : { tabIndex: 0 })}
    >
      {/* Step number badge */}
      <div className="absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-semibold text-gray-500 shadow-sm ring-1 ring-gray-100">
        {index + 1}
      </div>

      {/* Icon with optional human review badge */}
      <div className="relative">
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", meta.colorClass)}>
          <Icon size="sm" />
        </div>
      </div>

      {/* Label */}
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">{step.overrideName || meta.label}</p>
      </div>

      {/* Action badges */}
      <div className="flex flex-wrap items-center justify-center gap-1">
        {/* Setup needed warning for ANALYZE_CV */}
        {needsSetup && (
          <div className="flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5">
            <WarningIcon size="xs" className="text-amber-500" />
            <span className="text-[10px] font-medium text-amber-600">
              {t("journeys.trigger.setupNeeded")}
            </span>
          </div>
        )}
        {step.notifications.length === 0 && !needsSetup ? (
          <span className="text-[10px] text-gray-300">{t("journeys.actions.noActions")}</span>
        ) : step.notifications.length > 0 ? (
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

      {/* Trash icon on hover (only when no error, deletable, and not END step) */}
      {onDelete && !hasError && step.type !== "END" && (
        <Button
          type="button"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="absolute -top-1 -right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-100 p-0 text-red-500 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-200"
        >
          <TrashIcon size="xs" />
        </Button>
      )}
    </div>
  )
}

// ============================================================================
// Pipeline Stage - Trigger Variant
// ============================================================================

interface PipelineTriggerStageProps {
  readonly triggerType: JourneyTriggerType
  readonly jobPostingsCount?: number
  readonly isSelected: boolean
  readonly onClick: () => void
  readonly hasError?: boolean
  readonly notifications?: JourneyNotificationFormState[]
  readonly size?: PipelineSizeVariant
}

export function PipelineTriggerStage({
  triggerType,
  jobPostingsCount = 0,
  isSelected,
  onClick,
  hasError,
  notifications = [],
  size = "default",
}: PipelineTriggerStageProps) {
  const t = useTranslations()
  const meta = TRIGGER_TYPE_META[triggerType]
  const sizeClasses = SIZE_CLASSES[size]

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
        "group relative flex h-auto flex-col items-center gap-2 rounded-xl border",
        sizeClasses.width,
        sizeClasses.padding,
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
  readonly onClick: () => void
  readonly label?: string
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
