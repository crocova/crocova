"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { PreviewLayout } from "@/types/journey"

import { Button } from "../atoms/button"
import { Label } from "../atoms/label"

interface LayoutSelectorProps {
  value: PreviewLayout
  onChange: (layout: PreviewLayout) => void
}

export function LayoutSelector({ value, onChange }: LayoutSelectorProps) {
  const t = useTranslations()

  return (
    <div className="space-y-3">
      <div>
        <Label className="text-sm font-medium text-gray-700">
          {t("journeys.form.layoutStyle")}
        </Label>
        <p className="mt-0.5 text-xs text-gray-500">{t("journeys.form.layoutStyleDescription")}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Classic Layout Option */}
        <LayoutCard
          layout="classic"
          selected={value === "classic"}
          onClick={() => onChange("classic")}
          label={t("journeys.form.layoutClassic")}
          description={t("journeys.form.layoutClassicDescription")}
        >
          <ClassicLayoutPreview />
        </LayoutCard>

        {/* Modern Layout Option */}
        <LayoutCard
          layout="modern"
          selected={value === "modern"}
          onClick={() => onChange("modern")}
          label={t("journeys.form.layoutModern")}
          description={t("journeys.form.layoutModernDescription")}
        >
          <ModernLayoutPreview />
        </LayoutCard>
      </div>
    </div>
  )
}

interface LayoutCardProps {
  layout: PreviewLayout
  selected: boolean
  onClick: () => void
  label: string
  description: string
  children: React.ReactNode
}

function LayoutCard({ selected, onClick, label, description, children }: LayoutCardProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className={cn(
        "relative flex h-auto flex-col rounded-xl border-2 p-3 text-left transition-all",
        "hover:border-purple-300 hover:bg-purple-50/50",
        selected
          ? "border-purple-500 bg-purple-50/50 ring-1 ring-purple-500"
          : "border-gray-200 bg-white"
      )}
    >
      {/* Selection indicator */}
      {selected && (
        <div className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-purple-500">
          <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}

      {/* Mini preview */}
      <div className="mb-3 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 p-2">
        {children}
      </div>

      {/* Label and description */}
      <div>
        <span className={cn("text-sm font-medium", selected ? "text-purple-700" : "text-gray-900")}>
          {label}
        </span>
        <p className="mt-0.5 text-xs text-gray-500">{description}</p>
      </div>
    </Button>
  )
}

// Mini preview for Classic layout - single-column centered
function ClassicLayoutPreview() {
  return (
    <div className="flex h-24 flex-col items-center bg-white p-2">
      {/* Centered logo */}
      <div className="mb-1.5 h-4 w-4 rounded bg-purple-200" />

      {/* Centered title */}
      <div className="mb-1 h-1.5 w-12 rounded-sm bg-gray-300" />

      {/* Meta info row */}
      <div className="mb-1.5 flex gap-1">
        <div className="h-1 w-4 rounded-sm bg-gray-200" />
        <div className="h-1 w-4 rounded-sm bg-gray-200" />
      </div>

      {/* Description lines */}
      <div className="mb-1.5 w-full space-y-0.5">
        <div className="mx-auto h-0.5 w-full rounded-sm bg-gray-100" />
        <div className="mx-auto h-0.5 w-5/6 rounded-sm bg-gray-100" />
      </div>

      {/* Form fields */}
      <div className="w-full space-y-1">
        <div className="h-1.5 w-full rounded-sm border border-gray-200 bg-gray-50" />
        <div className="h-1.5 w-full rounded-sm border border-gray-200 bg-gray-50" />
      </div>

      {/* Submit button */}
      <div className="mt-1.5 h-2 w-full rounded-sm bg-gray-800" />
    </div>
  )
}

// Mini preview for Modern layout - two-column with tabs
function ModernLayoutPreview() {
  return (
    <div className="flex h-24 flex-col bg-white p-2">
      {/* Centered logo */}
      <div className="mx-auto mb-1 h-3 w-3 rounded bg-purple-200" />

      {/* Centered title */}
      <div className="mx-auto mb-2 h-1.5 w-10 rounded-sm bg-gray-300" />

      {/* Two-column layout */}
      <div className="flex flex-1 gap-2">
        {/* Left sidebar - metadata */}
        <div className="w-1/3 space-y-1.5 border-r border-gray-100 pr-2">
          <div>
            <div className="mb-0.5 h-0.5 w-4 rounded-sm bg-gray-200" />
            <div className="h-1 w-6 rounded-sm bg-gray-300" />
          </div>
          <div>
            <div className="mb-0.5 h-0.5 w-5 rounded-sm bg-gray-200" />
            <div className="h-1 w-5 rounded-sm bg-gray-300" />
          </div>
        </div>

        {/* Right content - tabs and content */}
        <div className="flex-1">
          {/* Tab bar */}
          <div className="mb-1.5 flex gap-1 border-b border-gray-100 pb-1">
            <div className="h-1 w-5 rounded-sm bg-gray-800" />
            <div className="h-1 w-5 rounded-sm bg-gray-200" />
          </div>

          {/* Content lines */}
          <div className="space-y-0.5">
            <div className="h-0.5 w-full rounded-sm bg-gray-100" />
            <div className="h-0.5 w-4/5 rounded-sm bg-gray-100" />
            <div className="h-0.5 w-3/5 rounded-sm bg-gray-100" />
          </div>
        </div>
      </div>
    </div>
  )
}
