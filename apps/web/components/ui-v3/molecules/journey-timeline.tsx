"use client"

import * as React from "react"

import { formatDistanceToNow } from "date-fns"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { AnalyzeCVOutput, JourneyStepType } from "@/types/journey"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import {
  BrainIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ClockIcon,
  CloseIcon,
  LightningIcon,
  LinearIcon,
  MailIcon,
  PhoneIcon,
  SlackIcon,
  UsersIcon,
  VideoIcon,
} from "../atoms/icons"
import { List, ListItem } from "../atoms/list"
import { CriteriaBreakdownChart } from "./criteria-breakdown-chart"

// Timeline step status
export type TimelineStepStatus = "completed" | "current" | "pending" | "failed"

// Notification channel type
export type NotificationChannel = "EMAIL" | "SLACK" | "LINEAR"

// Notification trigger condition
export type NotificationTriggerCondition = "success" | "failure" | "both"

// Step notification data
export interface StepNotification {
  channel: NotificationChannel
  triggerOn: NotificationTriggerCondition
  recipient?: string // "APPLICANT", "HIRING_MANAGER", "TEAM_MEMBERS", "CUSTOM_EMAIL"
  templateName?: string // For EMAIL
  senderName?: string // Sender account name for EMAIL
  channelName?: string // For SLACK
  teamName?: string // For LINEAR
  isEnabled: boolean
  sentAt?: string // Timestamp when notification was sent
}

// Approval decision data for timeline display
export interface TimelineApprovalDecision {
  decision: "APPROVED" | "REJECTED"
  approvalType: "MANUAL_EXECUTION" | "HUMAN_REVIEW"
  approvedBy: string
  approvedAt: string
  notes?: string
}

// Timeline step data
export interface TimelineStep {
  id: string
  stepName: string
  stepType: JourneyStepType | "APPLICATION_RECEIVED"
  status: TimelineStepStatus
  startedAt?: string
  completedAt?: string
  details?: string
  /** Enhanced CV analysis output (for ANALYZE_CV steps) */
  cvAnalysisOutput?: AnalyzeCVOutput
  /** Notifications configured for this step */
  notifications?: StepNotification[]
  /** Approval decision data (for steps with manual approval or human review) */
  approvalDecision?: TimelineApprovalDecision
}

interface JourneyTimelineProps {
  readonly steps: TimelineStep[]
  readonly className?: string
}

// Get icon for step type
function getStepIcon(stepType: JourneyStepType | "APPLICATION_RECEIVED") {
  switch (stepType) {
    case "APPLICATION_RECEIVED":
      return LightningIcon
    case "ANALYZE_CV":
      return BrainIcon
    case "AI_SCREEN_CALL":
      return PhoneIcon
    case "AI_SCREEN_VIDEO":
      return VideoIcon
    case "HIRING_MANAGER_SCREEN":
      return UsersIcon
    case "END":
      return CheckCircleIcon
    default:
      return ClockIcon
  }
}

// Format date for display
function formatStepDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

// Channel configuration for notification display
const CHANNEL_CONFIG = {
  EMAIL: {
    icon: MailIcon,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  SLACK: {
    icon: SlackIcon,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  LINEAR: {
    icon: LinearIcon,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
  },
}

// Notification styles by channel and state
const NOTIFICATION_STYLES = {
  SLACK: {
    sent: {
      container: "border-purple-100 bg-purple-50/50",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      badge: "bg-purple-100 text-purple-700",
    },
    pending: {
      container: "border-gray-100 bg-gray-50/50",
      iconBg: "bg-gray-100",
      iconColor: "text-gray-400",
      badge: "bg-gray-100 text-gray-500",
    },
    sentLabel: "journeys.timeline.sent",
    pendingLabel: "journeys.timeline.pending",
  },
  LINEAR: {
    sent: {
      container: "border-indigo-100 bg-indigo-50/50",
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      badge: "bg-indigo-100 text-indigo-700",
    },
    pending: {
      container: "border-gray-100 bg-gray-50/50",
      iconBg: "bg-gray-100",
      iconColor: "text-gray-400",
      badge: "bg-gray-100 text-gray-500",
    },
    sentLabel: "journeys.timeline.created",
    pendingLabel: "journeys.timeline.pending",
  },
  EMAIL: {
    sent: {
      container: "border-blue-100 bg-blue-50/30",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      badge: "bg-green-100 text-green-700",
    },
    pending: {
      container: "border-gray-100 bg-gray-50/50",
      iconBg: "bg-gray-100",
      iconColor: "text-gray-400",
      badge: "bg-gray-100 text-gray-500",
    },
    sentLabel: "journeys.timeline.sent",
    pendingLabel: "journeys.timeline.pending",
  },
}

function getNotificationStyles(channel: NotificationChannel, wasSent: boolean) {
  const config = NOTIFICATION_STYLES[channel]
  return wasSent ? config.sent : config.pending
}

function getNotificationLabel(channel: NotificationChannel, wasSent: boolean): string {
  const config = NOTIFICATION_STYLES[channel]
  return wasSent ? config.sentLabel : config.pendingLabel
}

// Timeline step status colors
const STEP_STATUS_COLORS = {
  completed: "bg-green-400",
  current: "bg-purple-300",
  pending: "bg-gray-200",
  failed: "bg-red-500",
}

function getStepLineColor(status: TimelineStepStatus): string {
  return STEP_STATUS_COLORS[status] || STEP_STATUS_COLORS.pending
}

// Concern severity colors
const SEVERITY_COLORS = {
  high: "bg-red-400",
  medium: "bg-amber-400",
  low: "bg-gray-400",
}

function getConcernSeverityColor(severity: string): string {
  return SEVERITY_COLORS[severity as keyof typeof SEVERITY_COLORS] || SEVERITY_COLORS.low
}

// Approval decision message helper
function getApprovalMessage(
  decision: TimelineApprovalDecision,
  t: ReturnType<typeof useTranslations>
): string {
  if (decision.approvalType === "MANUAL_EXECUTION") {
    return t("journeys.timeline.executedBy", { name: decision.approvedBy })
  }
  const key =
    decision.decision === "APPROVED"
      ? "journeys.timeline.approvedBy"
      : "journeys.timeline.rejectedBy"
  return t(key, { name: decision.approvedBy })
}

// Get human-readable recipient name
function getRecipientLabel(recipient: string, t: ReturnType<typeof useTranslations>): string {
  switch (recipient) {
    case "APPLICANT":
      return t("journeys.timeline.recipients.applicant")
    case "HIRING_MANAGER":
      return t("journeys.timeline.recipients.hiringManager")
    case "TEAM_MEMBERS":
      return t("journeys.timeline.recipients.teamMembers")
    case "CUSTOM_EMAIL":
      return t("journeys.timeline.recipients.customEmail")
    default:
      return recipient
  }
}

// Determine if notification was triggered based on step status and trigger condition
function wasNotificationTriggered(
  notification: StepNotification,
  stepStatus: TimelineStepStatus
): boolean {
  if (!notification.isEnabled) return false
  if (stepStatus === "completed") {
    return notification.triggerOn === "success" || notification.triggerOn === "both"
  }
  if (stepStatus === "failed") {
    return notification.triggerOn === "failure" || notification.triggerOn === "both"
  }
  return false
}

// Format notification date for compact display
function formatNotificationDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  // Within last 24 hours - show time
  if (diffDays === 0) {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    })
  }
  // Within this year - show month and day
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  }
  // Different year - show full date
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

// Arrow icon for sender → recipient flow
function ArrowRightIcon({ className }: { readonly className?: string }) {
  return (
    <svg className={className} width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path
        d="M2.5 6H9.5M9.5 6L6.5 3M9.5 6L6.5 9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// Notification card component - elegant email card design
function NotificationCard({
  notification,
  stepStatus,
  stepCompletedAt,
  t,
}: {
  readonly notification: StepNotification
  readonly stepStatus: TimelineStepStatus
  readonly stepCompletedAt?: string
  readonly t: ReturnType<typeof useTranslations>
}) {
  const config = CHANNEL_CONFIG[notification.channel]
  const Icon = config.icon
  const wasSent = wasNotificationTriggered(notification, stepStatus)
  const isPending = stepStatus === "pending" || stepStatus === "current"

  // Don't show disabled notifications
  if (!notification.isEnabled) return null

  // For completed/failed steps, only show if triggered
  // For pending/current steps, show what will be sent
  if (!wasSent && !isPending) return null

  // Get display values
  const senderName = notification.senderName || t("journeys.timeline.system")
  const recipientName = notification.recipient
    ? getRecipientLabel(notification.recipient, t)
    : t("journeys.timeline.recipients.applicant")
  const templateName = notification.templateName || t("journeys.timeline.defaultTemplate")
  const sentTime = notification.sentAt || stepCompletedAt

  // Get styles based on channel and state
  const styles = getNotificationStyles(notification.channel, wasSent)
  const statusLabel = t(getNotificationLabel(notification.channel, wasSent))

  // Slack and Linear use inline layout
  if (notification.channel === "SLACK" || notification.channel === "LINEAR") {
    const displayName =
      notification.channel === "SLACK"
        ? `#${notification.channelName || "general"}`
        : notification.teamName || "Team"

    return (
      <div className={cn("flex items-center gap-3 rounded-sm border px-3 py-2", styles.container)}>
        <div className={cn("flex h-7 w-7 items-center justify-center rounded-sm", styles.iconBg)}>
          <Icon size="sm" className={styles.iconColor} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={cn("text-sm font-medium", wasSent ? "text-gray-900" : "text-gray-500")}
            >
              {displayName}
            </span>
            <span className={cn("rounded-sm px-1.5 py-0.5 text-[10px] font-medium", styles.badge)}>
              {statusLabel}
            </span>
          </div>
        </div>
        {wasSent && sentTime && (
          <span className="text-xs text-gray-400">{formatNotificationDate(sentTime)}</span>
        )}
      </div>
    )
  }

  // Email notification card (default)
  return (
    <div className={cn("rounded-sm border px-3 py-2.5", styles.container)}>
      {/* Header: Template name and status */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-sm",
              styles.iconBg
            )}
          >
            <Icon size="xs" className={styles.iconColor} />
          </div>
          <span
            className={cn(
              "truncate text-sm font-medium",
              wasSent ? "text-gray-900" : "text-gray-500"
            )}
          >
            {templateName}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className={cn("rounded-sm px-1.5 py-0.5 text-[10px] font-medium", styles.badge)}>
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Footer: Sender → Recipient and date */}
      <div className="mt-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <span className="font-medium text-gray-600">{senderName}</span>
          <ArrowRightIcon className="text-gray-300" />
          <span className="text-gray-500">{recipientName}</span>
        </div>
        {wasSent && sentTime && (
          <span className="text-xs text-gray-400">{formatNotificationDate(sentTime)}</span>
        )}
      </div>
    </div>
  )
}

// Notifications section for a step
function StepNotifications({
  notifications,
  stepStatus,
  stepCompletedAt,
  t,
}: {
  readonly notifications?: StepNotification[]
  readonly stepStatus: TimelineStepStatus
  readonly stepCompletedAt?: string
  readonly t: ReturnType<typeof useTranslations>
}) {
  if (!notifications?.length) return null

  // Filter to only enabled notifications
  const enabledNotifications = notifications.filter((n) => n.isEnabled)
  if (!enabledNotifications.length) return null

  return (
    <div className="mt-3 space-y-2">
      {enabledNotifications.map((notification) => (
        <NotificationCard
          key={`notification-${notification.channel}-${notification.triggerOn}`}
          notification={notification}
          stepStatus={stepStatus}
          stepCompletedAt={stepCompletedAt}
          t={t}
        />
      ))}
    </div>
  )
}

// Render step icon based on status
function renderStepIcon(
  status: TimelineStepStatus,
  StepIcon: React.ComponentType<{ size?: "xs" | "sm" | "md" | "lg" }>
) {
  if (status === "completed") {
    return <CheckCircleIcon size="xs" />
  }
  if (status === "failed") {
    return <CloseIcon size="xs" />
  }
  return <StepIcon size="xs" />
}

export function JourneyTimeline({ steps, className }: JourneyTimelineProps) {
  const t = useTranslations()
  const [expandedStepId, setExpandedStepId] = React.useState<string | null>(null)

  // Calculate progress
  const completedSteps = steps.filter((s) => s.status === "completed").length
  const totalSteps = steps.length

  return (
    <div className={cn("flex flex-col", className)}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <Heading level={3} size="sm" className="text-gray-700">
          {t("journeys.applications.journeyProgress")}
        </Heading>
        <span className="text-xs text-gray-500">
          {completedSteps} of {totalSteps}
        </span>
      </div>

      {/* Timeline */}
      <div className="relative">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1
          const StepIcon = getStepIcon(step.stepType)
          const isExpanded = expandedStepId === step.id
          const hasCVAnalysis = step.stepType === "ANALYZE_CV" && step.cvAnalysisOutput

          return (
            <div key={step.id} className="relative pb-6 last:pb-0">
              {/* Vertical line connecting steps */}
              {!isLast && (
                <div
                  className={cn(
                    "absolute top-6 left-3 h-full w-0.5 -translate-x-1/2",
                    getStepLineColor(step.status)
                  )}
                />
              )}

              <div className="flex gap-4">
                {/* Node */}
                <div className="relative z-10 flex-shrink-0">
                  <div
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all",
                      step.status === "completed" && "border-green-500 bg-green-500 text-white",
                      step.status === "current" &&
                        "animate-pulse border-purple-500 bg-purple-500 text-white",
                      step.status === "pending" && "border-gray-300 bg-white text-gray-400",
                      step.status === "failed" && "border-red-500 bg-red-500 text-white"
                    )}
                  >
                    {renderStepIcon(step.status, StepIcon)}
                  </div>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 pt-0.5">
                  {/* Step header */}
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "font-medium",
                        step.status === "pending" ? "text-gray-500" : "text-gray-900"
                      )}
                    >
                      {step.stepName}
                    </span>
                    {step.status === "current" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-purple-500" />
                        Current
                      </span>
                    )}
                  </div>

                  {/* Timestamp */}
                  {step.startedAt && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      {formatStepDate(step.startedAt)}
                      {step.completedAt && (
                        <span className="text-gray-400">
                          {" "}
                          · {formatDistanceToNow(new Date(step.completedAt), { addSuffix: false })}
                        </span>
                      )}
                    </p>
                  )}

                  {/* Enhanced CV Analysis Results */}
                  {hasCVAnalysis && step.cvAnalysisOutput && (
                    <div className="mt-2">
                      {/* Expand Button */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedStepId(isExpanded ? null : step.id)}
                          className="h-7 px-2 text-xs text-gray-500 hover:text-gray-700"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUpIcon size="xs" className="mr-1" />
                              {t("journeys.applications.hideDetails")}
                            </>
                          ) : (
                            <>
                              <ChevronDownIcon size="xs" className="mr-1" />
                              {t("journeys.applications.viewDetails")}
                            </>
                          )}
                        </Button>
                      </div>

                      {/* Expanded Details */}
                      {isExpanded && (
                        <div className="mt-3 space-y-3 rounded-lg border border-gray-100 bg-gray-50 p-3">
                          {/* Summary */}
                          <div>
                            <p className="text-sm text-gray-700">{step.cvAnalysisOutput.summary}</p>
                          </div>

                          {/* Criteria Breakdown */}
                          {step.cvAnalysisOutput.criteriaScores.length > 0 && (
                            <div>
                              <Heading
                                level={5}
                                size="xs"
                                className="mb-2 font-medium text-gray-500 uppercase"
                              >
                                {t("journeys.cvAnalysis.criterionBreakdown")}
                              </Heading>
                              <CriteriaBreakdownChart
                                criteriaScores={step.cvAnalysisOutput.criteriaScores}
                                defaultView="table"
                                showViewToggle={false}
                              />
                            </div>
                          )}

                          {/* Strengths */}
                          {step.cvAnalysisOutput.strengths.length > 0 && (
                            <div>
                              <Heading
                                level={5}
                                size="xs"
                                className="mb-1.5 font-medium text-gray-500 uppercase"
                              >
                                {t("journeys.cvAnalysis.strengths")}
                              </Heading>
                              <List spacing="sm">
                                {step.cvAnalysisOutput.strengths.slice(0, 3).map((s, i) => (
                                  <ListItem
                                    key={`strength-${s.category}-${i}`}
                                    className="flex items-start gap-2 text-sm text-gray-600"
                                  >
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
                                    <span>
                                      <strong className="text-gray-700">{s.category}:</strong>{" "}
                                      {s.description}
                                    </span>
                                  </ListItem>
                                ))}
                              </List>
                            </div>
                          )}

                          {/* Concerns */}
                          {step.cvAnalysisOutput.concerns.length > 0 && (
                            <div>
                              <Heading
                                level={5}
                                size="xs"
                                className="mb-1.5 font-medium text-gray-500 uppercase"
                              >
                                {t("journeys.cvAnalysis.concerns")}
                              </Heading>
                              <List spacing="sm">
                                {step.cvAnalysisOutput.concerns.slice(0, 3).map((c, i) => (
                                  <ListItem
                                    key={`concern-${c.category}-${i}`}
                                    className="flex items-start gap-2 text-sm text-gray-600"
                                  >
                                    <span
                                      className={cn(
                                        "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                                        getConcernSeverityColor(c.severity)
                                      )}
                                    />
                                    <span>
                                      <strong className="text-gray-700">{c.category}:</strong>{" "}
                                      {c.description}
                                    </span>
                                  </ListItem>
                                ))}
                              </List>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Details */}
                  {step.details && <p className="mt-1.5 text-sm text-gray-600">{step.details}</p>}

                  {/* Manual execution or human review decision info */}
                  {step.approvalDecision && (
                    <div className="mt-2 flex items-start gap-2 rounded-md bg-gray-50 px-2.5 py-2">
                      {step.approvalDecision.decision === "APPROVED" ? (
                        <CheckCircleIcon size="xs" className="mt-0.5 shrink-0 text-green-500" />
                      ) : (
                        <CloseIcon size="xs" className="mt-0.5 shrink-0 text-red-500" />
                      )}
                      <div className="min-w-0 flex-1 text-xs">
                        <p className="font-medium text-gray-700">
                          {getApprovalMessage(step.approvalDecision, t)}
                        </p>
                        <p className="text-gray-500">
                          {formatNotificationDate(step.approvalDecision.approvedAt)}
                        </p>
                        {step.approvalDecision.notes && (
                          <p className="mt-1 text-gray-600 italic">
                            &ldquo;{step.approvalDecision.notes}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Pending state message */}
                  {step.status === "pending" && (
                    <p className="mt-1 text-xs text-gray-400 italic">
                      {t("journeys.applications.notStartedYet")}
                    </p>
                  )}

                  {/* Notifications triggered/configured for this step */}
                  <StepNotifications
                    notifications={step.notifications}
                    stepStatus={step.status}
                    stepCompletedAt={step.completedAt}
                    t={t}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
