"use client"

import { usePreviewWindow } from "@/hooks/usePreviewWindow"
import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon, HelpCircleIcon } from "../atoms/icons"
import { Label } from "../atoms/label"
import { CareerPagePreview, type CareerPageFormData } from "../molecules/career-page-preview"
import { CollapsibleSection } from "../molecules/collapsible-section"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { PreviewWindowContainer } from "../organisms/preview-window-container"

// Initial empty state for skeleton preview
const initialCareerPageFormData: CareerPageFormData = {
  id: "",
  organizationId: "",
  status: "DRAFT",
  sectionsOrder: [],
  heroHeadline: "",
  heroSubheadline: "",
  aboutTitle: "",
  aboutContent: "",
  jobsShowSearch: false,
  perks: [],
}

/**
 * Skeleton template for the career page editor.
 * Shows UX elements immediately (labels, sections) with skeleton only for data fields.
 * Preview panel shows real CareerPagePreview with empty data.
 */
export function CareerPageEditSkeletonTemplate() {
  const t = useTranslations()
  const previewWindow = usePreviewWindow()

  return (
    <div className="h-screen overflow-hidden bg-gray-50">
      {/* Header - matches EditorHeader structure */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="px-6 py-2.5">
          <div className="flex items-center justify-between">
            {/* Left: Title Section */}
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled
                className="shrink-0 text-gray-500"
              >
                <ChevronLeftIcon size="sm" />
              </Button>
              <div className="min-w-0">
                <Heading level={1} size="lg">
                  {t("careerPage.title")}
                </Heading>
                <p className="truncate text-xs text-gray-500">{t("careerPage.subtitle")}</p>
              </div>
            </div>

            {/* Right: Actions - skeleton for status, real buttons disabled */}
            <div className="flex shrink-0 items-center gap-1.5">
              <SkeletonBox className="h-6 w-20 rounded-full" />
              <div className="mx-1 h-4 w-px bg-gray-200" />
              <Button type="button" variant="ghost" size="xs" disabled>
                {t("common.cancel")}
              </Button>
              <Button type="button" size="xs" variant="outline" disabled>
                {t("common.saveChanges")}
              </Button>
              <Button type="button" size="xs" disabled className="gap-0.5 bg-[#a800b7]">
                {t("careerPage.publish")}
                <ChevronRightIcon size="xs" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content - Split Panel */}
      <div className="flex h-[calc(100vh-48px)] overflow-hidden">
        {/* Form Panel - shows real section headers, skeleton for inputs */}
        <div
          className="min-w-0 overflow-y-auto border-r border-gray-200 bg-gray-50"
          style={{ width: "33%" }}
        >
          <div className="px-6 py-4">
            <div className="overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm">
              {/* Form Header - real text with disabled Help button */}
              <div className="flex items-start justify-between border-b border-gray-100 px-6 py-4">
                <div>
                  <Heading level={2} size="md" className="text-gray-900">
                    {t("careerPage.formPanelTitle")}
                  </Heading>
                  <p className="mt-1 text-sm text-gray-500">{t("careerPage.subtitle")}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled
                  className="gap-1.5 text-gray-400"
                >
                  <HelpCircleIcon size="sm" />
                  <span>{t("common.help")}</span>
                </Button>
              </div>

              {/* Branding Section - real labels, skeleton for inputs */}
              <CollapsibleSection
                id="branding-skeleton"
                title={t("careerPage.sections.branding")}
                description={t("careerPage.sections.brandingDescription")}
                defaultExpanded
              >
                <div className="space-y-6">
                  {/* Logo Display skeleton */}
                  <div className="rounded-sm border border-gray-100 bg-gray-50/50 p-4">
                    <div className="flex items-center gap-4">
                      <SkeletonBox className="h-16 w-16 rounded-sm" />
                      <div className="flex-1 space-y-2">
                        <SkeletonBox className="h-4 w-20" />
                        <SkeletonBox className="h-3 w-40" />
                      </div>
                    </div>
                  </div>

                  {/* Brand Colors - real label, skeleton pickers */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <Heading level={4} size="sm" className="font-medium text-gray-900">
                        {t("careerPage.branding.brandColors")}
                      </Heading>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <SkeletonBox className="h-24 rounded-md" />
                      <SkeletonBox className="h-24 rounded-md" />
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <div className="border-t border-gray-100" />

              {/* Hero Section - real labels, skeleton for inputs */}
              <CollapsibleSection
                id="hero-skeleton"
                title={t("careerPage.sections.hero")}
                description={t("careerPage.sections.heroDescription")}
                defaultExpanded
              >
                <div className="space-y-6">
                  {/* Logo Settings */}
                  <div className="space-y-4">
                    <Heading level={4} size="sm" className="font-medium text-gray-900">
                      {t("careerPage.hero.logoSettings")}
                    </Heading>
                    <SkeletonBox className="h-10 w-full rounded-md" />
                    <SkeletonBox className="h-10 w-full rounded-md" />
                  </div>

                  {/* Background Settings */}
                  <div className="space-y-4 border-t border-gray-100 pt-6">
                    <Heading level={4} size="sm" className="font-medium text-gray-900">
                      {t("careerPage.hero.backgroundSettings")}
                    </Heading>
                    <SkeletonBox className="h-32 w-full rounded-md" />
                  </div>

                  {/* Content Settings */}
                  <div className="space-y-4 border-t border-gray-100 pt-6">
                    <Heading level={4} size="sm" className="font-medium text-gray-900">
                      {t("careerPage.hero.contentSettings")}
                    </Heading>
                    <div className="space-y-2">
                      <Label className="text-sm text-gray-700">
                        {t("careerPage.hero.headline")}
                      </Label>
                      <SkeletonBox className="h-10 w-full rounded-md" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm text-gray-700">
                        {t("careerPage.hero.subheadline")}
                      </Label>
                      <SkeletonBox className="h-10 w-full rounded-md" />
                    </div>
                  </div>
                </div>
              </CollapsibleSection>

              <div className="border-t border-gray-100" />

              {/* About Section - collapsed by default */}
              <CollapsibleSection
                id="about-skeleton"
                title={t("careerPage.sections.about")}
                description={t("careerPage.sections.aboutDescription")}
                defaultExpanded={false}
              >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      {t("careerPage.about.title")}
                    </Label>
                    <SkeletonBox className="h-10 w-full rounded-md" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      {t("careerPage.about.content")}
                    </Label>
                    <SkeletonBox className="h-32 w-full rounded-md" />
                  </div>
                </div>
              </CollapsibleSection>

              <div className="border-t border-gray-100" />

              {/* Perks Section - collapsed by default */}
              <CollapsibleSection
                id="perks-skeleton"
                title={t("careerPage.sections.perks")}
                description={t("careerPage.sections.perksDescription")}
                defaultExpanded={false}
              >
                <div className="space-y-2">
                  <SkeletonBox className="h-12 w-full rounded-md" />
                  <SkeletonBox className="h-12 w-full rounded-md" />
                </div>
              </CollapsibleSection>
            </div>
          </div>
        </div>

        {/* Drag Handle */}
        <div className="relative z-[5] flex">
          <div className="relative h-full w-1 bg-gray-800">
            <div className="pointer-events-none absolute top-1/4 left-1/2 flex -translate-x-1/2 flex-col gap-1">
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
            </div>
            <div className="pointer-events-none absolute top-3/4 left-1/2 flex -translate-x-1/2 flex-col gap-1">
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
            </div>
          </div>
        </div>

        {/* Preview Panel - shows real CareerPagePreview with empty data */}
        <div className="relative flex h-full flex-1 flex-col overflow-hidden">
          <PreviewWindowContainer
            windowState={previewWindow.previewWindowState}
            animationState={previewWindow.animationState}
            onClose={previewWindow.handleWindowClose}
            onMinimize={previewWindow.handleWindowMinimize}
            onMaximize={previewWindow.handleWindowMaximize}
            onRestore={previewWindow.handleWindowRestore}
            title={t("common.preview")}
            url={t("common.preview")}
            backgroundGradientId="career-page-sky"
            reopenLabel={t("common.preview")}
            windowRef={previewWindow.windowRef}
          >
            <CareerPagePreview
              data={initialCareerPageFormData}
              organizationName=""
              organizationLogo={undefined}
            />
          </PreviewWindowContainer>
        </div>
      </div>
    </div>
  )
}
