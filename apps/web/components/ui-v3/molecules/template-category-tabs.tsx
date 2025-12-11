"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { JobPostingTemplateCategory } from "@/types/job-posting-template"

import { Button } from "../atoms/button"

interface TemplateCategoryTabsProps {
  readonly categoryIds: readonly (JobPostingTemplateCategory | "all")[]
  readonly activeCategory: JobPostingTemplateCategory | "all"
  readonly onCategoryChange: (category: JobPostingTemplateCategory | "all") => void
}

export function TemplateCategoryTabs({
  categoryIds,
  activeCategory,
  onCategoryChange,
}: TemplateCategoryTabsProps) {
  const t = useTranslations()

  return (
    <div className="flex justify-center">
      <div className="inline-flex rounded-sm border border-gray-200 bg-gray-50 p-1">
        {categoryIds.map((categoryId) => {
          const isActive = categoryId === activeCategory
          const categoryName = t(`jobPostings.templates.categories.${categoryId}.name`)

          return (
            <Button
              key={categoryId}
              variant="ghost"
              size="sm"
              onClick={() => onCategoryChange(categoryId)}
              className={cn(
                "rounded-sm px-4 py-2 text-sm font-medium transition-all duration-150",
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
