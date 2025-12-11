"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  AIScreenCallConfig,
  AIScreenVideoConfig,
  AnalyzeCVConfig,
  HiringManagerScreenConfig,
  JourneyNotificationChannel,
  JourneyNotificationFormState,
  JourneyStepErrors,
  JourneyStepFormState,
  StepConfig,
} from "@/types/journey"
import { getStepSummary, STEP_TYPE_META } from "@/types/journey"

import { Button } from "../../atoms/button"
import { Checkbox } from "../../atoms/checkbox"
import {
  BrainIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DragHandleIcon,
  EmailIcon,
  LinearIcon,
  PhoneIcon,
  SendIcon,
  SlackIcon,
  TrashIcon,
  UsersIcon,
  VideoIcon,
} from "../../atoms/icons"
import { Input } from "../../atoms/input"
import { Label } from "../../atoms/label"
import { Select } from "../../atoms/select"
import { FormField } from "../../molecules/form-field"
import { NotificationList } from "../../molecules/notification-list"

interface JourneyStepCardProps {
  readonly step: JourneyStepFormState
  readonly index: number
  readonly isExpanded: boolean
  readonly onToggleExpand: () => void
  readonly onDelete: () => void
  readonly onUpdateConfig: (config: StepConfig) => void
  readonly onContinue?: () => void
  readonly error?: JourneyStepErrors
  // Notification handlers
  readonly onAddNotification: (stepId: string, channel: JourneyNotificationChannel) => void
  readonly onUpdateNotification: (
    stepId: string,
    notificationId: string,
    updates: Partial<JourneyNotificationFormState>
  ) => void
  readonly onDeleteNotification: (stepId: string, notificationId: string) => void
  readonly onToggleNotificationEnabled: (stepId: string, notificationId: string) => void
}

export function JourneyStepCard({
  step,
  index,
  isExpanded,
  onToggleExpand,
  onDelete,
  onUpdateConfig,
  onContinue,
  error,
  onAddNotification,
  onUpdateNotification,
  onDeleteNotification,
  onToggleNotificationEnabled,
}: JourneyStepCardProps) {
  const t = useTranslations()
  const meta = STEP_TYPE_META[step.type]
  const summary = getStepSummary(step)

  // Sortable hook for drag-and-drop
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  // Get the appropriate icon for the step type
  const StepIcon = {
    ANALYZE_CV: BrainIcon,
    AI_SCREEN_CALL: PhoneIcon,
    AI_SCREEN_VIDEO: VideoIcon,
    HIRING_MANAGER_SCREEN: UsersIcon,
    END: CheckCircleIcon,
  }[step.type]

  // Special END step rendering - simplified card
  if (step.type === "END") {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "rounded-sm border bg-gray-50 px-4 py-3",
          isDragging && "shadow-lg ring-2 ring-purple-500"
        )}
      >
        <div className="flex items-center gap-3">
          {/* Drag handle */}
          <Button
            variant="ghost"
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none p-0 text-gray-400 hover:text-gray-600 active:cursor-grabbing"
          >
            <DragHandleIcon size="sm" />
          </Button>

          {/* End icon */}
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200">
            <CheckCircleIcon size="sm" className="text-gray-600" />
          </div>

          {/* Info */}
          <div className="flex-1">
            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
              {t("journeys.help.endJourney")}
            </span>
            <p className="font-medium text-gray-700">{t("journeys.builder.journeyComplete")}</p>
          </div>

          {/* Delete button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="h-8 w-8 p-0 text-gray-400 hover:bg-red-50 hover:text-red-600"
            aria-label={t("journeys.builder.deleteStep")}
          >
            <TrashIcon size="sm" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-sm border bg-white shadow-sm transition-all",
        isDragging && "shadow-lg ring-2 ring-purple-500",
        !step.isEnabled && "opacity-60",
        error?.config && "border-red-300"
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "flex items-center gap-3 px-4 py-3",
          isExpanded && "border-b border-gray-100"
        )}
      >
        {/* Drag handle */}
        <Button
          variant="ghost"
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none p-0 text-gray-400 hover:text-gray-600 active:cursor-grabbing"
        >
          <DragHandleIcon size="sm" />
        </Button>

        {/* Step icon */}
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-sm", meta.colorClass)}>
          <StepIcon size="sm" />
        </div>

        {/* Step info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-400">
              {t("journeys.step")} {index + 1}
            </span>
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", meta.colorClass)}>
              {meta.label}
            </span>
          </div>
          <p className="truncate text-sm font-medium text-gray-900">{step.name}</p>
          {!isExpanded && (
            <>
              <p className="truncate text-xs text-gray-500">{summary}</p>
              <NotificationPreview notifications={step.notifications} t={t} />
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="h-8 w-8 p-0 text-gray-400 hover:bg-red-50 hover:text-red-600"
            aria-label={t("journeys.builder.deleteStep")}
          >
            <TrashIcon size="sm" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleExpand}
            className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
            aria-label={isExpanded ? t("journeys.builder.collapse") : t("journeys.builder.expand")}
          >
            {isExpanded ? <ChevronUpIcon size="sm" /> : <ChevronDownIcon size="sm" />}
          </Button>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="p-4">
          {/* Step-specific configuration */}
          {step.type === "ANALYZE_CV" && (
            <AnalyzeCVStepConfig
              config={step.config as AnalyzeCVConfig}
              onUpdate={onUpdateConfig}
              error={error?.config}
            />
          )}
          {step.type === "AI_SCREEN_CALL" && (
            <AIScreenCallStepConfig
              config={step.config as AIScreenCallConfig}
              onUpdate={onUpdateConfig}
              error={error?.config}
            />
          )}
          {step.type === "AI_SCREEN_VIDEO" && (
            <AIScreenVideoStepConfig
              config={step.config as AIScreenVideoConfig}
              onUpdate={onUpdateConfig}
              error={error?.config}
            />
          )}
          {step.type === "HIRING_MANAGER_SCREEN" && (
            <HiringManagerScreenStepConfig
              config={step.config as HiringManagerScreenConfig}
              onUpdate={onUpdateConfig}
              error={error?.config}
            />
          )}

          {/* Error message */}
          {error?.config && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {error.config}
            </p>
          )}

          {/* Notifications */}
          <NotificationList
            stepId={step.id}
            notifications={step.notifications}
            onAddNotification={onAddNotification}
            onUpdateNotification={onUpdateNotification}
            onDeleteNotification={onDeleteNotification}
            onToggleNotificationEnabled={onToggleNotificationEnabled}
          />

          {/* Continue button */}
          <div className="mt-4 flex justify-end border-t border-gray-100 pt-4">
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                onToggleExpand()
                onContinue?.()
              }}
            >
              {t("common.continue")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// Step configuration components

interface AnalyzeCVStepConfigProps {
  readonly config: AnalyzeCVConfig
  readonly onUpdate: (config: AnalyzeCVConfig) => void
  readonly error?: string
}

function AnalyzeCVStepConfig({ config, onUpdate }: AnalyzeCVStepConfigProps) {
  const t = useTranslations()

  return (
    <div className="space-y-4">
      <FormField label={t("journeys.stepTypes.minScore")}>
        <div className="flex items-center gap-4">
          <Input
            type="number"
            min={0}
            max={100}
            value={config.scoreThreshold || 70}
            onChange={(e) =>
              onUpdate({ ...config, scoreThreshold: parseInt(e.target.value) || 70 })
            }
            className="w-24"
          />
          <span className="text-sm text-gray-500">{t("journeys.stepTypes.outOf100")}</span>
        </div>
        <p className="mt-1 text-xs text-gray-500">{t("journeys.stepTypes.scoreBelowFail")}</p>
      </FormField>
      <div className="rounded-sm bg-amber-50 p-3">
        <p className="text-sm text-amber-700">{t("journeys.stepTypes.analyzeCVInfo")}</p>
      </div>
    </div>
  )
}

interface AIScreenCallStepConfigProps {
  readonly config: AIScreenCallConfig
  readonly onUpdate: (config: AIScreenCallConfig) => void
  readonly error?: string
}

function AIScreenCallStepConfig({ config, onUpdate }: AIScreenCallStepConfigProps) {
  const t = useTranslations()

  const languageOptions = [
    { value: "en", label: t("journeys.languages.en") },
    { value: "es", label: t("journeys.languages.es") },
    { value: "fr", label: t("journeys.languages.fr") },
    { value: "de", label: t("journeys.languages.de") },
    { value: "pt", label: t("journeys.languages.pt") },
  ]

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <FormField label={t("journeys.stepTypes.maxDuration")} className="w-32">
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={5}
              max={60}
              value={config.duration || 15}
              onChange={(e) => onUpdate({ ...config, duration: parseInt(e.target.value) || 15 })}
            />
            <span className="text-sm text-gray-500">{t("journeys.stepTypes.min")}</span>
          </div>
        </FormField>
        <FormField label={t("journeys.stepTypes.language")} className="flex-1">
          <Select
            options={languageOptions}
            value={config.language || "en"}
            onChange={(e) => onUpdate({ ...config, language: e.target.value })}
            size="md"
          />
        </FormField>
      </div>
      <div className="rounded-sm bg-blue-50 p-3">
        <p className="text-sm text-blue-700">{t("journeys.stepTypes.phoneInfo")}</p>
      </div>
    </div>
  )
}

interface AIScreenVideoStepConfigProps {
  readonly config: AIScreenVideoConfig
  readonly onUpdate: (config: AIScreenVideoConfig) => void
  readonly error?: string
}

function AIScreenVideoStepConfig({ config, onUpdate }: AIScreenVideoStepConfigProps) {
  const t = useTranslations()

  return (
    <div className="space-y-4">
      <FormField label={t("journeys.stepTypes.maxDuration")}>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={5}
            max={60}
            value={config.duration || 20}
            onChange={(e) => onUpdate({ ...config, duration: parseInt(e.target.value) || 20 })}
            className="w-24"
          />
          <span className="text-sm text-gray-500">{t("journeys.stepTypes.minutes")}</span>
        </div>
      </FormField>
      <FormField label={t("journeys.stepTypes.recording")}>
        <div className="flex cursor-pointer items-center gap-3">
          <Checkbox
            id="record-video"
            checked={config.recordVideo !== false}
            onCheckedChange={(checked) => onUpdate({ ...config, recordVideo: !!checked })}
          />
          <Label htmlFor="record-video" className="cursor-pointer text-sm text-gray-700">
            {t("journeys.stepTypes.recordVideoOption")}
          </Label>
        </div>
      </FormField>
      <div className="rounded-sm bg-cyan-50 p-3">
        <p className="text-sm text-cyan-700">{t("journeys.stepTypes.videoInfo")}</p>
      </div>
    </div>
  )
}

interface HiringManagerScreenStepConfigProps {
  readonly config: HiringManagerScreenConfig
  readonly onUpdate: (config: HiringManagerScreenConfig) => void
  readonly error?: string
}

function HiringManagerScreenStepConfig({ config, onUpdate }: HiringManagerScreenStepConfigProps) {
  const t = useTranslations()

  const meetingTypeOptions = [
    { value: "video_call", label: t("journeys.stepTypes.typeVideoCall") },
    { value: "phone", label: t("journeys.stepTypes.typePhone") },
    { value: "in_person", label: t("journeys.stepTypes.typeInPerson") },
  ]

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <FormField label={t("journeys.stepTypes.meetingType")} className="flex-1">
          <Select
            options={meetingTypeOptions}
            value={config.meetingType || "video_call"}
            onChange={(e) =>
              onUpdate({
                ...config,
                meetingType: e.target.value as HiringManagerScreenConfig["meetingType"],
              })
            }
            size="md"
          />
        </FormField>
        <FormField label={t("journeys.stepTypes.duration")} className="w-32">
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={15}
              max={120}
              value={config.duration || 30}
              onChange={(e) => onUpdate({ ...config, duration: parseInt(e.target.value) || 30 })}
            />
            <span className="text-sm text-gray-500">{t("journeys.stepTypes.min")}</span>
          </div>
        </FormField>
      </div>
      <div className="rounded-sm bg-green-50 p-3">
        <p className="text-sm text-green-700">{t("journeys.stepTypes.hiringManagerInfo")}</p>
      </div>
    </div>
  )
}

// Notification Preview Components (shown when step is collapsed)

interface NotificationPreviewProps {
  readonly notifications: JourneyNotificationFormState[]
  readonly t: ReturnType<typeof useTranslations>
}

function NotificationPreview({ notifications, t }: NotificationPreviewProps) {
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
      {/* Action icon with total count */}
      <div className="group relative flex items-center gap-1 text-gray-400">
        <SendIcon size="xs" />
        <span className="text-xs font-medium">{notifications.length}</span>
        {/* Tooltip */}
        <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-gray-900/90 px-2 py-0.5 text-xs whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100">
          {tooltipText}
        </span>
      </div>

      {/* Channel badges */}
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

      {/* Success/Failure indicators */}
      <div className="flex items-center gap-1.5 text-xs leading-none font-medium">
        {successCount > 0 && (
          <span className="flex items-center gap-0.5 text-green-600">
            <span>&#10003;</span>
            <span>{successCount}</span>
          </span>
        )}
        {failureCount > 0 && (
          <span className="flex items-center gap-0.5 text-red-600">
            <span>&#10007;</span>
            <span>{failureCount}</span>
          </span>
        )}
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
      <span
        className={cn("inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs", colors)}
      >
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
