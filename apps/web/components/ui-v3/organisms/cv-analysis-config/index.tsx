"use client"

import * as React from "react"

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
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { AnalyzeCVConfig, CriterionConfig } from "@/types/journey"

import { Button } from "../../atoms/button"
import { Checkbox } from "../../atoms/checkbox"
import { Heading } from "../../atoms/heading"
import { InfoIcon, SparklesIcon } from "../../atoms/icons"
import { Input } from "../../atoms/input"
import { Label } from "../../atoms/label"
import { CriterionCard } from "../../molecules/criterion-card"
import { WeightBalanceIndicator } from "../../molecules/weight-balance-indicator"

interface CVAnalysisConfigProps {
  readonly config: AnalyzeCVConfig
  readonly onUpdate: (config: AnalyzeCVConfig) => void
  readonly error?: string
  /** Whether job descriptions are available (truthy value enables "Import from Job" feature) */
  readonly jobDescription?: string
  /** Callback to extract criteria from linked job postings */
  readonly onExtractCriteria?: () => Promise<CriterionConfig[]>
}

export function CVAnalysisConfig({
  config,
  onUpdate,
  error,
  jobDescription,
  onExtractCriteria,
}: CVAnalysisConfigProps) {
  const t = useTranslations()
  const [expandedCriterionId, setExpandedCriterionId] = React.useState<string | null>(null)
  const [isExtracting, setIsExtracting] = React.useState(false)
  const [extractionError, setExtractionError] = React.useState<string | null>(null)

  // Check if import from job is available
  const canImportFromJob = Boolean(jobDescription && onExtractCriteria)

  // Handle importing criteria from linked job postings
  const handleImportFromJob = async () => {
    if (!onExtractCriteria) return

    setIsExtracting(true)
    setExtractionError(null)

    try {
      const extractedCriteria = await onExtractCriteria()
      if (extractedCriteria.length > 0) {
        onUpdate({
          ...config,
          criteria: extractedCriteria,
        })
      }
    } catch (err) {
      setExtractionError(err instanceof Error ? err.message : t("journeys.cvAnalysis.importError"))
    } finally {
      setIsExtracting(false)
    }
  }

  // dnd-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Get current criteria (empty by default for new journeys)
  const currentCriteria = config.criteria || []

  // Handle drag end for reordering
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = currentCriteria.findIndex((c) => c.id === active.id)
      const newIndex = currentCriteria.findIndex((c) => c.id === over.id)

      if (oldIndex !== -1 && newIndex !== -1) {
        const newCriteria = arrayMove(currentCriteria, oldIndex, newIndex)
        onUpdate({
          ...config,
          criteria: newCriteria,
        })
      }
    }
  }

  // Handle criterion updates
  const handleCriterionUpdate = (criterionId: string, updates: Partial<CriterionConfig>) => {
    const newCriteria = currentCriteria.map((c) =>
      c.id === criterionId ? { ...c, ...updates } : c
    )
    onUpdate({
      ...config,
      criteria: newCriteria,
    })
  }

  // Handle criterion removal
  const handleCriterionRemove = (criterionId: string) => {
    const newCriteria = currentCriteria.filter((c) => c.id !== criterionId)
    onUpdate({
      ...config,
      criteria: newCriteria,
    })
  }

  // Handle adding new criterion
  const handleAddCriterion = () => {
    const newCriterion: CriterionConfig = {
      id: `criterion-${Date.now()}`,
      name: t("journeys.cvAnalysis.newCriterion"),
      weight: 0,
      isRequired: false,
    }
    onUpdate({
      ...config,
      criteria: [...currentCriteria, newCriterion],
    })
    setExpandedCriterionId(newCriterion.id)
  }

  // Auto-balance weights
  const handleAutoBalance = () => {
    const count = currentCriteria.length
    if (count === 0) return

    const baseWeight = Math.floor(100 / count)
    const remainder = 100 - baseWeight * count

    const newCriteria = currentCriteria.map((c, index) => ({
      ...c,
      weight: baseWeight + (index < remainder ? 1 : 0),
    }))

    onUpdate({
      ...config,
      criteria: newCriteria,
    })
  }

  return (
    <div className="space-y-6">
      {/* Criteria Builder */}
      <div className="space-y-4">
        <div>
          <Heading level={4} size="sm" className="mb-3 text-gray-700">
            {t("journeys.cvAnalysis.evaluationCriteria")}
          </Heading>

          {/* Extraction Error */}
          {extractionError && (
            <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {extractionError}
            </div>
          )}

          {currentCriteria.length === 0 ? (
            /* Empty State - Big Import from Job CTA */
            <div className="border-2 border-dashed border-gray-200 p-8 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100">
                <SparklesIcon size="lg" className="text-purple-500" />
              </div>
              <Heading level={4} size="lg" className="font-semibold text-gray-800">
                {t("journeys.cvAnalysis.noCriteria")}
              </Heading>
              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                {t("journeys.cvAnalysis.noCriteriaDescription")}
              </p>

              <div className="mt-6 flex flex-col items-center gap-3">
                {canImportFromJob && (
                  <Button
                    onClick={handleImportFromJob}
                    disabled={isExtracting}
                    className="gap-2 bg-purple-600 px-6 hover:bg-purple-700"
                  >
                    {isExtracting ? (
                      <>
                        <SparklesIcon size="sm" className="animate-pulse" />
                        {t("journeys.cvAnalysis.importing")}
                      </>
                    ) : (
                      <>
                        <SparklesIcon size="sm" />
                        {t("journeys.cvAnalysis.importFromJob")}
                      </>
                    )}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleAddCriterion}
                  className="text-gray-500 hover:text-gray-700"
                >
                  + {t("journeys.cvAnalysis.addManually")}
                </Button>
              </div>
            </div>
          ) : (
            /* Criteria List with Drag-and-Drop */
            <>
              <div className="mb-3 flex items-center justify-end">
                {canImportFromJob && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleImportFromJob}
                    disabled={isExtracting}
                    className="gap-1.5 text-purple-600 hover:bg-purple-50 hover:text-purple-700"
                  >
                    {isExtracting ? (
                      <>
                        <SparklesIcon size="xs" className="animate-pulse" />
                        {t("journeys.cvAnalysis.importing")}
                      </>
                    ) : (
                      <>
                        <SparklesIcon size="xs" />
                        {t("journeys.cvAnalysis.importFromJob")}
                      </>
                    )}
                  </Button>
                )}
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={currentCriteria.map((c) => c.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {currentCriteria.map((criterion) => (
                      <CriterionCard
                        key={criterion.id}
                        criterion={criterion}
                        onUpdate={(updates) => handleCriterionUpdate(criterion.id, updates)}
                        onRemove={() => handleCriterionRemove(criterion.id)}
                        isExpanded={expandedCriterionId === criterion.id}
                        onToggleExpand={() =>
                          setExpandedCriterionId(
                            expandedCriterionId === criterion.id ? null : criterion.id
                          )
                        }
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>

              {/* Add Criterion Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddCriterion}
                className="mt-2 w-full border-dashed"
              >
                + {t("journeys.cvAnalysis.addCriterion")}
              </Button>

              {/* Weight Balance Indicator */}
              <div className="mt-4 rounded-lg bg-gray-50 p-3">
                <WeightBalanceIndicator
                  criteria={currentCriteria}
                  onAutoBalance={handleAutoBalance}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Threshold Configuration */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Label className="mb-1.5 block text-sm font-medium text-gray-700">
              {t("journeys.cvAnalysis.passThreshold")}
            </Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={0}
                max={100}
                value={config.scoreThreshold || 70}
                onChange={(e) =>
                  onUpdate({ ...config, scoreThreshold: parseInt(e.target.value, 10) || 70 })
                }
                className="h-8 w-20 text-center text-sm"
              />
              <span className="text-xs text-gray-500">/ 100</span>
            </div>
          </div>

          {/* Threshold Presets */}
          <div className="flex gap-2">
            {[
              { min: 60, max: 69, value: 65, label: t("journeys.cvAnalysis.inclusive") },
              { min: 70, max: 79, value: 75, label: t("journeys.cvAnalysis.balanced") },
              { min: 80, max: 100, value: 85, label: t("journeys.cvAnalysis.selective") },
            ].map((preset) => {
              const threshold = config.scoreThreshold ?? 70
              const isActive = threshold >= preset.min && threshold <= preset.max
              return (
                <Button
                  key={preset.value}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => onUpdate({ ...config, scoreThreshold: preset.value })}
                  className={cn("text-xs", isActive && "bg-purple-600")}
                >
                  {preset.label} ({preset.min}-{preset.max})
                </Button>
              )
            })}
          </div>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          {t("journeys.cvAnalysis.thresholdDescription")}
        </p>
      </div>

      {/* Transparency Setting */}
      <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-4">
        <InfoIcon size="sm" className="mt-0.5 shrink-0 text-blue-500" />
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <Checkbox
              id="show-prompt"
              checked={config.showPromptInResults || false}
              onCheckedChange={(checked) => onUpdate({ ...config, showPromptInResults: !!checked })}
            />
            <Label
              htmlFor="show-prompt"
              className="cursor-pointer text-sm font-medium text-gray-700"
            >
              {t("journeys.cvAnalysis.showPromptInResults")}
            </Label>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            {t("journeys.cvAnalysis.showPromptDescription")}
          </p>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default CVAnalysisConfig
