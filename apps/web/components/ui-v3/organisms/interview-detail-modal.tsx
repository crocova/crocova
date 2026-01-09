"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  InterviewStatus,
  ParticipantStatus,
  ScheduledInterviewWithParticipantsDto,
} from "@/types/interview-template"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  MailIcon,
  PhoneIcon,
  UserIcon,
  VideoIcon,
} from "../atoms/icons"
import { Link } from "../atoms/link"
import { Modal, ModalBody, ModalFooter } from "../molecules/modal"

interface InterviewDetailModalProps {
  readonly interview: ScheduledInterviewWithParticipantsDto | null
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onReschedule?: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onCancel?: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onComplete?: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onMarkNoShow?: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly canManage?: boolean
}

export function InterviewDetailModal({
  interview,
  isOpen,
  onClose,
  onReschedule,
  onCancel,
  onComplete,
  onMarkNoShow,
  canManage = false,
}: InterviewDetailModalProps) {
  const t = useTranslations()

  if (!interview) return null

  const statusConfig: Record<
    InterviewStatus,
    { label: string; variant: "success" | "warning" | "error" | "info" | "neutral" }
  > = {
    PENDING_SCHEDULING: { label: t("interviews.status.pendingScheduling"), variant: "warning" },
    SCHEDULED: { label: t("interviews.status.scheduled"), variant: "info" },
    RESCHEDULED: { label: t("interviews.status.rescheduled"), variant: "warning" },
    CANCELLED: { label: t("interviews.status.cancelled"), variant: "neutral" },
    COMPLETED: { label: t("interviews.status.completed"), variant: "success" },
    NO_SHOW: { label: t("interviews.status.noShow"), variant: "error" },
  }

  const participantStatusConfig: Record<
    ParticipantStatus,
    { label: string; variant: "success" | "warning" | "error" | "neutral" }
  > = {
    PENDING: { label: t("interviews.participantStatus.pending"), variant: "neutral" },
    ACCEPTED: { label: t("interviews.participantStatus.accepted"), variant: "success" },
    DECLINED: { label: t("interviews.participantStatus.declined"), variant: "error" },
    TENTATIVE: { label: t("interviews.participantStatus.tentative"), variant: "warning" },
  }

  const formatDateTime = (date: string | null) => {
    if (!date) return "-"
    const d = new Date(date)
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    })
  }

  const formatIcon = (format: string) => {
    switch (format) {
      case "VIDEO_CALL":
        return <VideoIcon size="sm" className="text-gray-500" />
      case "PHONE":
        return <PhoneIcon size="sm" className="text-gray-500" />
      default:
        return <UserIcon size="sm" className="text-gray-500" />
    }
  }

  const formatLabel = (format: string) => {
    switch (format) {
      case "VIDEO_CALL":
        return t("interviews.format.video")
      case "PHONE":
        return t("interviews.format.phone")
      default:
        return t("interviews.format.inPerson")
    }
  }

  const isScheduled = interview.status === "SCHEDULED" || interview.status === "RESCHEDULED"
  const status = statusConfig[interview.status]

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" title={t("interviews.details.title")}>
      <ModalBody>
        {/* Status badge */}
        <div className="mb-4 flex items-center justify-between">
          <Badge variant={status.variant} size="md">
            {status.label}
          </Badge>
          {interview.rescheduleCount > 0 && (
            <span className="text-sm text-gray-500">
              {t("interviews.details.rescheduled", { count: interview.rescheduleCount })}
            </span>
          )}
        </div>

        {/* Interview info */}
        <div className="mb-6 rounded-lg bg-gray-50 p-4">
          <Heading level={3} size="sm" className="mb-2 text-gray-900">
            {interview.title}
          </Heading>
          {interview.description && (
            <p className="mb-3 text-sm text-gray-600">{interview.description}</p>
          )}

          <div className="space-y-2">
            {/* Date/Time */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CalendarIcon size="sm" className="text-gray-400" />
              <span>{formatDateTime(interview.scheduledAt)}</span>
            </div>

            {/* Duration */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <ClockIcon size="sm" className="text-gray-400" />
              <span>
                {interview.duration} {t("common.minutes")}
              </span>
            </div>

            {/* Format */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              {formatIcon(interview.format)}
              <span>{formatLabel(interview.format)}</span>
            </div>

            {/* Meeting link */}
            {interview.meetingLink && interview.format === "VIDEO_CALL" && (
              <div className="flex items-center gap-2">
                <VideoIcon size="sm" className="text-gray-400" />
                <Link
                  href={interview.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-purple-600 hover:underline"
                >
                  {t("interviews.details.joinMeeting")}
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Candidate info */}
        <div className="mb-6">
          <Heading level={4} size="xs" className="mb-3 text-gray-700">
            {t("interviews.details.candidate")}
          </Heading>
          <div className="rounded-lg border border-gray-200 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                <UserIcon size="sm" className="text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{interview.candidateName}</p>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <MailIcon size="xs" />
                  <span>{interview.candidateEmail}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Participants */}
        <div>
          <Heading level={4} size="xs" className="mb-3 text-gray-700">
            {t("interviews.details.interviewers")} ({interview.participants.length})
          </Heading>
          <div className="space-y-2">
            {interview.participants.map((participant) => {
              const pStatus = participantStatusConfig[participant.status]
              return (
                <div
                  key={participant.id}
                  className={cn(
                    "flex items-center justify-between rounded-lg border p-3",
                    participant.isRequired ? "border-purple-200 bg-purple-50" : "border-gray-200"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full",
                        participant.isRequired ? "bg-purple-200" : "bg-gray-200"
                      )}
                    >
                      <span className="text-sm font-medium">
                        {participant.user.name?.[0] || participant.user.email[0]}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {participant.user.name || participant.user.email}
                        {participant.isRequired && (
                          <span className="ml-2 text-xs text-purple-600">
                            ({t("interviews.details.required")})
                          </span>
                        )}
                      </p>
                      {participant.user.name && (
                        <p className="text-xs text-gray-500">{participant.user.email}</p>
                      )}
                    </div>
                  </div>
                  <Badge variant={pStatus.variant} size="sm">
                    {pStatus.label}
                  </Badge>
                </div>
              )
            })}
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        {canManage && isScheduled && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCancel?.(interview)}
              className="text-red-600 hover:bg-red-50"
            >
              <CloseIcon size="sm" className="mr-1" />
              {t("interviews.actions.cancel")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => onReschedule?.(interview)}>
              <CalendarIcon size="sm" className="mr-1" />
              {t("interviews.actions.reschedule")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => onMarkNoShow?.(interview)}>
              <UserIcon size="sm" className="mr-1" />
              {t("interviews.actions.markNoShow")}
            </Button>
            <Button variant="default" size="sm" onClick={() => onComplete?.(interview)}>
              <CheckIcon size="sm" className="mr-1" />
              {t("interviews.actions.markComplete")}
            </Button>
          </>
        )}
        {!canManage || !isScheduled ? (
          <Button variant="default" onClick={onClose}>
            {t("common.close")}
          </Button>
        ) : null}
      </ModalFooter>
    </Modal>
  )
}
