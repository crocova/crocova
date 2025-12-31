"use client"

import { useState } from "react"

import { motion } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  JourneyNotificationFormState,
  JourneyStepFormState,
  JourneyStepType,
  JourneyTriggerType,
} from "@/types/journey"

import { LockIcon } from "../atoms/icons"
import { KanbanColumn, KanbanColumnData, KanbanColumnHeader } from "../molecules/kanban-column"
import {
  PipelineSizeVariant,
  PipelineStepStage,
  PipelineTriggerStage,
} from "../molecules/pipeline-stage"

interface KanbanBoardProps {
  readonly columns: KanbanColumnData[]
  readonly isLoading?: boolean
  readonly onApprove?: (applicationId: string) => void
  readonly onReject?: (applicationId: string) => void
  readonly onCardClick?: (applicationId: string) => void
  readonly className?: string
  // Pipeline data for integrated header
  readonly pipelineSteps?: JourneyStepFormState[]
  readonly triggerType?: JourneyTriggerType
  readonly jobPostingsCount?: number
  readonly triggerNotifications?: JourneyNotificationFormState[]
}

export function KanbanBoard({
  columns,
  isLoading = false,
  onApprove,
  onReject,
  onCardClick,
  className,
  pipelineSteps = [],
  triggerType,
  jobPostingsCount = 0,
  triggerNotifications = [],
}: KanbanBoardProps) {
  const t = useTranslations()

  // Track hovered step type for visual sync between pipeline and kanban
  const [hoveredStepType, setHoveredStepType] = useState<JourneyStepType | null>(null)

  // Separate step columns from special columns
  const stepColumns = columns.filter((col) => col.type === "step")
  const completedColumn = columns.find((col) => col.type === "completed")
  const uncompletedColumn = columns.find((col) => col.type === "uncompleted")

  // Separate non-END steps from END step
  const nonEndSteps = pipelineSteps.filter((s) => s.type !== "END")
  const endStep = pipelineSteps.find((s) => s.type === "END")

  // Check if we have pipeline data to show
  const showPipeline = pipelineSteps.length > 0 && triggerType

  // Calculate adaptive pipeline size based on step count
  const getPipelineSizeVariant = (): PipelineSizeVariant => {
    const stepCount = pipelineSteps.length
    if (stepCount <= 3) return "large"
    if (stepCount <= 5) return "medium"
    return "default"
  }
  const pipelineSize = getPipelineSizeVariant()

  // Empty click handler for read-only pipeline stages
  const noop = () => {}

  // Calculate column count for grid template
  // Step columns + completed (if present) + failed (if present)
  const columnCount = stepColumns.length + (completedColumn ? 1 : 0) + (uncompletedColumn ? 1 : 0)

  if (isLoading) {
    // Use same grid template as actual layout (trigger auto + 3 columns of 288px)
    const skeletonGridColumns = "auto repeat(3, 288px)"

    return (
      <div className="flex h-full flex-col">
        <div className="flex-1 overflow-x-auto overflow-y-auto">
          <div className="inline-flex min-w-fit flex-col px-4 py-4">
            {/* Pipeline skeleton row - grid layout */}
            <div className="grid gap-x-4" style={{ gridTemplateColumns: skeletonGridColumns }}>
              {/* Trigger skeleton */}
              <div className="flex items-center pb-4">
                <div className="h-[104px] w-[180px] animate-pulse rounded-xl border border-gray-100 bg-gray-50" />
                <div className="ml-2 h-0.5 w-8 flex-1 bg-gray-200" />
              </div>
              {/* Step skeletons */}
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center pb-4">
                  <div className="h-0.5 w-8 bg-gray-200" />
                  <div className="mx-auto h-[104px] w-[130px] animate-pulse rounded-xl border border-gray-100 bg-gray-50" />
                  <div className="h-0.5 w-8 bg-gray-200" />
                </div>
              ))}
              {/* Divider */}
              <div className="col-span-full border-t border-gray-200" />
            </div>

            {/* Column headers skeleton - grid layout */}
            <div className="grid gap-x-4 pt-4" style={{ gridTemplateColumns: skeletonGridColumns }}>
              {/* Empty spacer for trigger column */}
              <div />
              {/* Header skeletons */}
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse rounded bg-gray-100 p-3">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-gray-200" />
                    <div className="h-4 flex-1 rounded bg-gray-200" />
                    <div className="h-6 w-8 rounded-full bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>

            {/* Column cards skeleton - grid layout */}
            <div
              className="grid flex-1 gap-x-4"
              style={{ gridTemplateColumns: skeletonGridColumns }}
            >
              {/* Empty spacer for trigger column */}
              <div />
              {/* Card skeletons */}
              {[1, 2, 3].map((col) => (
                <div key={col} className="space-y-2 pt-2">
                  {[1, 2].map((card) => (
                    <div key={card} className="animate-pulse rounded-lg bg-white p-3 shadow-md">
                      <div className="flex items-start gap-3">
                        <div className="h-9 w-9 shrink-0 rounded-full bg-gray-200" />
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="h-4 w-3/4 rounded bg-gray-200" />
                          <div className="h-3 w-1/2 rounded bg-gray-200" />
                        </div>
                        <div className="h-5 w-16 shrink-0 rounded-full bg-gray-200" />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (columns.length === 0) {
    return (
      <div className="flex h-96 flex-col items-center justify-center text-gray-500">
        <p className="text-sm">{t("journeys.applications.noApplications")}</p>
      </div>
    )
  }

  // Calculate the grid template columns for headers and cards
  // Use fixed 288px to maintain vertical alignment between pipeline stages and kanban columns
  const kanbanGridColumns = showPipeline
    ? `auto repeat(${columnCount}, 288px)`
    : `repeat(${columnCount}, 288px)`

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn("flex h-full flex-col", className)}
    >
      {/* Scrollable container for horizontal and vertical scrolling */}
      <div
        className={cn(
          "flex-1 overflow-x-auto overflow-y-auto",
          "scrollbar-thin scrollbar-track-gray-100 scrollbar-thumb-gray-300"
        )}
      >
        {/* Inner content wrapper with min-width for horizontal scrolling */}
        <div className="inline-flex min-w-fit flex-col px-4 py-4">
          {/* Pipeline Row - rendered as grid for alignment */}
          {showPipeline && (
            <div className="grid gap-x-4" style={{ gridTemplateColumns: kanbanGridColumns }}>
              {/* Trigger cell - only RIGHT half-connector */}
              <div className="flex items-center pb-4">
                <PipelineTriggerStage
                  triggerType={triggerType}
                  jobPostingsCount={jobPostingsCount}
                  isSelected={false}
                  onClick={noop}
                  hasError={false}
                  notifications={triggerNotifications}
                  size={pipelineSize}
                />
                {/* Right half-connector to first step */}
                <div className="flex flex-1 items-center" style={{ marginRight: "-8px" }}>
                  <div
                    className={cn(
                      "min-w-2 flex-1",
                      nonEndSteps[0]?.requiresApproval
                        ? "h-0 border-t-2 border-dashed border-purple-400"
                        : "h-0.5 bg-gray-300"
                    )}
                  />
                </div>
              </div>

              {/* Step cells - LEFT + RIGHT half-connectors */}
              {nonEndSteps.map((step, idx) => {
                const isLast = idx === nonEndSteps.length - 1
                const nextRequiresApproval = isLast
                  ? endStep?.requiresApproval
                  : nonEndSteps[idx + 1]?.requiresApproval

                return (
                  <div
                    key={step.id}
                    onMouseEnter={() => setHoveredStepType(step.type)}
                    onMouseLeave={() => setHoveredStepType(null)}
                    className="flex items-center pb-4"
                  >
                    {/* Left half-connector (incoming) with arrow and lock icon */}
                    <div
                      className="relative flex flex-1 items-center"
                      style={{ marginLeft: "-8px" }}
                    >
                      <div
                        className={cn(
                          "min-w-2 flex-1",
                          step.requiresApproval
                            ? "h-0 border-t-2 border-dashed border-purple-400"
                            : "h-0.5 bg-gray-300"
                        )}
                      />
                      <svg
                        className={cn(
                          "-ml-0.5 h-3 w-3 shrink-0",
                          step.requiresApproval ? "text-purple-400" : "text-gray-300"
                        )}
                        viewBox="0 0 12 12"
                        fill="currentColor"
                      >
                        <path d="M4 2l6 4-6 4V2z" />
                      </svg>

                      {/* Lock icon for approval gate - centered at the gap (middle of entire dashed line) */}
                      {step.requiresApproval && (
                        <div className="group/gate absolute top-full left-1/2 z-20 mt-1 -translate-x-1/2">
                          <span
                            className={cn(
                              "pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2",
                              "rounded bg-gray-900 px-2 py-1 whitespace-nowrap",
                              "text-xs text-white shadow-lg",
                              "opacity-0 transition-opacity group-hover/gate:opacity-100"
                            )}
                          >
                            {t("journeys.manualExecutionRequired")}
                          </span>
                          <div
                            className={cn(
                              "flex h-5 w-5 cursor-help items-center justify-center rounded-full",
                              "border border-purple-300 bg-purple-500/20"
                            )}
                          >
                            <LockIcon size="xs" className="text-purple-600" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Step */}
                    <PipelineStepStage
                      step={step}
                      index={idx}
                      isSelected={false}
                      isHovered={hoveredStepType === step.type}
                      onClick={noop}
                      hasError={false}
                      isDraggable={false}
                      size={pipelineSize}
                      showSetupBadge={false}
                    />

                    {/* Right half-connector (outgoing) */}
                    <div
                      className={cn(
                        "min-w-2 flex-1",
                        nextRequiresApproval
                          ? "h-0 border-t-2 border-dashed border-purple-400"
                          : "h-0.5 bg-gray-300"
                      )}
                      style={{ marginRight: "-8px" }}
                    />
                  </div>
                )
              })}

              {/* END step cell - LEFT half-connector + RIGHT balancer for centering */}
              {endStep && (
                <div
                  onMouseEnter={() => setHoveredStepType("END")}
                  onMouseLeave={() => setHoveredStepType(null)}
                  className="flex items-center pb-4"
                >
                  {/* Left half-connector with arrow and lock icon */}
                  <div className="relative flex flex-1 items-center" style={{ marginLeft: "-8px" }}>
                    <div
                      className={cn(
                        "min-w-2 flex-1",
                        endStep.requiresApproval
                          ? "h-0 border-t-2 border-dashed border-purple-400"
                          : "h-0.5 bg-gray-300"
                      )}
                    />
                    <svg
                      className={cn(
                        "-ml-0.5 h-3 w-3 shrink-0",
                        endStep.requiresApproval ? "text-purple-400" : "text-gray-300"
                      )}
                      viewBox="0 0 12 12"
                      fill="currentColor"
                    >
                      <path d="M4 2l6 4-6 4V2z" />
                    </svg>

                    {/* Lock icon for approval gate - centered at the gap (middle of entire dashed line) */}
                    {endStep.requiresApproval && (
                      <div className="group/gate absolute top-full left-1/2 z-20 mt-1 -translate-x-1/2">
                        <span
                          className={cn(
                            "pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2",
                            "rounded bg-gray-900 px-2 py-1 whitespace-nowrap",
                            "text-xs text-white shadow-lg",
                            "opacity-0 transition-opacity group-hover/gate:opacity-100"
                          )}
                        >
                          {t("journeys.manualExecutionRequired")}
                        </span>
                        <div
                          className={cn(
                            "flex h-5 w-5 cursor-help items-center justify-center rounded-full",
                            "border border-purple-300 bg-purple-500/20"
                          )}
                        >
                          <LockIcon size="xs" className="text-purple-600" />
                        </div>
                      </div>
                    )}
                  </div>

                  <PipelineStepStage
                    step={endStep}
                    index={pipelineSteps.length - 1}
                    isSelected={false}
                    isHovered={hoveredStepType === "END"}
                    onClick={noop}
                    hasError={false}
                    isDraggable={false}
                    size={pipelineSize}
                  />

                  {/* Right balancer - empty flex-1 to center the step */}
                  <div className="flex-1" style={{ marginRight: "-8px" }} />
                </div>
              )}

              {/* Empty cell for Completed column when END step doesn't exist */}
              {!endStep && completedColumn && <div className="pb-4" />}

              {/* Empty cell for Failed column (no stage above it) */}
              {uncompletedColumn && <div className="pb-4" />}

              {/* Horizontal Divider - spans all columns */}
              <div
                className="col-span-full border-t border-gray-200"
                style={{
                  marginLeft: "-16px",
                  marginRight: "-16px",
                  paddingLeft: "16px",
                  paddingRight: "16px",
                }}
              />
            </div>
          )}

          {/* Sticky Headers Row */}
          <div
            className="sticky top-0 z-20 grid gap-x-4 bg-white pt-4"
            style={{ gridTemplateColumns: kanbanGridColumns }}
          >
            {/* Empty spacer for trigger column when pipeline is shown */}
            {showPipeline && <div />}

            {/* Step column headers */}
            {stepColumns.map((column) => (
              <KanbanColumnHeader
                key={column.id}
                column={column}
                isHighlighted={hoveredStepType === column.stepType}
              />
            ))}

            {/* Completed column header */}
            {completedColumn && (
              <KanbanColumnHeader
                column={completedColumn}
                isHighlighted={hoveredStepType === "END"}
              />
            )}

            {/* Failed column header */}
            {uncompletedColumn && (
              <KanbanColumnHeader column={uncompletedColumn} isHighlighted={false} />
            )}
          </div>

          {/* Cards Row */}
          <div className="grid flex-1 gap-x-4" style={{ gridTemplateColumns: kanbanGridColumns }}>
            {/* Empty spacer for trigger column when pipeline is shown */}
            {showPipeline && <div />}

            {/* Step columns (cards only, no headers) */}
            {stepColumns.map((column) => (
              <div key={column.id} className="h-full">
                <KanbanColumn
                  column={column}
                  isHighlighted={hoveredStepType === column.stepType}
                  hideHeader
                  onApprove={onApprove}
                  onReject={onReject}
                  onCardClick={onCardClick}
                />
              </div>
            ))}

            {/* Completed column (cards only, no header) */}
            {completedColumn && (
              <div className="h-full">
                <KanbanColumn
                  column={completedColumn}
                  isHighlighted={hoveredStepType === "END"}
                  hideHeader
                  onApprove={onApprove}
                  onReject={onReject}
                  onCardClick={onCardClick}
                />
              </div>
            )}

            {/* Failed column (cards only, no header) */}
            {uncompletedColumn && (
              <div className="h-full">
                <KanbanColumn
                  column={uncompletedColumn}
                  isHighlighted={false}
                  hideHeader
                  onApprove={onApprove}
                  onReject={onReject}
                  onCardClick={onCardClick}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
