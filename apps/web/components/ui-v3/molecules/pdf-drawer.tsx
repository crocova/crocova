"use client"

import * as React from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { CloseIcon, DownloadIcon } from "../atoms/icons"
import { PdfViewer } from "./pdf-viewer"

export interface PdfDrawerProps {
  /** Whether the drawer is open */
  readonly isOpen: boolean
  /** Callback when the drawer should close */
  readonly onClose: () => void
  /** PDF file to display (Blob or URL) */
  readonly file: Blob | null
  /** File name for display and download */
  readonly fileName?: string
  /** Whether the file is currently loading */
  readonly isLoading?: boolean
  /** Callback for download action */
  readonly onDownload?: () => void
}

export function PdfDrawer({
  isOpen,
  onClose,
  file,
  fileName: _fileName = "document.pdf",
  isLoading = false,
  onDownload,
}: PdfDrawerProps) {
  const t = useTranslations()
  const [mounted, setMounted] = React.useState(false)
  const [isVisible, setIsVisible] = React.useState(false)
  const [shouldRender, setShouldRender] = React.useState(false)

  // Handle mount
  React.useEffect(() => {
    setMounted(true)
  }, [])

  // Handle visibility animation
  React.useEffect(() => {
    if (isOpen) {
      setShouldRender(true)
      // Small delay to trigger animation
      const timer = setTimeout(() => setIsVisible(true), 10)
      return () => clearTimeout(timer)
    } else {
      setIsVisible(false)
      // Wait for animation to complete before unmounting
      const timer = setTimeout(() => setShouldRender(false), 300)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  // Handle escape key - this drawer should close first (higher priority)
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        e.stopPropagation() // Prevent applicant panel from also closing
        onClose()
      }
    }
    document.addEventListener("keydown", handleEscape, true) // Use capture phase
    return () => document.removeEventListener("keydown", handleEscape, true)
  }, [isOpen, onClose])

  // Don't render on server
  if (!mounted) return null

  // Don't render if closed and animation is complete
  if (!shouldRender) return null

  // Render PDF content based on loading/file state
  function renderPdfContent() {
    if (isLoading) {
      return (
        <div className="flex h-full items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-purple-600" />
            <span className="text-sm text-gray-500">{t("journeys.applications.loadingPdf")}</span>
          </div>
        </div>
      )
    }

    if (file) {
      return (
        <div className="flex justify-center">
          <PdfViewer file={file} width={540} className="rounded-lg shadow-sm" />
        </div>
      )
    }

    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-sm text-gray-500">{t("journeys.applications.noPdfToDisplay")}</p>
          <p className="mt-1 text-xs text-gray-400">
            {t("journeys.applications.clickPreviewToLoad")}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="pointer-events-none absolute inset-y-0 right-[550px] left-0 z-50 overflow-hidden">
      {/* Backdrop - lighter than main panel, only covers left side */}
      <div
        className={cn(
          "pointer-events-auto absolute inset-0 bg-black/5 transition-opacity duration-300",
          isVisible ? "opacity-100" : "opacity-0"
        )}
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
      />

      {/* Drawer Panel - positioned to the left of the applicant panel */}
      <div
        className={cn(
          "pointer-events-auto absolute inset-y-0 right-0 flex w-[600px] transform flex-col border-r border-l border-gray-200 bg-white shadow-xl transition-transform duration-300 ease-out",
          isVisible ? "translate-x-0" : "translate-x-full"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#8a0194]/20 bg-[#8a0194] px-6 py-4">
          <Heading level={2} size="md" className="text-white">
            {t("journeys.applications.resumePreview")}
          </Heading>
          <div className="flex items-center gap-2">
            {onDownload && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDownload}
                className="text-white/80 hover:bg-white/10 hover:text-white"
              >
                <DownloadIcon size="sm" className="mr-1.5" />
                {t("common.download")}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <CloseIcon size="sm" />
            </Button>
          </div>
        </div>

        {/* Content - PDF Viewer */}
        <div className="flex-1 overflow-y-auto bg-white p-4">{renderPdfContent()}</div>
      </div>
    </div>
  )
}
