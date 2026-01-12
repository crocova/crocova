"use client"

import { useEffect, useRef, useState } from "react"

import { Heading } from "@/components/ui-v3/atoms/heading"
import {
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  ClockIcon,
  UsersIcon,
} from "@/components/ui-v3/atoms/icons"
import { Input } from "@/components/ui-v3/atoms/input"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { EmailVariable, TemplatePreviewData } from "@/types/email-template"
import { EMAIL_VARIABLES, getVariablesByCategory, VariableCategory } from "@/types/email-template"

interface VariablePaletteProps {
  readonly onInsert: (variable: EmailVariable) => void
  readonly className?: string
  readonly previewValues: TemplatePreviewData
  readonly onPreviewValueChange: (key: keyof TemplatePreviewData, value: string) => void
  readonly highlightedVariableKey?: string | null
}

// Inline component for each variable row
function VariableRow({
  variable,
  previewValue,
  onPreviewValueChange,
  onInsert,
  isHighlighted,
}: {
  readonly variable: EmailVariable
  readonly previewValue: string
  readonly onPreviewValueChange: (value: string) => void
  readonly onInsert: () => void
  readonly isHighlighted?: boolean
}) {
  const rowRef = useRef<HTMLDivElement>(null)

  // Auto-scroll when highlighted
  useEffect(() => {
    if (isHighlighted && rowRef.current) {
      rowRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }
  }, [isHighlighted])

  return (
    <div
      ref={rowRef}
      className={cn(
        "flex flex-col gap-1.5 px-4 py-2.5 transition-all duration-300",
        isHighlighted ? "bg-purple-50 ring-2 ring-purple-400 ring-inset" : "hover:bg-gray-50/50"
      )}
    >
      {/* Row 1: Label */}
      <span className="text-sm font-medium text-gray-700">{variable.label}</span>

      {/* Row 2: Chip */}
      <span
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", variable.syntax)
          e.dataTransfer.effectAllowed = "copy"
        }}
        onClick={onInsert}
        className={cn(
          "inline-flex w-fit cursor-grab items-center rounded-full px-2 py-0.5",
          "bg-purple-100 text-purple-700",
          "text-xs font-medium",
          "transition-colors hover:bg-purple-200 active:cursor-grabbing",
          isHighlighted && "animate-pulse"
        )}
      >
        {variable.syntax}
      </span>

      {/* Row 3: Preview value input */}
      <Input
        value={previewValue}
        onChange={(e) => onPreviewValueChange(e.target.value)}
        placeholder={variable.example}
        className="h-7 text-xs"
      />
    </div>
  )
}

export function VariablePalette({
  onInsert,
  className,
  previewValues,
  onPreviewValueChange,
  highlightedVariableKey,
}: VariablePaletteProps) {
  const t = useTranslations()
  const [searchQuery, setSearchQuery] = useState("")

  const variablesByCategory = getVariablesByCategory()

  // Filter variables based on search
  const filteredVariables = EMAIL_VARIABLES.filter((variable) => {
    if (!searchQuery) return true
    const search = searchQuery.toLowerCase()
    return (
      variable.label.toLowerCase().includes(search) ||
      variable.key.toLowerCase().includes(search) ||
      variable.syntax.toLowerCase().includes(search)
    )
  })

  const categoryIcons: Record<VariableCategory, React.ReactNode> = {
    [VariableCategory.APPLICANT]: <UsersIcon size="sm" className="text-gray-400" />,
    [VariableCategory.JOB]: <BriefcaseIcon size="sm" className="text-gray-400" />,
    [VariableCategory.ORGANIZATION]: <BuildingIcon size="sm" className="text-gray-400" />,
    [VariableCategory.SYSTEM]: <ClockIcon size="sm" className="text-gray-400" />,
    [VariableCategory.INTERVIEW]: <CalendarIcon size="sm" className="text-gray-400" />,
  }

  const categoryLabels: Record<VariableCategory, string> = {
    [VariableCategory.APPLICANT]: t("emailTemplates.variables.categories.applicant"),
    [VariableCategory.JOB]: t("emailTemplates.variables.categories.job"),
    [VariableCategory.ORGANIZATION]: t("emailTemplates.variables.categories.organization"),
    [VariableCategory.SYSTEM]: t("emailTemplates.variables.categories.system"),
    [VariableCategory.INTERVIEW]: t("emailTemplates.variables.categories.interview"),
  }

  return (
    <div className={cn("flex h-full flex-col bg-white", className)}>
      {/* Header */}
      <div className="border-b border-gray-100 px-4 py-3">
        <Heading level={3} size="sm" className="text-gray-900">
          {t("emailTemplates.variables.title")}
        </Heading>
      </div>

      {/* Search */}
      <div className="border-b border-gray-100 px-3 py-2">
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("emailTemplates.variables.search")}
          className="h-8 text-sm"
        />
      </div>

      {/* Variables List */}
      <div className="flex-1 overflow-y-auto">
        {searchQuery ? (
          // Search Results - flat list
          <div className="py-1">
            {filteredVariables.length > 0 ? (
              filteredVariables.map((variable) => (
                <VariableRow
                  key={variable.key}
                  variable={variable}
                  previewValue={previewValues[variable.key as keyof TemplatePreviewData] || ""}
                  onPreviewValueChange={(value) =>
                    onPreviewValueChange(variable.key as keyof TemplatePreviewData, value)
                  }
                  onInsert={() => onInsert(variable)}
                  isHighlighted={highlightedVariableKey === variable.key}
                />
              ))
            ) : (
              <div className="px-4 py-6 text-center text-sm text-gray-400">
                {t("emailTemplates.variables.noResults")}
              </div>
            )}
          </div>
        ) : (
          // Grouped by Category - flat sections
          <div>
            {(Object.keys(variablesByCategory) as VariableCategory[]).map((category, index) => {
              const variables = variablesByCategory[category]
              if (!variables || variables.length === 0) return null

              return (
                <div key={category}>
                  {/* Section divider (except first) */}
                  {index > 0 && <div className="border-t border-gray-100" />}

                  {/* Section Header */}
                  <div className="flex items-center gap-2 px-4 py-2">
                    {categoryIcons[category]}
                    <span className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                      {categoryLabels[category]}
                    </span>
                  </div>

                  {/* Variables */}
                  {variables.map((variable) => (
                    <VariableRow
                      key={variable.key}
                      variable={variable}
                      previewValue={previewValues[variable.key as keyof TemplatePreviewData] || ""}
                      onPreviewValueChange={(value) =>
                        onPreviewValueChange(variable.key as keyof TemplatePreviewData, value)
                      }
                      onInsert={() => onInsert(variable)}
                      isHighlighted={highlightedVariableKey === variable.key}
                    />
                  ))}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
