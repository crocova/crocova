"use client"

import { cn } from "@/lib/utils"
import type { JobPostingTemplateCategory, TemplateCategory } from "@/types/job-posting-template"

import { Button } from "../atoms/button"

interface TemplateCategoryTabsProps {
  categories: TemplateCategory[]
  activeCategory: JobPostingTemplateCategory | "all"
  onCategoryChange: (category: JobPostingTemplateCategory | "all") => void
}

export function TemplateCategoryTabs({
  categories,
  activeCategory,
  onCategoryChange,
}: TemplateCategoryTabsProps) {
  return (
    <div className="flex justify-center">
      <div className="inline-flex rounded-sm border border-gray-200 bg-gray-50 p-1">
        {categories.map((category) => {
          const isActive = category.id === activeCategory

          return (
            <Button
              key={category.id}
              variant="ghost"
              size="sm"
              onClick={() => onCategoryChange(category.id)}
              className={cn(
                "rounded-sm px-4 py-2 text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:bg-gray-100/50 hover:text-gray-900"
              )}
              aria-pressed={isActive}
            >
              {category.name}
            </Button>
          )
        })}
      </div>
    </div>
  )
}
