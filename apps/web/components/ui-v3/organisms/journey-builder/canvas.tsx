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
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

import type { JobPostingSummaryDto } from "@crocova/types"

import type { JourneyBuilderReturn } from "@/hooks/use-journey-builder"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  JourneyFormErrors,
  JourneyStepType,
  TriggerConfigApplicationReceived,
} from "@/types/journey"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import { EditIcon, InfoIcon, PlusIcon, TriggerIcon } from "../../atoms/icons"
import { Input } from "../../atoms/input"
import { JourneyHelpModal } from "./journey-help-modal"
import { JourneyStepCard } from "./step-card"
import { StepTypeSelector } from "./step-type-selector"
import { TriggerBlock } from "./trigger-block"

interface JourneyBuilderCanvasProps {
  readonly builder: JourneyBuilderReturn
  readonly errors: JourneyFormErrors
  readonly jobPostings: JobPostingSummaryDto[]
  readonly isLoadingJobPostings?: boolean
}

// Flow Connector Component
function FlowConnector({
  onInsert,
  showButton = true,
  insertStepLabel,
}: {
  onInsert: () => void
  showButton?: boolean
  insertStepLabel?: string
}) {
  return (
    <div className="group relative flex h-8 items-center justify-center">
      {/* Vertical line */}
      <div className="absolute left-6 h-full w-0.5 bg-gray-200" />

      {/* Insert button (appears on hover) */}
      {showButton && (
        <Button
          type="button"
          variant="ghost"
          onClick={onInsert}
          className={cn(
            "relative z-10 ml-[-4px] flex h-5 w-5 items-center justify-center rounded-full p-0",
            "border border-gray-300 bg-white text-gray-400",
            "opacity-0 transition-opacity group-hover:opacity-100",
            "hover:border-purple-400 hover:text-purple-600"
          )}
          aria-label={insertStepLabel}
        >
          <PlusIcon size="xs" />
        </Button>
      )}
    </div>
  )
}

// Empty State Component
function EmptyFlowState({
  onAddStep,
  onSetupTrigger,
  disabled,
  labels,
}: {
  onAddStep: () => void
  onSetupTrigger: () => void
  disabled?: boolean
  labels: {
    noSteps: string
    configureFirst: string
    addFirstStep: string
    setupTrigger: string
    addFirstStepButton: string
  }
}) {
  return (
    <div className="relative mt-2 ml-6">
      {/* Connector line from trigger */}
      <div className="absolute -top-2 left-0 h-4 w-0.5 bg-gray-200" />

      {/* Empty state card */}
      <div className="rounded-sm border-2 border-dashed border-gray-200 bg-gray-50 py-8 text-center">
        <Heading level={3} size="sm" className="text-gray-900">
          {labels.noSteps}
        </Heading>
        <p className="mt-1 text-sm text-gray-500">
          {disabled ? labels.configureFirst : labels.addFirstStep}
        </p>
        {disabled ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSetupTrigger}
            className="mt-4 gap-1.5"
          >
            <TriggerIcon size="xs" />
            {labels.setupTrigger}
          </Button>
        ) : (
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={onAddStep}
            className="mt-4 gap-1.5"
          >
            <PlusIcon size="xs" />
            {labels.addFirstStepButton}
          </Button>
        )}
      </div>
    </div>
  )
}

export function JourneyBuilderCanvas({
  builder,
  errors,
  jobPostings,
  isLoadingJobPostings,
}: JourneyBuilderCanvasProps) {
  const t = useTranslations()
  const {
    formState,
    addStep,
    reorderSteps,
    toggleStepExpanded,
    deleteStep,
    updateStepConfig,
    addNotification,
    updateNotification,
    deleteNotification,
    toggleNotificationEnabled,
    addTriggerNotification,
    updateTriggerNotification,
    deleteTriggerNotification,
    toggleTriggerNotificationEnabled,
  } = builder
  const [showStepSelector, setShowStepSelector] = useState(false)
  const [insertAtIndex, setInsertAtIndex] = useState<number | null>(null)
  const [isTriggerExpanded, setIsTriggerExpanded] = useState(true)
  const [isEditingName, setIsEditingName] = useState(false)
  const [showHelpModal, setShowHelpModal] = useState(false)
  const [highlightTriggerMessage, setHighlightTriggerMessage] = useState(false)

  // Check if journey has an END step
  const hasEndStep = formState.steps.some((step) => step.type === "END")
  const lastStepIsEnd =
    formState.steps.length > 0 && formState.steps[formState.steps.length - 1].type === "END"

  // Check if trigger is properly configured (has at least one job posting selected)
  const triggerConfig = formState.triggerConfig as TriggerConfigApplicationReceived
  const isTriggerConfigured =
    formState.triggerType === "APPLICATION_RECEIVED" &&
    (triggerConfig.jobPostingIds?.length ?? 0) > 0

  // Compute display name using builder's method
  const displayName = builder.getEffectiveName(jobPostings) || t("journeys.builder.newJourney")

  // Helper to ensure name is set (used at key interaction points)
  const ensureNameIsSet = () => {
    const effectiveName = builder.getEffectiveName(jobPostings)
    if (!formState.name && effectiveName) {
      builder.setNameIfEmpty(effectiveName)
    }
  }

  // Handle "Setup Trigger" click from empty state
  const handleSetupTrigger = () => {
    // Expand trigger if collapsed
    if (!isTriggerExpanded) {
      setIsTriggerExpanded(true)
    }
    // Trigger highlight animation
    setHighlightTriggerMessage(true)
    // Reset after animation
    setTimeout(() => setHighlightTriggerMessage(false), 2000)
  }

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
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
    if (insertAtIndex !== null) {
      builder.addStepAt(stepType, insertAtIndex)
    } else {
      addStep(stepType)
    }
    setShowStepSelector(false)
    setInsertAtIndex(null)
  }

  // Handle opening step selector at specific position
  const handleInsertStep = (index: number) => {
    setInsertAtIndex(index)
    setShowStepSelector(true)
  }

  // Handle continue to next step
  const handleContinueToNext = (currentIndex: number) => {
    // If there's a next step, expand it
    if (currentIndex < formState.steps.length - 1) {
      const nextStep = formState.steps[currentIndex + 1]
      if (!nextStep.isExpanded) {
        toggleStepExpanded(nextStep.id)
      }
    }
  }

  // Handle continue from trigger
  const handleTriggerContinue = () => {
    // Ensure name is set when continuing from trigger
    ensureNameIsSet()

    // If steps exist, expand the first one
    if (formState.steps.length > 0) {
      const firstStep = formState.steps[0]
      if (!firstStep.isExpanded) {
        toggleStepExpanded(firstStep.id)
      }
    }
    // If no steps, open step selector
    else {
      setShowStepSelector(true)
    }
  }

  return (
    <div className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
      <div className="px-6 py-5">
        {/* Header with editable name and help button */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex-1">
            {isEditingName ? (
              <Input
                value={formState.name || displayName}
                onChange={(e) => builder.setName(e.target.value)}
                className="max-w-md text-lg font-semibold"
                placeholder={t("journeys.builder.namePlaceholder")}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === "Escape") setIsEditingName(false)
                }}
                onBlur={() => setIsEditingName(false)}
                error={!!errors.name}
              />
            ) : (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  // Ensure name is set before editing
                  ensureNameIsSet()
                  setIsEditingName(true)
                }}
                className="group flex items-center gap-2 rounded-sm px-1 py-0.5 hover:bg-gray-100"
              >
                <Heading level={2} size="md" className="text-gray-900">
                  {displayName}
                </Heading>
                <EditIcon size="xs" className="text-gray-400" />
              </Button>
            )}
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          {/* Help button */}
          <Button
            type="button"
            variant="ghost"
            onClick={() => setShowHelpModal(true)}
            className="flex h-7 w-7 items-center justify-center rounded-full p-0 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label={t("journeys.builder.howJourneysWork")}
          >
            <InfoIcon size="sm" />
          </Button>
        </div>

        {/* Unified Timeline */}
        <div className="relative">
          {/* Trigger Card (START) */}
          <TriggerBlock
            triggerType={formState.triggerType}
            triggerConfig={formState.triggerConfig}
            onTriggerTypeChange={builder.setTriggerType}
            onTriggerConfigChange={builder.setTriggerConfig}
            jobPostings={jobPostings}
            isLoadingJobPostings={isLoadingJobPostings}
            isExpanded={isTriggerExpanded}
            onToggleExpand={() => setIsTriggerExpanded(!isTriggerExpanded)}
            onContinue={handleTriggerContinue}
            error={errors.trigger}
            highlightMessage={highlightTriggerMessage}
            notifications={formState.triggerNotifications}
            onAddNotification={addTriggerNotification}
            onUpdateNotification={updateTriggerNotification}
            onDeleteNotification={deleteTriggerNotification}
            onToggleNotificationEnabled={toggleTriggerNotificationEnabled}
          />

          {/* Steps Timeline */}
          {formState.steps.length === 0 ? (
            <>
              {/* Connector from trigger to empty state */}
              <FlowConnector
                onInsert={() => setShowStepSelector(true)}
                showButton={isTriggerConfigured}
                insertStepLabel={t("journeys.builder.insertStepHere")}
              />
              <EmptyFlowState
                onAddStep={() => setShowStepSelector(true)}
                onSetupTrigger={handleSetupTrigger}
                disabled={!isTriggerConfigured}
                labels={{
                  noSteps: t("journeys.builder.noSteps"),
                  configureFirst: t("journeys.builder.configureFirst"),
                  addFirstStep: t("journeys.builder.addFirstStepDesc"),
                  setupTrigger: t("journeys.builder.setupTrigger"),
                  addFirstStepButton: t("journeys.builder.addFirstStep"),
                }}
              />
            </>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={formState.steps.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div>
                  {formState.steps.map((step, index) => (
                    <div key={step.id}>
                      {/* Connector before step */}
                      <FlowConnector
                        onInsert={() => handleInsertStep(index)}
                        insertStepLabel={t("journeys.builder.insertStepHere")}
                      />

                      <JourneyStepCard
                        step={step}
                        index={index}
                        isExpanded={step.isExpanded}
                        onToggleExpand={() => toggleStepExpanded(step.id)}
                        onDelete={() => deleteStep(step.id)}
                        onUpdateConfig={(config) => updateStepConfig(step.id, config)}
                        onContinue={() => handleContinueToNext(index)}
                        error={errors.steps?.[step.id]}
                        onAddNotification={addNotification}
                        onUpdateNotification={updateNotification}
                        onDeleteNotification={deleteNotification}
                        onToggleNotificationEnabled={toggleNotificationEnabled}
                      />
                    </div>
                  ))}

                  {/* Final connector and Add Next Step - hidden when END is last step */}
                  {!lastStepIsEnd && (
                    <>
                      <FlowConnector
                        onInsert={() => {
                          setInsertAtIndex(null)
                          setShowStepSelector(true)
                        }}
                        insertStepLabel={t("journeys.builder.insertStepHere")}
                      />

                      {/* Prominent Add Next Step button */}
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setInsertAtIndex(null)
                          setShowStepSelector(true)
                        }}
                        className={cn(
                          "flex w-full items-center justify-center gap-2 rounded-sm border-2 border-dashed",
                          "border-gray-300 bg-gray-50 py-4 text-gray-600",
                          "transition-colors hover:border-purple-400 hover:bg-purple-50 hover:text-purple-600"
                        )}
                      >
                        <PlusIcon size="sm" />
                        <span className="font-medium">{t("journeys.builder.addNextStep")}</span>
                      </Button>
                    </>
                  )}
                </div>
              </SortableContext>
            </DndContext>
          )}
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

      {/* Help Modal */}
      <JourneyHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  )
}
