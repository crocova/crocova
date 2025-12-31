"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import {
  ApplicantDetailPanel,
  ApprovalAction,
  JourneyApplicationsTemplate,
  PdfDrawer,
  type ApplicationCardData,
  type StepNotification,
  type TimelineStep,
} from "@/components/ui-v3/templates/journey-applications-template"
import { useOrganization } from "@/contexts/organization"
import { useJourneyExecutions } from "@/hooks/use-journey-executions"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

interface ApprovalDialogState {
  isOpen: boolean
  executionId: string
  applicantName: string
  action: ApprovalAction
}

export function JourneyApplicationsClient() {
  const t = useTranslations()
  const notify = useNotification()
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const journeyId = params.journeyId as string
  const { currentOrganization } = useOrganization()

  // Use the journey executions hook
  const {
    columns,
    pipelineSteps,
    journeyName,
    triggerType,
    jobPostingsCount,
    triggerNotifications,
    isLoading,
    error,
    approve,
    reject,
  } = useJourneyExecutions(currentOrganization?.id, journeyId)

  // State
  const [isVisible, setIsVisible] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [approvalDialog, setApprovalDialog] = useState<ApprovalDialogState>({
    isOpen: false,
    executionId: "",
    applicantName: "",
    action: "approve",
  })
  const [selectedApplicant, setSelectedApplicant] = useState<ApplicationCardData | null>(null)
  const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false)
  const [isCvLoading, setIsCvLoading] = useState(false)
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null)
  const [isPdfDrawerOpen, setIsPdfDrawerOpen] = useState(false)

  // Trigger entry animation
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
    })
  }, [])

  // Handle close - navigate back to journeys list
  const handleClose = useCallback(() => {
    router.push(`/${locale}/dashboard/journeys`)
  }, [router, locale])

  // Handle edit journey - navigate to edit page
  const handleEditJourney = useCallback(() => {
    router.push(`/${locale}/dashboard/journeys/${journeyId}/edit`)
  }, [router, locale, journeyId])

  // Open approval dialog for approve action
  const handleApprove = useCallback(
    (executionId: string) => {
      // Find the applicant name from columns
      let applicantName = ""
      for (const col of columns) {
        const app = col.applications.find((a) => a.id === executionId)
        if (app) {
          applicantName = app.applicantName
          break
        }
      }

      setApprovalDialog({
        isOpen: true,
        executionId,
        applicantName,
        action: "approve",
      })
    },
    [columns]
  )

  // Open approval dialog for reject action
  const handleReject = useCallback(
    (executionId: string) => {
      // Find the applicant name from columns
      let applicantName = ""
      for (const col of columns) {
        const app = col.applications.find((a) => a.id === executionId)
        if (app) {
          applicantName = app.applicantName
          break
        }
      }

      setApprovalDialog({
        isOpen: true,
        executionId,
        applicantName,
        action: "reject",
      })
    },
    [columns]
  )

  // Close approval dialog
  const handleCloseDialog = useCallback(() => {
    if (!isProcessing) {
      setApprovalDialog((prev) => ({ ...prev, isOpen: false }))
    }
  }, [isProcessing])

  // Confirm approval/rejection
  const handleConfirmApproval = useCallback(
    async (notes: string) => {
      setIsProcessing(true)
      try {
        if (approvalDialog.action === "approve") {
          await approve(approvalDialog.executionId, notes)
        } else {
          await reject(approvalDialog.executionId, notes)
        }
        setApprovalDialog((prev) => ({ ...prev, isOpen: false }))
      } catch (err) {
        console.error("Failed to process approval:", err)
        // TODO: Show toast notification
      } finally {
        setIsProcessing(false)
      }
    },
    [approvalDialog.action, approvalDialog.executionId, approve, reject]
  )

  // Handle card click - open detail panel
  const handleCardClick = useCallback(
    (executionId: string) => {
      // Find the applicant from columns
      for (const col of columns) {
        const app = col.applications.find((a) => a.id === executionId)
        if (app) {
          setSelectedApplicant(app)
          setIsDetailPanelOpen(true)
          break
        }
      }
    },
    [columns]
  )

  // Close detail panel
  const handleCloseDetailPanel = useCallback(() => {
    setIsDetailPanelOpen(false)
    setPreviewBlob(null)
    setIsPdfDrawerOpen(false)
  }, [])

  // Close PDF drawer
  const handleClosePdfDrawer = useCallback(() => {
    setIsPdfDrawerOpen(false)
  }, [])

  // Download CV handler
  const handleDownloadResume = useCallback(async () => {
    if (!selectedApplicant || !currentOrganization || !selectedApplicant.resumeUrl) return

    setIsCvLoading(true)
    try {
      const blob = await apiClient.downloadExecutionResume(
        currentOrganization.id,
        journeyId,
        selectedApplicant.id
      )
      // Trigger download
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = selectedApplicant.resumeFileName || "resume.pdf"
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error("Failed to download resume:", err)
      notify.error(t("journeys.applications.downloadFailed"))
    } finally {
      setIsCvLoading(false)
    }
  }, [selectedApplicant, currentOrganization, journeyId, notify, t])

  // Open PDF preview drawer
  const handleOpenPdfDrawer = useCallback(async () => {
    if (!selectedApplicant || !currentOrganization || !selectedApplicant.resumeUrl) return

    // If we don't have the blob yet, download it first
    if (!previewBlob) {
      setIsCvLoading(true)
      try {
        const blob = await apiClient.downloadExecutionResume(
          currentOrganization.id,
          journeyId,
          selectedApplicant.id
        )
        setPreviewBlob(blob)
        setIsPdfDrawerOpen(true)
      } catch (err) {
        console.error("Failed to load preview:", err)
        notify.error(t("journeys.applications.previewFailed"))
      } finally {
        setIsCvLoading(false)
      }
    } else {
      // We already have the blob, just open the drawer
      setIsPdfDrawerOpen(true)
    }
  }, [selectedApplicant, currentOrganization, journeyId, previewBlob, notify, t])

  // Build timeline from pipeline steps using real execution data
  // Helper function to map notification form state to timeline notification format
  const mapNotificationToTimeline = useCallback(
    (n: (typeof triggerNotifications)[number]): StepNotification => ({
      channel: n.channel,
      triggerOn: n.triggerOn,
      recipient: n.emailConfig?.recipient,
      templateName: n.emailConfig?.templateName,
      channelName: n.slackConfig?.channelName,
      teamName: n.linearConfig?.teamName,
      isEnabled: n.isEnabled,
    }),
    []
  )

  const buildTimeline = useMemo((): TimelineStep[] => {
    if (!selectedApplicant) return []

    // Map trigger notifications for the APPLICATION_RECEIVED step
    const triggerStepNotifications: StepNotification[] = triggerNotifications
      .filter((n) => n.isEnabled)
      .map(mapNotificationToTimeline)

    // Create APPLICATION_RECEIVED step first (always completed since we're viewing the applicant)
    const applicationReceivedStep: TimelineStep = {
      id: "app-received-" + selectedApplicant.id,
      stepName: t("journeys.applications.applicationReceived"),
      stepType: "APPLICATION_RECEIVED",
      status: "completed",
      startedAt: selectedApplicant.startedAt || new Date().toISOString(),
      completedAt: selectedApplicant.startedAt || new Date().toISOString(),
      notifications: triggerStepNotifications,
    }

    // Find which step the applicant is on (default to 0 if not found)
    const foundStepIndex = pipelineSteps.findIndex(
      (step) => step.type === selectedApplicant.stepType
    )
    const currentStepIndex = foundStepIndex >= 0 ? foundStepIndex : 0

    const pipelineTimelineSteps = pipelineSteps.map((step, index) => {
      let status: TimelineStep["status"] = "pending"

      // Check execution status FIRST to determine step statuses
      if (selectedApplicant.status === "COMPLETED") {
        // Execution completed successfully - all steps are completed
        status = "completed"
      } else if (selectedApplicant.status === "FAILED") {
        // Execution failed - mark steps up to current as completed, current as failed
        if (index < currentStepIndex) {
          status = "completed"
        } else if (index === currentStepIndex) {
          status = "failed"
        }
      } else {
        // In progress (PENDING, RUNNING, WAITING)
        if (index < currentStepIndex) {
          status = "completed"
        } else if (index === currentStepIndex) {
          status = "current"
        }
      }

      // Map step notifications to timeline format
      const stepNotifications: StepNotification[] = (step.notifications || [])
        .filter((n) => n.isEnabled)
        .map(mapNotificationToTimeline)

      // Use real execution startedAt for active steps (no per-step timestamps available from API)
      return {
        id: step.id,
        stepName: step.name,
        stepType: step.type,
        status,
        startedAt: status !== "pending" ? selectedApplicant.startedAt : undefined,
        completedAt: status === "completed" ? selectedApplicant.startedAt : undefined,
        score:
          status === "completed" &&
          step.type === "ANALYZE_CV" &&
          selectedApplicant.stepOutput?.criteriaScores?.length
            ? Math.round(
                selectedApplicant.stepOutput.criteriaScores.reduce((sum, c) => sum + c.score, 0) /
                  selectedApplicant.stepOutput.criteriaScores.length
              )
            : undefined,
        details:
          status === "current" && selectedApplicant.status === "WAITING"
            ? t("journeys.applications.manualApprovalRequired")
            : undefined,
        notifications: stepNotifications,
      }
    })

    // Prepend Application Received to the timeline
    return [applicationReceivedStep, ...pipelineTimelineSteps]
  }, [selectedApplicant, pipelineSteps, triggerNotifications, t, mapNotificationToTimeline])

  // Build panel data from selected applicant
  const panelData = useMemo(() => {
    if (!selectedApplicant) return null

    const currentStepIndex = pipelineSteps.findIndex(
      (step) => step.type === selectedApplicant.stepType
    )
    const currentStep = pipelineSteps[currentStepIndex]

    return {
      applicant: {
        id: selectedApplicant.id,
        name: selectedApplicant.applicantName,
        email: selectedApplicant.applicantEmail,
        appliedAt: selectedApplicant.startedAt || new Date().toISOString(),
      },
      currentStep: {
        name: currentStep?.name || "Unknown",
        type: selectedApplicant.stepType || "ANALYZE_CV",
        status: selectedApplicant.status,
        stepNumber: currentStepIndex + 1,
        totalSteps: pipelineSteps.length,
        score: selectedApplicant.stepOutput?.criteriaScores?.length
          ? Math.round(
              selectedApplicant.stepOutput.criteriaScores.reduce((sum, c) => sum + c.score, 0) /
                selectedApplicant.stepOutput.criteriaScores.length
            )
          : undefined,
      },
      cv: selectedApplicant.resumeUrl
        ? {
            fileName:
              selectedApplicant.resumeFileName ||
              `${selectedApplicant.applicantName.replace(/\s+/g, "_").toLowerCase()}_resume.pdf`,
            fileSize: "PDF",
            uploadedAt: selectedApplicant.startedAt || new Date().toISOString(),
            onOpenPreviewDrawer: handleOpenPdfDrawer,
            onDownload: handleDownloadResume,
            isLoading: isCvLoading,
          }
        : undefined,
      timeline: buildTimeline,
    }
  }, [
    selectedApplicant,
    pipelineSteps,
    buildTimeline,
    handleOpenPdfDrawer,
    handleDownloadResume,
    isCvLoading,
  ])

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            {t("journeys.noOrgSelected")}
          </h2>
          <p className="text-gray-600">{t("journeys.selectOrCreateOrg")}</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-red-600">{t("common.error")}</h2>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "relative transition-all duration-300 ease-out",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      )}
    >
      <JourneyApplicationsTemplate
        journeyName={journeyName || t("journeys.applications.title")}
        pipelineSteps={pipelineSteps}
        triggerType={triggerType}
        jobPostingsCount={jobPostingsCount}
        triggerNotifications={triggerNotifications}
        columns={columns}
        isLoading={isLoading}
        onClose={handleClose}
        onEditJourney={handleEditJourney}
        onApprove={handleApprove}
        onReject={handleReject}
        onCardClick={handleCardClick}
        approvalDialog={{
          isOpen: approvalDialog.isOpen,
          applicantName: approvalDialog.applicantName,
          action: approvalDialog.action,
          isLoading: isProcessing,
        }}
        onApprovalDialogClose={handleCloseDialog}
        onApprovalDialogConfirm={handleConfirmApproval}
      >
        {/* PDF Preview Drawer - positioned to the left of applicant panel */}
        <PdfDrawer
          isOpen={isPdfDrawerOpen}
          onClose={handleClosePdfDrawer}
          file={previewBlob}
          fileName={selectedApplicant?.resumeFileName || "resume.pdf"}
          isLoading={isCvLoading}
          onDownload={handleDownloadResume}
        />

        {/* Applicant Detail Panel - rendered inside card area */}
        {panelData && (
          <ApplicantDetailPanel
            isOpen={isDetailPanelOpen}
            onClose={handleCloseDetailPanel}
            applicant={panelData.applicant}
            currentStep={panelData.currentStep}
            cv={panelData.cv}
            timeline={panelData.timeline}
            cvAnalysisResult={
              selectedApplicant?.stepOutput?.criteriaScores?.length
                ? (() => {
                    const avgScore = Math.round(
                      selectedApplicant.stepOutput!.criteriaScores!.reduce(
                        (sum, c) => sum + c.score,
                        0
                      ) / selectedApplicant.stepOutput!.criteriaScores!.length
                    )
                    return {
                      score: avgScore,
                      passed: avgScore >= 70,
                      threshold: 70,
                      scoringMode: "weighted" as const,
                      criteriaScores: selectedApplicant.stepOutput!.criteriaScores!,
                      summary: selectedApplicant.stepOutput!.summary ?? "",
                      strengths: selectedApplicant.stepOutput!.strengths ?? [],
                      concerns: selectedApplicant.stepOutput!.concerns ?? [],
                      promptUsed: selectedApplicant.stepOutput!.promptUsed,
                      modelUsed: selectedApplicant.stepOutput!.modelUsed ?? "unknown",
                      analyzedAt:
                        selectedApplicant.stepOutput!.analyzedAt ?? new Date().toISOString(),
                      durationMs: selectedApplicant.stepOutput!.durationMs,
                    }
                  })()
                : undefined
            }
            onApprove={
              selectedApplicant?.requiresApproval
                ? () => handleApprove(selectedApplicant.id)
                : undefined
            }
            onReject={
              selectedApplicant?.requiresApproval
                ? () => handleReject(selectedApplicant.id)
                : undefined
            }
          />
        )}
      </JourneyApplicationsTemplate>
    </div>
  )
}
