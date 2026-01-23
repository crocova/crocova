"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Heading } from "../atoms/heading"
import {
  BrainIcon,
  CalendarIcon,
  CheckCircleIcon,
  MailIcon,
  PhoneIcon,
  PlayIcon,
  TriggerIcon,
  UsersIcon,
  VideoIcon,
  WarningIcon,
} from "../atoms/icons"
import { ApplicationCard, ApplicationCardData, StepType } from "./application-card"

// Column type to differentiate special columns
export type ColumnType = "step" | "completed" | "uncompleted" | "unknown"

export interface KanbanColumnData {
  id: string
  name: string
  type: ColumnType
  stepType?: StepType
  requiresApproval?: boolean
  applications: ApplicationCardData[]
}

interface KanbanColumnProps {
  readonly column: KanbanColumnData
  readonly isHighlighted?: boolean
  readonly hideHeader?: boolean
  readonly onApprove?: (applicationId: string) => void
  readonly onReject?: (applicationId: string) => void
  readonly onCardClick?: (applicationId: string) => void
}

// Step type icons for column headers - exported for use in KanbanBoard
export const STEP_ICONS: Record<
  StepType | "TRIGGER" | "COMPLETED" | "UNCOMPLETED" | "UNKNOWN",
  React.ComponentType<{ size?: "xs" | "sm"; className?: string }>
> = {
  APPLICATION_RECEIVED: TriggerIcon, // Internal: trigger step
  ANALYZE_CV: BrainIcon,
  AI_SCREEN_CALL: PhoneIcon,
  AI_SCREEN_VIDEO: VideoIcon,
  HIRING_MANAGER_SCREEN: UsersIcon,
  SCHEDULE_INTERVIEW: CalendarIcon,
  END: CheckCircleIcon,
  TRIGGER: PlayIcon,
  COMPLETED: CheckCircleIcon,
  UNCOMPLETED: WarningIcon,
  UNKNOWN: WarningIcon,
}

// Column styles - using background tones instead of borders - exported for use in KanbanBoard
export const COLUMN_STYLES: Record<
  ColumnType,
  { columnBg: string; headerBg: string; text: string; iconBg: string }
> = {
  step: {
    columnBg: "bg-gray-50/50",
    headerBg: "bg-gray-100",
    text: "text-gray-700",
    iconBg: "bg-white",
  },
  completed: {
    columnBg: "bg-green-50/50",
    headerBg: "bg-green-100",
    text: "text-green-700",
    iconBg: "bg-green-50",
  },
  uncompleted: {
    columnBg: "bg-red-50/50",
    headerBg: "bg-red-100",
    text: "text-red-700",
    iconBg: "bg-red-50",
  },
  unknown: {
    columnBg: "bg-amber-50/50",
    headerBg: "bg-amber-100",
    text: "text-amber-700",
    iconBg: "bg-amber-50",
  },
}

// Count badge styles by column type
const COUNT_BADGE_STYLES: Record<ColumnType, string> = {
  uncompleted: "bg-red-100 text-red-700",
  completed: "bg-green-100 text-green-700",
  step: "bg-purple-100 text-purple-700",
  unknown: "bg-purple-100 text-purple-700",
}

function getCountBadgeClass(columnType: ColumnType, count: number): string {
  const base =
    "flex h-6 min-w-[1.5rem] items-center justify-center rounded-full px-2 text-xs font-medium"
  if (count === 0) return cn(base, "bg-gray-100 text-gray-500")
  return cn(base, COUNT_BADGE_STYLES[columnType])
}

// Empty state configuration by column type
const EMPTY_STATE_CONFIG: Record<
  ColumnType,
  {
    containerClass: string
    ringClass: string
    iconClass: string
    textClass: string
    primaryKey: string
    secondaryKey: string
  }
> = {
  step: {
    containerClass: "border-gray-200 bg-gradient-to-b from-gray-50 to-gray-100/50",
    ringClass: "ring-1 ring-gray-100",
    iconClass: "text-gray-300",
    textClass: "text-gray-600",
    primaryKey: "journeys.applications.emptyState.noApplicationsInStep",
    secondaryKey: "journeys.applications.emptyState.applicantsWillAppear",
  },
  completed: {
    containerClass: "border-green-200 bg-gradient-to-b from-green-50/50 to-green-100/30",
    ringClass: "ring-1 ring-green-100",
    iconClass: "text-green-300",
    textClass: "text-green-700",
    primaryKey: "journeys.applications.emptyState.noCompletedYet",
    secondaryKey: "journeys.applications.emptyState.successfulApplicants",
  },
  uncompleted: {
    containerClass: "border-red-200 bg-gradient-to-b from-red-50/50 to-red-100/30",
    ringClass: "ring-1 ring-red-100",
    iconClass: "text-red-300",
    textClass: "text-red-700",
    primaryKey: "journeys.applications.emptyState.noUncompletedYet",
    secondaryKey: "journeys.applications.emptyState.uncompletedApplicantsInfo",
  },
  unknown: {
    containerClass: "border-amber-200 bg-gradient-to-b from-amber-50/50 to-amber-100/30",
    ringClass: "ring-1 ring-amber-100",
    iconClass: "text-amber-300",
    textClass: "text-amber-700",
    primaryKey: "journeys.applications.emptyState.noUnknownStep",
    secondaryKey: "journeys.applications.emptyState.unknownStepInfo",
  },
}

// Get the appropriate icon for a column
function getColumnIcon(column: KanbanColumnData) {
  if (column.type === "completed") return STEP_ICONS.COMPLETED
  if (column.type === "uncompleted") return STEP_ICONS.UNCOMPLETED
  if (column.type === "unknown") return STEP_ICONS.UNKNOWN
  if (column.stepType) return STEP_ICONS[column.stepType]
  return STEP_ICONS.TRIGGER
}

// Map column type to empty state icon
const EMPTY_STATE_ICONS = {
  step: MailIcon,
  completed: CheckCircleIcon,
  uncompleted: WarningIcon,
  unknown: WarningIcon,
} as const

export function KanbanColumn({
  column,
  isHighlighted = false,
  hideHeader = false,
  onApprove,
  onReject,
  onCardClick,
}: KanbanColumnProps) {
  const t = useTranslations()
  const columnStyle = COLUMN_STYLES[column.type]
  const emptyStateConfig = EMPTY_STATE_CONFIG[column.type]
  const Icon = getColumnIcon(column)
  const applicationCount = column.applications.length
  const EmptyStateIcon = EMPTY_STATE_ICONS[column.type]

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col overflow-hidden transition-all duration-150",
        isHighlighted ? "bg-purple-50/60" : columnStyle.columnBg
      )}
    >
      {/* Content container - no overflow-y-auto since parent handles scrolling */}
      <div className="flex flex-1 flex-col">
        {/* Column Header - conditionally rendered */}
        {!hideHeader && (
          <div className={cn("p-3", isHighlighted ? "bg-purple-100" : columnStyle.headerBg)}>
            <div className="flex items-center gap-2">
              {/* Icon */}
              <div
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                  columnStyle.iconBg
                )}
              >
                <Icon size="sm" className={columnStyle.text} />
              </div>

              {/* Name */}
              <Heading level={3} size="xs" className={cn("flex-1 truncate", columnStyle.text)}>
                {column.name}
              </Heading>

              {/* Count badge */}
              <span className={getCountBadgeClass(column.type, applicationCount)}>
                {applicationCount}
              </span>
            </div>
          </div>
        )}

        {/* Applications List */}
        <div className="flex-1 px-2 pt-2 pb-2">
          {applicationCount > 0 ? (
            <div className="flex flex-col gap-2">
              {column.applications.map((application, index) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                  onApprove={onApprove}
                  onReject={onReject}
                  onClick={onCardClick}
                  index={index}
                />
              ))}
            </div>
          ) : (
            /* Enhanced empty state */
            <div
              className={cn(
                "mx-2 my-2 flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center",
                emptyStateConfig.containerClass
              )}
            >
              {/* Icon container */}
              <div
                className={cn(
                  "mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm",
                  emptyStateConfig.ringClass
                )}
              >
                {column.type === "step" ? (
                  <div className="relative">
                    <EmptyStateIcon size="md" className={emptyStateConfig.iconClass} />
                    <div className="absolute -top-1 -right-1 h-2 w-2 animate-pulse rounded-full bg-purple-300" />
                  </div>
                ) : (
                  <EmptyStateIcon size="md" className={emptyStateConfig.iconClass} />
                )}
              </div>

              {/* Primary message */}
              <p className={cn("mb-1 text-sm font-medium", emptyStateConfig.textClass)}>
                {t(emptyStateConfig.primaryKey)}
              </p>

              {/* Secondary message */}
              <p className="max-w-[180px] text-xs text-gray-400">
                {t(emptyStateConfig.secondaryKey)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Standalone header component for use in KanbanBoard sticky header row
interface KanbanColumnHeaderProps {
  readonly column: KanbanColumnData
  readonly isHighlighted?: boolean
}

export function KanbanColumnHeader({ column, isHighlighted = false }: KanbanColumnHeaderProps) {
  const columnStyle = COLUMN_STYLES[column.type]
  const Icon = getColumnIcon(column)
  const applicationCount = column.applications.length

  return (
    <div className={cn("p-3", isHighlighted ? "bg-purple-100" : columnStyle.headerBg)}>
      <div className="flex items-center gap-2">
        {/* Icon */}
        <div
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
            columnStyle.iconBg
          )}
        >
          <Icon size="sm" className={columnStyle.text} />
        </div>

        {/* Name */}
        <Heading level={3} size="xs" className={cn("flex-1 truncate", columnStyle.text)}>
          {column.name}
        </Heading>

        {/* Count badge */}
        <span className={getCountBadgeClass(column.type, applicationCount)}>
          {applicationCount}
        </span>
      </div>
    </div>
  )
}
