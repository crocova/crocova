"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { EmailTemplatePickerCategory } from "@/types/email-template-picker"

import { Button } from "../atoms/button"

interface EmailTemplateCategoryTabsProps {
  readonly categoryIds: readonly (EmailTemplatePickerCategory | "all")[]
  readonly activeCategory: EmailTemplatePickerCategory | "all"
  readonly onCategoryChange: (category: EmailTemplatePickerCategory | "all") => void
}

export function EmailTemplateCategoryTabs({
  categoryIds,
  activeCategory,
  onCategoryChange,
}: EmailTemplateCategoryTabsProps) {
  const t = useTranslations()

  return (
    <div className="flex justify-center">
      <div className="inline-flex flex-wrap justify-center gap-1 rounded-sm border border-gray-200 bg-gray-50 p-1">
        {categoryIds.map((categoryId) => {
          const isActive = categoryId === activeCategory
          const categoryName = t(`emailTemplates.picker.categories.${categoryId}.name`)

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
