"use client"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { ChevronRightIcon } from "../atoms/icons"
import { CardContainer } from "../molecules/card-container"
import {
  HorizontalPipelineBarSkeleton,
  JourneyNameSkeleton,
  StepConfigurationPanelSkeleton,
} from "../molecules/journey-editor-skeleton"
import { SkeletonBox } from "../molecules/loading-skeleton"

/**
 * Skeleton template for the journey editor page.
 * Shows a loading state that matches the structure of JourneyEditorTemplate.
 */
export function JourneyEditorSkeletonTemplate() {
  const t = useTranslations()

  return (
    <div className="h-screen overflow-hidden bg-gray-50">
      {/* STICKY HEADER */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left: Title + Status */}
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-3">
                <Heading level={1} size="lg" className="text-gray-900">
                  {t("journeys.edit")}
                </Heading>
                {/* Status Badge skeleton */}
                <SkeletonBox className="h-6 w-20 rounded-full" />
              </div>
              <p className="mt-0.5 text-sm text-gray-500">{t("journeys.editor.subtitle")}</p>
            </div>
          </div>

          {/* Right: Actions (disabled) */}
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" disabled className="text-gray-600">
              {t("journeys.editor.cancel")}
            </Button>
            <Button type="button" size="sm" variant="default" disabled>
              {t("journeys.editor.saveChanges")}
            </Button>
            <Button type="button" size="sm" disabled className="gap-1 bg-[#a800b7]">
              {t("journeys.editor.activate")}
              <ChevronRightIcon size="sm" />
            </Button>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT - Two cards with skeletons */}
      <div className="h-[calc(100vh-73px)] space-y-6 overflow-auto p-6">
        {/* CARD 1: Journey Overview - Name + Pipeline */}
        <CardContainer padding="none" shadow="sm" border>
          <JourneyNameSkeleton />
          <HorizontalPipelineBarSkeleton />
        </CardContainer>

        {/* CARD 2: Step Configuration */}
        <CardContainer padding="none" shadow="sm" border className="flex-1">
          <StepConfigurationPanelSkeleton />
        </CardContainer>
      </div>
    </div>
  )
}
