"use client"

import { cn } from "@/lib/utils"

import { SkeletonBox } from "./loading-skeleton"

// Reusable form field skeleton
function FormFieldSkeleton({ className }: { readonly className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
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
          <SkeletonBox className="h-4 w-56" />
        </div>
        {/* Help button */}
        <SkeletonBox className="h-8 w-16 rounded-md" />
      </div>

      {/* Form fields */}
      <div className="grid grid-cols-1 gap-5">
        <FormFieldSkeleton /> {/* Title */}
        <FormFieldSkeleton /> {/* Department */}
        <FormFieldSkeleton /> {/* Locations */}
      </div>
    </div>
  )
}

// Description section skeleton (matches DescriptionSection layout)
function DescriptionSectionSkeleton() {
  return (
    <div className="space-y-5 px-6 py-6">
      {/* Header */}
      <div className="space-y-2">
        <SkeletonBox className="h-6 w-28" />
        <SkeletonBox className="h-4 w-64" />
      </div>

      {/* Editor area */}
      <SkeletonBox className="h-[280px] w-full rounded-md" />
    </div>
  )
}

// Internal notes section skeleton (matches InternalNotesSection layout)
function InternalNotesSectionSkeleton() {
  return (
    <div className="space-y-5 px-6 py-6">
      {/* Header with warning box style */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <SkeletonBox className="h-5 w-5 rounded" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <SkeletonBox className="h-5 w-32" />
              <SkeletonBox className="h-5 w-16 rounded-full" />
            </div>
            <SkeletonBox className="h-4 w-80" />
          </div>
        </div>
      </div>

      {/* Editor area */}
      <SkeletonBox className="h-[120px] w-full rounded-md" />
    </div>
  )
}

// Custom fields section skeleton (matches CustomFieldsSection layout)
function CustomFieldsSectionSkeleton() {
  return (
    <div className="space-y-5 px-6 py-6">
      {/* Header */}
      <div className="space-y-2">
        <SkeletonBox className="h-6 w-40" />
        <SkeletonBox className="h-4 w-72" />
      </div>

      {/* Fixed fields */}
      <div className="space-y-3">
        <SkeletonBox className="h-5 w-24" /> {/* "Fixed Fields" label */}
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
              <SkeletonBox className="h-4 w-4" />
              <SkeletonBox className="h-4 w-6" />
              <SkeletonBox className="h-4 w-20" />
              <div className="ml-auto flex items-center gap-4">
                <SkeletonBox className="h-4 w-16" />
                <SkeletonBox className="h-4 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom fields area */}
      <div className="space-y-3">
        <SkeletonBox className="h-5 w-28" /> {/* "Custom Fields" label */}
        <div className="rounded-lg border-2 border-dashed border-gray-200 p-6">
          <div className="flex flex-col items-center gap-3">
            <SkeletonBox className="h-10 w-10 rounded-lg" />
            <SkeletonBox className="h-4 w-48" />
            <div className="flex gap-2">
              <SkeletonBox className="h-8 w-24 rounded-md" />
              <SkeletonBox className="h-8 w-24 rounded-md" />
            </div>
          </div>
        </div>
      </div>

      {/* Fast Track toggle */}
      <div className="flex items-center gap-3 rounded-lg border border-purple-200 bg-purple-50 p-4">
        <SkeletonBox className="h-5 w-5 rounded" />
        <div className="flex-1 space-y-1">
          <SkeletonBox className="h-5 w-40" />
          <SkeletonBox className="h-4 w-64" />
        </div>
      </div>
    </div>
  )
}

// Section divider
function SectionDivider() {
  return <div className="border-t border-gray-100" />
}

export interface JobPostingFormSkeletonProps {
  readonly className?: string
}

/**
 * Skeleton loading state for JobPostingFormTemplate.
 * Matches the visual structure of the form for seamless loading transitions.
 */
export function JobPostingFormSkeleton({ className }: JobPostingFormSkeletonProps) {
  return (
    <div className={cn("px-6 py-8", className)}>
      {/* Form Card */}
      <div className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
        <BasicInfoSectionSkeleton />
        <SectionDivider />
        <DescriptionSectionSkeleton />
        <SectionDivider />
        <InternalNotesSectionSkeleton />
        <SectionDivider />
        <CustomFieldsSectionSkeleton />
      </div>
    </div>
  )
}

// Export individual components for custom compositions
export {
  BasicInfoSectionSkeleton,
  DescriptionSectionSkeleton,
  InternalNotesSectionSkeleton,
  CustomFieldsSectionSkeleton,
  FormFieldSkeleton,
}
