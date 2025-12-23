"use client"

import * as React from "react"

import { formatDistanceToNow } from "date-fns"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { ExecutionStatus, JourneyStepType } from "@/types/journey"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { CloseIcon, DownloadIcon, EyeIcon, LayersIcon, MailIcon } from "../atoms/icons"
import { Image } from "../atoms/image"
import { JourneyTimeline, type TimelineStep } from "./journey-timeline"

// Applicant data
interface ApplicantInfo {
  id: string
  name: string
  email: string
  avatarUrl?: string
  appliedAt: string
}

// Current step info
interface CurrentStepInfo {
  name: string
  type: JourneyStepType
  status: ExecutionStatus
  stepNumber: number
  totalSteps: number
  score?: number
}

// CV file info
interface CVInfo {
  fileName: string
  fileSize: string
  uploadedAt: string
  downloadUrl?: string
  onDownload?: () => void
  isLoading?: boolean
  // PDF drawer preview
  onOpenPreviewDrawer?: () => void
}

export interface ApplicantDetailPanelProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly applicant: ApplicantInfo
  readonly currentStep: CurrentStepInfo
  readonly cv?: CVInfo
  readonly timeline: TimelineStep[]
  readonly onApprove?: () => void
  readonly onReject?: () => void
}

// Get initials from name
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function ApplicantDetailPanel({
  isOpen,
  onClose,
  applicant,
  currentStep,
  cv,
  timeline,
  onApprove,
  onReject,
}: ApplicantDetailPanelProps) {
  const t = useTranslations()
  const [mounted, setMounted] = React.useState(false)
  const [isVisible, setIsVisible] = React.useState(false)
  const [emailCopied, setEmailCopied] = React.useState(false)

  // Handle mount
  React.useEffect(() => {
    setMounted(true)
  }, [])

  // Handle visibility animation
  React.useEffect(() => {
    if (isOpen) {
      // Small delay to trigger animation
      const timer = setTimeout(() => setIsVisible(true), 10)
      return () => clearTimeout(timer)
    } else {
      setIsVisible(false)
    }
  }, [isOpen])

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose()
      }
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [isOpen, onClose])

  // Copy email to clipboard
  const handleCopyEmail = async () => {
    await navigator.clipboard.writeText(applicant.email)
    setEmailCopied(true)
    setTimeout(() => setEmailCopied(false), 2000)
  }

  // Don't render on server
  if (!mounted) return null

  // Don't render if closed
  if (!isOpen && !isVisible) return null

  const panelContent = (
    <div className="absolute inset-0 z-40 overflow-hidden">
      {/* Backdrop - no blur */}
      <div
        className={cn(
          "absolute inset-0 bg-black/10 transition-opacity duration-300",
          isVisible ? "opacity-100" : "opacity-0"
        )}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-[420px] transform flex-col border-l border-gray-200 bg-white shadow-xl transition-transform duration-300 ease-out",
          isVisible ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <Heading level={2} size="md">
            {t("journeys.applications.applicantDetails")}
          </Heading>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <CloseIcon size="sm" />
          </Button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {/* Applicant header */}
          <div className="border-b border-gray-100 px-6 py-5">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              {applicant.avatarUrl ? (
                <Image
                  src={applicant.avatarUrl}
                  alt={applicant.name}
                  width={64}
                  height={64}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-xl font-semibold text-white">
                  {getInitials(applicant.name)}
                </div>
              )}

              {/* Info */}
              <div className="min-w-0 flex-1">
                <Heading level={3} size="lg">
                  {applicant.name}
                </Heading>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyEmail}
                  className="mt-0.5 flex h-auto items-center gap-1 p-0 text-sm text-gray-500 transition-colors hover:bg-transparent hover:text-gray-700"
                >
                  <MailIcon size="xs" />
                  <span>{applicant.email}</span>
                  {emailCopied && (
                    <span className="ml-1 text-xs text-green-600">
                      {t("journeys.applications.copied")}
                    </span>
                  )}
                </Button>
                <p className="mt-1 text-xs text-gray-400">
                  Applied {formatDistanceToNow(new Date(applicant.appliedAt), { addSuffix: true })}
                </p>
              </div>
            </div>
          </div>

          {/* CV Section */}
          {cv && (
            <div className="border-b border-gray-100 px-6 py-4">
              <Heading level={4} size="sm" className="mb-3 text-gray-700">
                {t("journeys.applications.resume")}
              </Heading>
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-red-50 p-2">
                    <LayersIcon size="sm" className="text-red-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-gray-900">{cv.fileName}</p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {cv.fileSize} · {t("journeys.applications.uploaded")}{" "}
                      {formatDistanceToNow(new Date(cv.uploadedAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-purple-600 hover:text-purple-700"
                    onClick={cv.onOpenPreviewDrawer}
                    disabled={cv.isLoading || !cv.onOpenPreviewDrawer}
                  >
                    <EyeIcon size="xs" className="mr-1.5" />
                    {cv.isLoading ? t("common.loading") : t("common.preview")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-purple-600 hover:text-purple-700"
                    onClick={cv.onDownload}
                    disabled={cv.isLoading || !cv.onDownload}
                  >
                    <DownloadIcon size="xs" className="mr-1.5" />
                    {cv.isLoading ? t("common.loading") : t("common.download")}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Journey Timeline */}
          <div className="px-6 py-4">
            <JourneyTimeline steps={timeline} />
          </div>
        </div>

        {/* Footer actions */}
        {(onApprove || onReject) && currentStep.status === "WAITING" && (
          <div className="border-t border-gray-200 px-6 py-4">
            <div className="flex gap-3">
              {onReject && (
                <Button
                  variant="outline"
                  className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                  onClick={onReject}
                >
                  {t("common.reject")}
                </Button>
              )}
              {onApprove && (
                <Button variant="default" className="flex-1" onClick={onApprove}>
                  {t("common.approve")}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )

  return panelContent
}
