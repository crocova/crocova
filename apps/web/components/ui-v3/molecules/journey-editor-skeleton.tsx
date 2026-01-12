"use client"

import { cn } from "@/lib/utils"

import { SkeletonBox } from "./loading-skeleton"

// Journey name section skeleton (matches editable name section)
export function JourneyNameSkeleton() {
  return (
    <div className="border-b border-gray-100 px-6 py-4">
      <div className="flex items-center gap-3">
        {/* Journey icon */}
        <SkeletonBox className="h-10 w-10 rounded-lg" />
        {/* Name text */}
        <SkeletonBox className="h-7 w-64" />
        {/* Edit icon placeholder */}
        <SkeletonBox className="h-4 w-4" />
        {/* Help button - pushed to the right */}
        <div className="ml-auto">
          <SkeletonBox className="h-8 w-16 rounded-md" />
        </div>
      </div>
    </div>
  )
}

// Pipeline stage skeleton (single stage)
function PipelineStageSkeleton({ isFirst = false }: { readonly isFirst?: boolean }) {
  return (
    <div className="flex items-center">
      {/* Connector line (not for first stage) */}
      {!isFirst && <SkeletonBox className="h-0.5 w-8" />}
      {/* Stage */}
      <SkeletonBox className="h-16 w-32 rounded-lg" />
    </div>
  )
}

// Horizontal pipeline bar skeleton
export function HorizontalPipelineBarSkeleton() {
  return (
    <div className="bg-gradient-to-r from-gray-50/80 to-white px-6 py-8">
      <div className="flex items-center gap-2 overflow-x-auto">
        {/* Trigger stage */}
        <PipelineStageSkeleton isFirst />
        {/* Connector and step stages */}
        <PipelineStageSkeleton />
        <PipelineStageSkeleton />
        {/* Add step button */}
        <div className="flex items-center">
          <SkeletonBox className="h-0.5 w-4" />
          <SkeletonBox className="h-10 w-10 rounded-lg" />
          <SkeletonBox className="h-0.5 w-4" />
        </div>
        {/* END stage */}
        <PipelineStageSkeleton />
      </div>
    </div>
  )
}

// Step configuration panel skeleton (two-column layout)
export function StepConfigurationPanelSkeleton() {
  return (
    <div className="flex min-h-[400px]">
      {/* Left column - Configuration */}
      <div className="flex-1 border-r border-gray-100 p-6">
        {/* Header */}
        <div className="mb-6 space-y-2">
          <SkeletonBox className="h-6 w-40" />
          <SkeletonBox className="h-4 w-64" />
        </div>

        {/* Configuration fields */}
        <div className="space-y-4">
          <div className="space-y-2">
            <SkeletonBox className="h-4 w-24" />
            <SkeletonBox className="h-10 w-full rounded-md" />
          </div>
          <div className="space-y-2">
            <SkeletonBox className="h-4 w-32" />
            <SkeletonBox className="h-24 w-full rounded-md" />
          </div>
          <div className="space-y-2">
            <SkeletonBox className="h-4 w-28" />
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <SkeletonBox className="h-5 w-5 rounded" />
                  <SkeletonBox className="h-4 w-40" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right column - Actions/Notifications */}
      <div className="w-80 flex-shrink-0 p-6">
        {/* Header */}
        <div className="mb-6 space-y-2">
          <SkeletonBox className="h-6 w-24" />
          <SkeletonBox className="h-4 w-48" />
        </div>

        {/* Notification items */}
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SkeletonBox className="h-8 w-8 rounded" />
                  <SkeletonBox className="h-4 w-24" />
                </div>
                <SkeletonBox className="h-5 w-10 rounded-full" />
              </div>
            </div>
          ))}
          {/* Add notification button */}
          <SkeletonBox className="h-10 w-full rounded-md" />
        </div>
      </div>
    </div>
  )
}

export interface JourneyEditorSkeletonProps {
  readonly className?: string
}

/**
 * Combined skeleton for the journey editor content.
 * Matches the visual structure of JourneyEditorTemplate for seamless loading.
 */
export function JourneyEditorSkeleton({ className }: JourneyEditorSkeletonProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {/* Card 1: Journey Overview */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <JourneyNameSkeleton />
        <HorizontalPipelineBarSkeleton />
      </div>

      {/* Card 2: Step Configuration */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <StepConfigurationPanelSkeleton />
      </div>
    </div>
  )
}
