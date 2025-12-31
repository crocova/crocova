"use client"

import { useTranslations } from "@/lib/i18n"
import type {
  JourneyNotificationFormState,
  JourneyStepFormState,
  JourneyTriggerType,
} from "@/types/journey"

import {
  ApplicantDetailPanel,
  type ApplicantDetailPanelProps,
} from "../molecules/applicant-detail-panel"
import { ApplicationCardData, StepType } from "../molecules/application-card"
import { ApprovalAction, ApprovalDialog } from "../molecules/approval-dialog"
import { JourneyMetricsBar } from "../molecules/journey-metrics-bar"
import { type StepNotification, type TimelineStep } from "../molecules/journey-timeline"
import { KanbanColumnData } from "../molecules/kanban-column"
import { PdfDrawer, type PdfDrawerProps } from "../molecules/pdf-drawer"
import { EditorHeader } from "../organisms/editor-header"
import { KanbanBoard } from "../organisms/kanban-board"

// Re-export types and components for pages to use
export type {
  KanbanColumnData,
  ApplicationCardData,
  StepType,
  ApprovalAction,
  ApplicantDetailPanelProps,
  PdfDrawerProps,
  TimelineStep,
  StepNotification,
}
export { ApplicantDetailPanel, PdfDrawer }

interface ApprovalDialogState {
  isOpen: boolean
  applicantName: string
  action: ApprovalAction
  isLoading: boolean
  /** True for pre-execution approval (execute step), false for human review (approve application) */
  isExecuteMode?: boolean
}

interface JourneyApplicationsTemplateProps {
  // Journey info
  readonly journeyName: string

  // Pipeline data
  readonly pipelineSteps: JourneyStepFormState[]
  readonly triggerType: JourneyTriggerType
  readonly jobPostingsCount?: number
  readonly triggerNotifications?: JourneyNotificationFormState[]

  // Kanban data
  readonly columns: KanbanColumnData[]
  readonly isLoading?: boolean

  // Navigation actions
  readonly onClose: () => void
  readonly onEditJourney: () => void

  // Kanban actions
  readonly onApprove?: (applicationId: string) => void
  readonly onReject?: (applicationId: string) => void
  readonly onCardClick?: (applicationId: string) => void

  // Approval dialog state and handlers
  readonly approvalDialog?: ApprovalDialogState
  readonly onApprovalDialogClose?: () => void
  readonly onApprovalDialogConfirm?: (notes: string) => void

  // Children (for rendering panels inside the card area)
  readonly children?: React.ReactNode
}

export function JourneyApplicationsTemplate({
  journeyName,
  pipelineSteps,
  triggerType,
  jobPostingsCount = 0,
  triggerNotifications = [],
  columns,
  isLoading = false,
  onClose,
  onEditJourney,
  onApprove,
  onReject,
  onCardClick,
  approvalDialog,
  onApprovalDialogClose,
  onApprovalDialogConfirm,
  children,
}: JourneyApplicationsTemplateProps) {
  const t = useTranslations()

  // Calculate metrics for the dashboard bar
  const totalApplications = columns.reduce((sum, col) => sum + col.applications.length, 0)
  const completedApplications =
    columns.find((col) => col.type === "completed")?.applications.length ?? 0
  const uncompletedApplications =
    columns.find((col) => col.type === "uncompleted")?.applications.length ?? 0
  const waitingApplications = columns.reduce(
    (sum, col) => sum + col.applications.filter((app) => app.status === "WAITING").length,
    0
  )
  const inProgressApplications =
    totalApplications - completedApplications - uncompletedApplications - waitingApplications

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {/* Header - Sticky, compact, white background (same as job-posting edit) */}
        <EditorHeader
          title={journeyName}
          subtitle={`${totalApplications} ${t("journeys.applications.title").toLowerCase()}`}
          cancelAction={{
            label: t("journeys.applications.editJourney"),
            onClick: onEditJourney,
            variant: "outline",
          }}
          primaryAction={{
            label: t("common.close"),
            onClick: onClose,
          }}
        />

        {/* Content */}
        <div className="p-6">
          {/* Unified Card - Pipeline stages above Kanban columns */}
          <div className="relative overflow-hidden border border-gray-200 bg-white shadow-sm">
            {/* Decorative top accent bar */}
            <div className="h-1 w-full bg-[#8a0194]" />

            {/* Metrics Dashboard Bar */}
            <JourneyMetricsBar
              totalApplications={totalApplications}
              inProgress={inProgressApplications}
              waiting={waitingApplications}
              completed={completedApplications}
              uncompleted={uncompletedApplications}
            />

            {/* Kanban Board */}
            <div className="p-4">
              <KanbanBoard
                columns={columns}
                isLoading={isLoading}
                onApprove={onApprove}
                onReject={onReject}
                onCardClick={onCardClick}
                pipelineSteps={pipelineSteps}
                triggerType={triggerType}
                jobPostingsCount={jobPostingsCount}
                triggerNotifications={triggerNotifications}
                className="h-[calc(100vh-220px)]"
              />
            </div>

            {/* Side panels render here, inside the card */}
            {children}
          </div>
        </div>
      </div>

      {/* Approval Dialog */}
      {approvalDialog && onApprovalDialogClose && onApprovalDialogConfirm && (
        <ApprovalDialog
          isOpen={approvalDialog.isOpen}
          onClose={onApprovalDialogClose}
          onConfirm={onApprovalDialogConfirm}
          action={approvalDialog.action}
          applicantName={approvalDialog.applicantName}
          isLoading={approvalDialog.isLoading}
          isExecuteMode={approvalDialog.isExecuteMode}
        />
      )}
    </>
  )
}
