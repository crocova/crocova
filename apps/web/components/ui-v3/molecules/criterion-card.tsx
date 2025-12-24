"use client"

import * as React from "react"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { CriterionConfig } from "@/types/journey"

import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { CloseIcon, GripVerticalIcon, SettingsIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"

interface CriterionCardProps {
  readonly criterion: CriterionConfig
  readonly onUpdate: (updates: Partial<CriterionConfig>) => void
  readonly onRemove: () => void
  readonly isExpanded?: boolean
  readonly onToggleExpand?: () => void
  readonly className?: string
}

export function CriterionCard({
  criterion,
  onUpdate,
  onRemove,
  isExpanded = false,
  onToggleExpand,
  className,
}: CriterionCardProps) {
  const t = useTranslations()

  // dnd-kit sortable hook
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: criterion.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }
  const [keywordInput, setKeywordInput] = React.useState("")

  const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value) && value >= 0 && value <= 100) {
      onUpdate({ weight: value })
    }
  }

  const handleAddKeyword = () => {
    const trimmed = keywordInput.trim()
    if (trimmed && !criterion.keywords?.includes(trimmed)) {
      onUpdate({
        keywords: [...(criterion.keywords || []), trimmed],
      })
      setKeywordInput("")
    }
  }

  const handleRemoveKeyword = (keyword: string) => {
    onUpdate({
      keywords: criterion.keywords?.filter((k) => k !== keyword) || [],
    })
  }

  const handleKeywordKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleAddKeyword()
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-lg border bg-white transition-all",
        isDragging ? "border-purple-300 opacity-50 shadow-lg" : "border-gray-200",
        isExpanded ? "ring-2 ring-purple-100" : "",
        className
      )}
    >
      {/* Header Row */}
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Drag Handle */}
        <Button
          variant="ghost"
          size="sm"
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none p-1 text-gray-400 hover:bg-transparent hover:text-gray-600 active:cursor-grabbing"
        >
          <GripVerticalIcon size="sm" />
        </Button>

        {/* Name Input */}
        <div className="min-w-0 flex-1">
          <Input
            value={criterion.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            placeholder={t("journeys.cvAnalysis.criterionName")}
            className="h-8 border-0 bg-transparent px-0 text-sm font-medium shadow-none focus:ring-0"
          />
        </div>

        {/* Weight Input */}
        <div className="flex items-center gap-1">
          <Input
            type="number"
            min={0}
            max={100}
            value={criterion.weight}
            onChange={handleWeightChange}
            className="h-8 w-20 text-center text-sm"
          />
          <span className="text-sm text-gray-500">%</span>
        </div>

        {/* Required Checkbox */}
        <div className="flex items-center gap-1.5">
          <Checkbox
            id={`required-${criterion.id}`}
            checked={criterion.isRequired}
            onCheckedChange={(checked) => onUpdate({ isRequired: !!checked })}
          />
          <Label
            htmlFor={`required-${criterion.id}`}
            className="cursor-pointer text-xs text-gray-500"
          >
            {t("journeys.cvAnalysis.required")}
          </Label>
        </div>

        {/* Expand/Settings Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleExpand}
          className={cn(
            "h-8 w-8 p-0 text-gray-400 hover:text-gray-600",
            isExpanded && "bg-purple-50 text-purple-600"
          )}
        >
          <SettingsIcon size="sm" />
        </Button>

        {/* Remove Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="h-8 w-8 p-0 text-gray-400 hover:bg-red-50 hover:text-red-500"
        >
          <CloseIcon size="sm" />
        </Button>
      </div>

      {/* Expanded Section */}
      {isExpanded && (
        <div className="border-t border-gray-100 px-4 py-3">
          <div className="space-y-4">
            {/* Description */}
            <div>
              <Label className="mb-1.5 block text-xs text-gray-500">
                {t("journeys.cvAnalysis.description")}
              </Label>
              <Input
                value={criterion.description || ""}
                onChange={(e) => onUpdate({ description: e.target.value })}
                placeholder={t("journeys.cvAnalysis.descriptionPlaceholder")}
                className="text-sm"
              />
            </div>

            {/* Keywords */}
            <div>
              <Label className="mb-1.5 block text-xs text-gray-500">
                {t("journeys.cvAnalysis.keywords")}
              </Label>
              <div className="flex flex-wrap gap-2">
                {criterion.keywords?.map((keyword) => (
                  <span
                    key={keyword}
                    className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1 text-xs text-purple-700"
                  >
                    {keyword}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveKeyword(keyword)}
                      className="ml-0.5 h-auto p-0 text-purple-400 hover:bg-transparent hover:text-purple-600"
                    >
                      <CloseIcon size="xs" />
                    </Button>
                  </span>
                ))}
                <Input
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={handleKeywordKeyDown}
                  onBlur={handleAddKeyword}
                  placeholder={t("journeys.cvAnalysis.addKeyword")}
                  className="h-7 w-32 text-xs"
                />
              </div>
              <p className="mt-1.5 text-xs text-gray-400">
                {t("journeys.cvAnalysis.keywordsHelp")}
              </p>
            </div>

            {/* Weight Slider Visual */}
            <div>
              <div className="flex items-center justify-between">
                <Label className="text-xs text-gray-500">{t("journeys.cvAnalysis.weight")}</Label>
                <span className="text-xs font-medium text-gray-700">{criterion.weight}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full bg-purple-500 transition-all"
                  style={{ width: `${criterion.weight}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Compact version for read-only display
 */
export function CriterionCardCompact({
  criterion,
  className,
}: {
  readonly criterion: CriterionConfig
  readonly className?: string
}) {
  const t = useTranslations()

  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-3 py-2",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">{criterion.name}</span>
        {criterion.isRequired && (
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">
            {t("journeys.cvAnalysis.required")}
          </span>
        )}
      </div>
      <span className="text-sm font-medium text-purple-600">{criterion.weight}%</span>
    </div>
  )
}
