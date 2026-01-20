"use client"

import { useCallback, useEffect, useState } from "react"

import { addMinutes, format, parseISO } from "date-fns"

import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { ScheduledInterviewWithParticipantsDto } from "@/types/interview-template"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import {
  CalendarIcon,
  ClockIcon,
  MailIcon,
  PhoneIcon,
  RotateCcwIcon,
  UserIcon,
  VideoIcon,
} from "../atoms/icons"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Modal, ModalBody, ModalFooter } from "../molecules/modal"

interface RescheduleInterviewModalProps {
  readonly interview: ScheduledInterviewWithParticipantsDto | null
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onSuccess?: () => void
}

export function RescheduleInterviewModal({
  interview,
  isOpen,
  onClose,
  onSuccess,
}: RescheduleInterviewModalProps) {
  const t = useTranslations()
  const { currentOrganization } = useOrganization()
  const notify = useNotification()

  // Form state
  const [selectedDate, setSelectedDate] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Initialize form when interview changes - moved to useEffect to avoid React anti-pattern
  const initializeForm = useCallback(() => {
    if (interview?.scheduledAt) {
      const date = parseISO(interview.scheduledAt)
      setSelectedDate(format(date, "yyyy-MM-dd"))
      setSelectedTime(format(date, "HH:mm"))
    } else {
      // Default to tomorrow at 10:00 AM
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      setSelectedDate(format(tomorrow, "yyyy-MM-dd"))
      setSelectedTime("10:00")
    }
  }, [interview])

  // Initialize form when modal opens - use useEffect instead of conditional render-time state update
  useEffect(() => {
    if (isOpen && interview) {
      initializeForm()
    }
  }, [isOpen, interview, initializeForm])

  const handleClose = () => {
    setSelectedDate("")
    setSelectedTime("")
    onClose()
  }

  const handleSubmit = async () => {
    if (!interview || !currentOrganization || !selectedDate || !selectedTime) return

    // Validate that the selected datetime is in the future
    const selectedDateTime = new Date(`${selectedDate}T${selectedTime}:00`)
    if (selectedDateTime <= new Date()) {
      notify.error(t("interviews.reschedule.pastTimeError"))
      return
    }

    setIsSubmitting(true)
    try {
      // Combine date and time into ISO string
      const scheduledAt = selectedDateTime.toISOString()

      await apiClient.rescheduleInterview(currentOrganization.id, interview.id, {
        scheduledAt,
      })

      notify.success(t("interviews.rescheduleSuccess"))
      handleClose()
      onSuccess?.()
    } catch (error) {
      console.error("Failed to reschedule interview:", error)
      notify.error(t("interviews.rescheduleError"))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!interview) return null

  // Calculate new end time for preview
  const getNewEndTime = () => {
    if (!selectedDate || !selectedTime) return ""
    try {
      const startDate = new Date(`${selectedDate}T${selectedTime}:00`)
      const endDate = addMinutes(startDate, interview.duration)
      return format(endDate, "HH:mm")
    } catch {
      return ""
    }
  }

  const formatIcon = (formatType: string) => {
    switch (formatType) {
      case "VIDEO_CALL":
        return <VideoIcon size="sm" className="text-gray-500" />
      case "PHONE":
        return <PhoneIcon size="sm" className="text-gray-500" />
      default:
        return <UserIcon size="sm" className="text-gray-500" />
    }
  }

  const formatLabel = (formatType: string) => {
    switch (formatType) {
      case "VIDEO_CALL":
        return t("interviews.format.video")
      case "PHONE":
        return t("interviews.format.phone")
      default:
        return t("interviews.format.inPerson")
    }
  }

  // Format current scheduled time
  const currentScheduledTime = interview.scheduledAt
    ? format(parseISO(interview.scheduledAt), "EEEE, MMMM d, yyyy 'at' h:mm a")
    : t("interviews.notScheduled")

  const newEndTime = getNewEndTime()

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md" title={t("interviews.reschedule.title")}>
      <ModalBody>
        {/* Current interview info */}
        <div className="mb-6 rounded-lg bg-gray-50 p-4">
          <Heading level={3} size="sm" className="mb-2 text-gray-900">
            {interview.title}
          </Heading>

          <div className="space-y-2">
            {/* Candidate */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <UserIcon size="sm" className="text-gray-400" />
              <span>{interview.candidateName}</span>
            </div>

            {/* Email */}
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <MailIcon size="sm" className="text-gray-400" />
              <span>{interview.candidateEmail}</span>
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
          </div>
        </div>

        {/* Current time */}
        <div className="mb-4">
          <Label className="mb-1 block text-sm font-medium text-gray-700">
            {t("interviews.reschedule.currentTime")}
          </Label>
          <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600">
            {currentScheduledTime}
          </div>
        </div>

        {/* New date/time selection */}
        <div className="mb-4">
          <Label className="mb-1 block text-sm font-medium text-gray-700">
            {t("interviews.reschedule.newTime")}
          </Label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1 block text-xs text-gray-500">
                {t("interviews.reschedule.date")}
              </Label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={format(new Date(), "yyyy-MM-dd")}
              />
            </div>
            <div>
              <Label className="mb-1 block text-xs text-gray-500">
                {t("interviews.reschedule.time")}
              </Label>
              <Input
                type="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Preview new time */}
        {selectedDate && selectedTime && newEndTime && (
          <div className="rounded-lg border border-purple-200 bg-purple-50 p-3">
            <div className="flex items-center gap-2 text-sm font-medium text-purple-900">
              <CalendarIcon size="sm" />
              {t("interviews.reschedule.preview")}
            </div>
            <p className="mt-1 text-sm text-purple-700">
              {format(new Date(`${selectedDate}T${selectedTime}:00`), "EEEE, MMMM d, yyyy")}
            </p>
            <p className="text-sm text-purple-600">
              {selectedTime} - {newEndTime} ({interview.duration} {t("common.minutes")})
            </p>
          </div>
        )}

        {/* Reschedule count warning */}
        {interview.rescheduleCount > 0 && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="text-sm text-amber-700">
              {t("interviews.reschedule.countWarning", {
                count: interview.rescheduleCount,
                max: interview.maxReschedules,
              })}
            </p>
          </div>
        )}
      </ModalBody>

      <ModalFooter>
        <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
          {t("common.cancel")}
        </Button>
        <Button
          variant="default"
          onClick={handleSubmit}
          disabled={isSubmitting || !selectedDate || !selectedTime}
        >
          {isSubmitting ? (
            <>
              <ClockIcon size="sm" className="mr-1 animate-spin" />
              {t("interviews.reschedule.submitting")}
            </>
          ) : (
            <>
              <RotateCcwIcon size="sm" className="mr-1" />
              {t("interviews.reschedule.confirm")}
            </>
          )}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
