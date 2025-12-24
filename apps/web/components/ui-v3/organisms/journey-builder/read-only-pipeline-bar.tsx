"use client"

import { useCallback, useEffect, useRef } from "react"

import { cn } from "@/lib/utils"
import type {
  JourneyNotificationFormState,
  JourneyStepFormState,
  JourneyTriggerType,
} from "@/types/journey"

import { HorizontalConnector } from "../../atoms/horizontal-connector"
import { PipelineStepStage, PipelineTriggerStage } from "../../molecules/pipeline-stage"

interface ReadOnlyPipelineBarProps {
  readonly steps: JourneyStepFormState[]
  readonly triggerType: JourneyTriggerType
  readonly jobPostingsCount?: number
  readonly triggerNotifications?: JourneyNotificationFormState[]
  readonly className?: string
  // Callback to report the trigger section width for kanban alignment
  readonly onTriggerWidthChange?: (width: number) => void
}

export function ReadOnlyPipelineBar({
  steps,
  triggerType,
  jobPostingsCount = 0,
  triggerNotifications = [],
  className,
  onTriggerWidthChange,
}: ReadOnlyPipelineBarProps) {
  // Separate non-END steps from END step for rendering
  const nonEndSteps = steps.filter((s) => s.type !== "END")
  const endStep = steps.find((s) => s.type === "END")

  // Ref to measure trigger container width
  const triggerRef = useRef<HTMLDivElement>(null)

  // Measure trigger width on mount and resize
  const measureTrigger = useCallback(() => {
    if (triggerRef.current) {
      const width = triggerRef.current.offsetWidth
      onTriggerWidthChange?.(width)
    }
  }, [onTriggerWidthChange])

  useEffect(() => {
    measureTrigger()
    // Re-measure on window resize
    window.addEventListener("resize", measureTrigger)
    return () => window.removeEventListener("resize", measureTrigger)
  }, [measureTrigger])

  // Empty click handler for read-only mode
  const noop = () => {}

  return (
    <div className={cn("w-full", className)}>
      <div className="px-6 py-5">
        {/* Pipeline Container - no gap, connectors fill space naturally */}
        <div className="flex items-center overflow-x-auto pt-4 pb-1">
          {/* Trigger Stage container (read-only) */}
          <div ref={triggerRef} className="shrink-0">
            <PipelineTriggerStage
              triggerType={triggerType}
              jobPostingsCount={jobPostingsCount}
              isSelected={false}
              onClick={noop}
              hasError={false}
              notifications={triggerNotifications}
            />
          </div>

          {/* Connector from trigger to first step */}
          <HorizontalConnector
            showInsertButton={false}
            requiresApproval={nonEndSteps[0]?.requiresApproval}
          />

          {/* Steps (read-only) - connected with dynamic connectors */}
          {nonEndSteps.map((step, index) => (
            <div key={step.id} className="flex shrink-0 items-center">
              <PipelineStepStage
                step={step}
                index={index}
                isSelected={false}
                onClick={noop}
                hasError={false}
                isDraggable={false}
                showSetupBadge={false}
              />
              <HorizontalConnector
                showInsertButton={false}
                requiresApproval={
                  index < nonEndSteps.length - 1
                    ? nonEndSteps[index + 1]?.requiresApproval
                    : endStep?.requiresApproval
                }
              />
            </div>
          ))}

          {/* END step (read-only) */}
          {endStep && (
            <div className="shrink-0">
              <PipelineStepStage
                step={endStep}
                index={steps.length - 1}
                isSelected={false}
                onClick={noop}
                hasError={false}
                isDraggable={false}
                showSetupBadge={false}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
