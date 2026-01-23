"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { InterviewTemplatePickerCategoryWithAll } from "@/types/interview-template-picker"

import { Button } from "../atoms/button"

interface InterviewTemplateCategoryTabsProps {
  readonly categoryIds: readonly InterviewTemplatePickerCategoryWithAll[]
  readonly activeCategory: InterviewTemplatePickerCategoryWithAll
  readonly onCategoryChange: (category: InterviewTemplatePickerCategoryWithAll) => void
}

export function InterviewTemplateCategoryTabs({
  categoryIds,
  activeCategory,
  onCategoryChange,
}: InterviewTemplateCategoryTabsProps) {
  const t = useTranslations()

  return (
    <div className="flex justify-center">
      <div className="inline-flex flex-wrap justify-center gap-1 rounded-sm border border-gray-200 bg-gray-50 p-1">
        {categoryIds.map((categoryId) => {
          const isActive = categoryId === activeCategory
          const categoryName = t(`interviewTemplates.picker.categories.${categoryId}.name`)

          return (
            <Button
              key={categoryId}
              variant="ghost"
              size="sm"
              onClick={() => onCategoryChange(categoryId)}
              className={cn(
                "rounded-sm px-3 py-2 text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:bg-gray-100/50 hover:text-gray-900"
              )}
              aria-pressed={isActive}
            >
              {categoryName}
            </Button>
          )
        })}
      </div>
    </div>
  )
}
