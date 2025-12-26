"use client"

import { useState } from "react"

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { horizontalListSortingStrategy, SortableContext } from "@dnd-kit/sortable"

import type { JourneyBuilderReturn } from "@/hooks/use-journey-builder"
import { useTranslations } from "@/lib/i18n"
import type {
  JourneyFormErrors,
  JourneyStepType,
  TriggerConfigApplicationReceived,
} from "@/types/journey"

import { HorizontalConnector } from "../../atoms/horizontal-connector"
import {
  PipelineAddStage,
  PipelineStepStage,
  PipelineTriggerStage,
} from "../../molecules/pipeline-stage"
import { StepTypeSelector } from "./step-type-selector"

// Special ID for the trigger
const TRIGGER_ID = "__trigger__"

interface HorizontalPipelineBarProps {
  readonly builder: JourneyBuilderReturn
  readonly selectedStageId: string | null // null = nothing selected, TRIGGER_ID = trigger, step.id = step
  readonly onSelectStage: (stageId: string | null) => void
  readonly errors: JourneyFormErrors
}

export function HorizontalPipelineBar({
  builder,
  selectedStageId,
  onSelectStage,
  errors,
}: HorizontalPipelineBarProps) {
  const t = useTranslations()
  const { formState, addStep, addStepAt, reorderSteps } = builder
  const [showStepSelector, setShowStepSelector] = useState(false)
  const [insertAtIndex, setInsertAtIndex] = useState<number | null>(null)

  // Check if journey has an END step
  const hasEndStep = formState.steps.some((step) => step.type === "END")

  // Check if a job posting is selected for trigger
  const triggerConfig = formState.triggerConfig as TriggerConfigApplicationReceived
  const jobPostingsCount = triggerConfig.jobPostingId ? 1 : 0

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  )

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    // Find indices
    const oldIndex = formState.steps.findIndex((s) => s.id === active.id)
    const newIndex = formState.steps.findIndex((s) => s.id === over.id)

    // If END step exists, prevent any step from moving after it or swapping with it
    const endStepIndex = formState.steps.findIndex((s) => s.type === "END")
    if (endStepIndex !== -1) {
      // If trying to move END somewhere else, keep it at end
      if (formState.steps[oldIndex].type === "END") return
      // If trying to move a step to or after END position, prevent it
      if (newIndex >= endStepIndex) return
    }

    reorderSteps(String(active.id), String(over.id))
  }

  // Handle adding a new step
  const handleAddStep = (stepType: JourneyStepType) => {
    let newStepId: string
    if (insertAtIndex !== null) {
      newStepId = addStepAt(stepType, insertAtIndex)
    } else {
      newStepId = addStep(stepType)
    }
    // Auto-select the new step
    onSelectStage(newStepId)
    setShowStepSelector(false)
    setInsertAtIndex(null)
  }

  // Handle opening step selector at specific position
  const handleInsertStep = (index: number) => {
    setInsertAtIndex(index)
    setShowStepSelector(true)
  }

  // Handle clicking the add button - insert before END step
  const handleAddButtonClick = () => {
    const endStepIndex = formState.steps.findIndex((s) => s.type === "END")
    if (endStepIndex !== -1) {
      setInsertAtIndex(endStepIndex)
    } else {
      setInsertAtIndex(null)
    }
    setShowStepSelector(true)
  }

  // Separate non-END steps from END step for rendering
  const nonEndSteps = formState.steps.filter((s) => s.type !== "END")
  const endStep = formState.steps.find((s) => s.type === "END")

  return (
    <div className="w-full">
      <div className="px-6 py-5">
        {/* Pipeline Container - no gap, connectors fill space naturally */}
        <div className="flex items-center overflow-x-auto pt-4 pb-1 pl-2">
          {/* Trigger Stage (always first, not draggable) */}
          <div className="shrink-0">
            <PipelineTriggerStage
              triggerType={formState.triggerType}
              jobPostingsCount={jobPostingsCount}
              isSelected={selectedStageId === TRIGGER_ID}
              onClick={() => onSelectStage(TRIGGER_ID)}
              hasError={!!errors.trigger}
              notifications={formState.triggerNotifications}
            />
          </div>

          {/* Connector from trigger to first step or add button */}
          <HorizontalConnector
            onInsert={() => handleInsertStep(0)}
            showInsertButton={formState.steps.length > 0}
            requiresApproval={nonEndSteps[0]?.requiresApproval}
          />

          {/* Steps with DnD */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={formState.steps.map((s) => s.id)}
              strategy={horizontalListSortingStrategy}
            >
              <div className="flex items-center">
                {/* Non-END steps */}
                {nonEndSteps.map((step, index) => (
                  <div key={step.id} className="flex shrink-0 items-center">
                    <PipelineStepStage
                      step={step}
                      index={index}
                      isSelected={selectedStageId === step.id}
                      onClick={() => onSelectStage(step.id)}
                      hasError={!!errors.steps?.[step.id]}
                      isDraggable={true}
                      onDelete={() => builder.deleteStep(step.id)}
                    />
                    <HorizontalConnector
                      onInsert={() => handleInsertStep(index + 1)}
                      showInsertButton={true}
                      requiresApproval={nonEndSteps[index + 1]?.requiresApproval}
                    />
                  </div>
                ))}

                {/* Add Step Button */}
                <div className="shrink-0">
                  <PipelineAddStage
                    onClick={handleAddButtonClick}
                    label={t("journeys.builder.addStep")}
                  />
                </div>

                {/* END step (always last, not draggable) */}
                {endStep && (
                  <div className="flex shrink-0 items-center">
                    <HorizontalConnector showInsertButton={false} />
                    <PipelineStepStage
                      step={endStep}
                      index={formState.steps.length - 1}
                      isSelected={selectedStageId === endStep.id}
                      onClick={() => onSelectStage(endStep.id)}
                      hasError={!!errors.steps?.[endStep.id]}
                      isDraggable={false}
                      onDelete={() => builder.deleteStep(endStep.id)}
                    />
                  </div>
                )}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      </div>

      {/* Step Type Selector Modal */}
      <StepTypeSelector
        isOpen={showStepSelector}
        onClose={() => {
          setShowStepSelector(false)
          setInsertAtIndex(null)
        }}
        onSelect={handleAddStep}
        hasEndStep={hasEndStep}
      />
    </div>
  )
}

// Export the trigger ID for use in parent components
export { TRIGGER_ID }
