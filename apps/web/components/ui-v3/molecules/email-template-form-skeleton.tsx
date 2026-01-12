"use client"

import { cn } from "@/lib/utils"

import { SkeletonBox } from "./loading-skeleton"

// Reusable form field skeleton
function FormFieldSkeleton({ wide = false }: { readonly wide?: boolean }) {
  return (
    <div className={cn("space-y-2", wide && "lg:col-span-2")}>
      {/* Label */}
      <SkeletonBox className="h-4 w-24" />
      {/* Input */}
      <SkeletonBox className="h-10 w-full rounded-md" />
    </div>
  )
}

// Basic info section skeleton (matches BasicInfoSection layout)
function BasicInfoSectionSkeleton() {
  return (
    <div className="space-y-5 px-6 py-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <SkeletonBox className="h-6 w-32" />
          <SkeletonBox className="h-4 w-48" />
        </div>
        {/* Help button */}
        <SkeletonBox className="h-8 w-16 rounded-md" />
      </div>

      {/* Form fields */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <FormFieldSkeleton wide /> {/* Name */}
        <FormFieldSkeleton wide /> {/* Subject */}
        <FormFieldSkeleton /> {/* Category */}
      </div>
    </div>
  )
}

// Email body section skeleton (matches EmailBodySection layout)
function EmailBodySectionSkeleton() {
  return (
    <div className="space-y-5 px-6 py-6">
      {/* Header */}
      <div className="space-y-2">
        <SkeletonBox className="h-6 w-28" />
        <SkeletonBox className="h-4 w-56" />
      </div>

      {/* Editor area */}
      <div className="space-y-2">
        <SkeletonBox className="h-4 w-16" /> {/* Label */}
        <SkeletonBox className="h-[400px] w-full rounded-md" /> {/* Rich text editor */}
      </div>
    </div>
  )
}

// Variable palette skeleton
function VariablePaletteSkeleton() {
  return (
    <div className="h-[600px] overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <SkeletonBox className="h-5 w-24" />
      </div>
      <div className="space-y-3 p-4">
        {/* Variable groups */}
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <SkeletonBox className="h-4 w-20" />
            <div className="flex flex-wrap gap-2">
              <SkeletonBox className="h-7 w-20 rounded-full" />
              <SkeletonBox className="h-7 w-16 rounded-full" />
              <SkeletonBox className="h-7 w-24 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Section divider
function SectionDivider() {
  return <div className="border-t border-gray-100" />
}

export interface EmailTemplateFormSkeletonProps {
  readonly className?: string
  readonly showVariablePalette?: boolean
}

/**
 * Skeleton loading state for EmailTemplateFormTemplate.
 * Matches the visual structure of the form for seamless loading transitions.
 */
export function EmailTemplateFormSkeleton({
  className,
  showVariablePalette = true,
}: EmailTemplateFormSkeletonProps) {
  return (
    <div className={cn("flex gap-6 px-6 py-8", className)}>
      {/* Form Card */}
      <div className="min-w-0 flex-1">
        <div className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
          <BasicInfoSectionSkeleton />
          <SectionDivider />
          <EmailBodySectionSkeleton />
        </div>
      </div>

      {/* Variable Palette */}
      {showVariablePalette && (
        <div className="sticky top-8 h-fit w-80 flex-shrink-0">
          <VariablePaletteSkeleton />
        </div>
      )}
    </div>
  )
}

// Export individual components for custom compositions
export {
  BasicInfoSectionSkeleton,
  EmailBodySectionSkeleton,
  VariablePaletteSkeleton,
  FormFieldSkeleton,
}
