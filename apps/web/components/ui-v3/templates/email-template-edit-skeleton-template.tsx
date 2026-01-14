"use client"

import { useAuth } from "@/contexts/auth"
import { usePreviewWindow } from "@/hooks/usePreviewWindow"
import { useTranslations } from "@/lib/i18n"
import { initialTemplatePreviewData } from "@/types/email-template"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon } from "../atoms/icons"
import { EmailPreview } from "../molecules/email-preview"
import { EmailTemplateFormSkeleton } from "../molecules/email-template-form-skeleton"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { PreviewWindowContainer } from "../organisms/preview-window-container"

/**
 * Skeleton template for the email template edit page.
 * Shows a loading state that matches the structure of EmailTemplateFormTemplate.
 */
export function EmailTemplateEditSkeletonTemplate() {
  const { user } = useAuth()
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
                  {t("emailTemplates.edit")}
                </Heading>
                <p className="truncate text-xs text-gray-500">{t("emailTemplates.editSubtitle")}</p>
              </div>
            </div>

            {/* Right: Actions - skeleton state */}
            <div className="flex shrink-0 items-center gap-1.5">
              {/* Status badge skeleton */}
              <SkeletonBox className="h-6 w-20 rounded-full" />
              <div className="mx-1 h-4 w-px bg-gray-200" />

              {/* Buttons (disabled during load) */}
              <Button type="button" variant="ghost" size="xs" disabled>
                {t("common.cancel")}
              </Button>
              <Button type="button" size="xs" disabled className="gap-0.5 bg-[#a800b7]">
                {t("common.saveChanges")}
                <ChevronRightIcon size="xs" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content - Split Panel */}
      <div className="flex h-[calc(100vh-48px)] overflow-hidden">
        {/* Form Panel with skeleton */}
        <div className="min-w-0 flex-1 overflow-y-auto border-r border-gray-200 bg-gray-50">
          <EmailTemplateFormSkeleton showVariablePalette={true} />
        </div>

        {/* Drag Handle */}
        <div className="relative z-[5] flex">
          <div className="relative h-full w-1 bg-gray-800">
            {/* Three-dot indicator - top quarter */}
            <div className="pointer-events-none absolute top-1/4 left-1/2 flex -translate-x-1/2 flex-col gap-1">
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
            </div>
            {/* Three-dot indicator - bottom */}
            <div className="pointer-events-none absolute top-3/4 left-1/2 flex -translate-x-1/2 flex-col gap-1">
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
              <div className="h-1 w-1 rounded-full bg-gray-400" />
            </div>
          </div>
        </div>

        {/* Preview Panel - shows real structure with empty content */}
        <div className="relative flex h-full w-[42%] flex-col overflow-hidden">
          <PreviewWindowContainer
            windowState={previewWindow.previewWindowState}
            animationState={previewWindow.animationState}
            onClose={previewWindow.handleWindowClose}
            onMinimize={previewWindow.handleWindowMinimize}
            onMaximize={previewWindow.handleWindowMaximize}
            onRestore={previewWindow.handleWindowRestore}
            title={t("emailTemplates.preview.title")}
            url={t("emailTemplates.preview.gmailUrl")}
            backgroundGradientId="email-sky"
            reopenLabel={t("emailTemplates.preview.openPreview")}
            windowRef={previewWindow.windowRef}
          >
            <EmailPreview
              subject=""
              body=""
              previewData={initialTemplatePreviewData}
              senderName={user?.name || undefined}
              senderEmail={user?.email || undefined}
              senderImage={user?.image}
            />
          </PreviewWindowContainer>
        </div>
      </div>
    </div>
  )
}
