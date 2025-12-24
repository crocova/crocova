"use client"

import * as React from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { CVAnalysisTemplate } from "@/types/journey"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import {
  BriefcaseIcon,
  CheckCircleIcon,
  CodeIcon,
  GraduationCapIcon,
  PaletteIcon,
  SettingsIcon,
  TrendingUpIcon,
} from "../atoms/icons"
import { WeightBalanceBar } from "./weight-balance-indicator"

// Icon size type for template icons
type IconSize = "xs" | "sm" | "md" | "lg"

// Map template icons to components
const TEMPLATE_ICONS: Record<
  string,
  React.ComponentType<{ size?: IconSize; className?: string }>
> = {
  code: CodeIcon,
  palette: PaletteIcon,
  briefcase: BriefcaseIcon,
  "graduation-cap": GraduationCapIcon,
  "trending-up": TrendingUpIcon,
  settings: SettingsIcon,
}

// Map categories to colors
const CATEGORY_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  technical: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-600" },
  creative: { bg: "bg-pink-50", border: "border-pink-200", text: "text-pink-600" },
  executive: { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-600" },
  entry_level: { bg: "bg-green-50", border: "border-green-200", text: "text-green-600" },
  sales: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-600" },
  custom: { bg: "bg-gray-50", border: "border-gray-200", text: "text-gray-600" },
}

interface TemplateSelectorCardProps {
  readonly template: CVAnalysisTemplate
  readonly isSelected: boolean
  readonly onSelect: () => void
  readonly className?: string
}

export function TemplateSelectorCard({
  template,
  isSelected,
  onSelect,
  className,
}: TemplateSelectorCardProps) {
  const t = useTranslations()
  const Icon = TEMPLATE_ICONS[template.icon] || SettingsIcon
  const colors = CATEGORY_COLORS[template.category] || CATEGORY_COLORS.custom

  return (
    <Button
      variant="ghost"
      onClick={onSelect}
      className={cn(
        "group relative flex h-auto w-full flex-col items-start rounded-xl border-2 p-4 text-left transition-all",
        isSelected
          ? "border-purple-500 bg-purple-50 ring-2 ring-purple-200 hover:bg-purple-50"
          : "border-gray-200 bg-white hover:border-gray-300 hover:bg-white hover:shadow-sm",
        className
      )}
    >
      {/* Selected Indicator */}
      {isSelected && (
        <div className="absolute top-3 right-3">
          <CheckCircleIcon size="sm" className="text-purple-600" />
        </div>
      )}

      {/* Icon and Title */}
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg",
            isSelected ? "bg-purple-100" : colors.bg
          )}
        >
          <Icon size="md" className={isSelected ? "text-purple-600" : colors.text} />
        </div>
        <div>
          <Heading level={4} size="sm" className="font-medium text-gray-900">
            {template.name}
          </Heading>
          <p className="text-xs text-gray-500">{template.description}</p>
        </div>
      </div>

      {/* Weight Distribution Preview */}
      <div className="mt-3 w-full">
        <WeightBalanceBar criteria={template.criteria} />
      </div>

      {/* Criteria Preview */}
      <div className="mt-2 flex flex-wrap gap-1">
        {template.criteria.map((criterion) => (
          <span
            key={criterion.id}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs",
              isSelected ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"
            )}
          >
            {criterion.name}
            <span className="text-gray-400">
              {t("journeys.cvAnalysis.weightPercent", { weight: criterion.weight })}
            </span>
          </span>
        ))}
      </div>
    </Button>
  )
}

/**
 * Custom template card for "Create your own" option
 */
export function CustomTemplateCard({
  isSelected,
  onSelect,
  className,
}: {
  readonly isSelected: boolean
  readonly onSelect: () => void
  readonly className?: string
}) {
  const t = useTranslations()
  return (
    <Button
      variant="ghost"
      onClick={onSelect}
      className={cn(
        "group relative flex h-auto w-full flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all",
        isSelected
          ? "border-purple-500 bg-purple-50 hover:bg-purple-50"
          : "border-gray-300 bg-gray-50 hover:border-purple-300 hover:bg-purple-50/50",
        className
      )}
    >
      {isSelected && (
        <div className="absolute top-3 right-3">
          <CheckCircleIcon size="sm" className="text-purple-600" />
        </div>
      )}

      <div
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-xl transition-colors",
          isSelected
            ? "bg-purple-100 text-purple-600"
            : "bg-gray-100 text-gray-400 group-hover:bg-purple-100 group-hover:text-purple-500"
        )}
      >
        <SettingsIcon size="lg" />
      </div>

      <Heading level={4} size="sm" className="mt-3 font-medium text-gray-900">
        {t("journeys.cvAnalysis.customConfiguration")}
      </Heading>
      <p className="mt-1 text-xs text-gray-500">
        {t("journeys.cvAnalysis.customConfigurationDescription")}
      </p>
    </Button>
  )
}
