"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useSearchParams } from "next/navigation"

import { motion } from "framer-motion"

import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  InterviewForResponseDto,
  ParticipantStatus,
  RespondToInterviewDto,
} from "@/types/interview-template"

type ResponseStatus = "ACCEPTED" | "DECLINED" | "TENTATIVE"

/**
 * Participant Interview Response Page
 *
 * Public page that allows interviewers to accept, decline, or mark tentative
 * for an interview invitation using a response token from their email.
 */
export default function ResponsePage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const token = params.token as string
  const preselectedAction = searchParams.get("action") as ResponseStatus | null
  const t = useTranslations()

  const [isLoading, setIsLoading] = useState(true)
  const [interview, setInterview] = useState<InterviewForResponseDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<ResponseStatus | null>(null)
  const [declineReason, setDeclineReason] = useState("")

  // Load interview details
  useEffect(() => {
    const loadInterview = async () => {
      try {
        const data = await apiClient.getInterviewByResponseToken(token)
        setInterview(data)

        // Pre-select action from URL if valid
        if (
          preselectedAction &&
          ["ACCEPTED", "DECLINED", "TENTATIVE"].includes(preselectedAction.toUpperCase())
        ) {
          setSelectedStatus(preselectedAction.toUpperCase() as ResponseStatus)
        }
      } catch (err) {
        if (err instanceof Error) {
          if (err.message.includes("not found") || err.message.includes("invalid")) {
            setError(t("scheduling.response.invalidToken"))
          } else {
            setError(t("scheduling.response.error"))
          }
        } else {
          setError(t("scheduling.response.error"))
        }
      } finally {
        setIsLoading(false)
      }
    }

    loadInterview()
  }, [token, preselectedAction, t])

  const handleSubmit = useCallback(async () => {
    if (!selectedStatus || isSubmitting) return

    setIsSubmitting(true)
    try {
      const data: RespondToInterviewDto = {
        status: selectedStatus,
        declineReason: selectedStatus === "DECLINED" ? declineReason || undefined : undefined,
      }

      await apiClient.respondToInterview(token, data)
      setSubmitted(true)
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError(t("scheduling.response.submitError"))
      }
    } finally {
      setIsSubmitting(false)
    }
  }, [selectedStatus, declineReason, token, isSubmitting, t])

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <motion.div
          className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: [0.7, 1.3, 0.7], opacity: 1 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          role="status"
          aria-label={t("common.loading")}
        />
      </div>
    )
  }

  // Error state
  if (error || !interview) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="mx-auto max-w-md px-6 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <svg
              className="h-8 w-8 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            {t("scheduling.response.invalidToken")}
          </h1>
          <p className="text-gray-600">{error || t("scheduling.response.error")}</p>
        </div>
      </div>
    )
  }

  // Success state after submission
  if (submitted) {
    const statusConfig = {
      ACCEPTED: {
        icon: (
          <svg
            className="h-8 w-8 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        ),
        bgColor: "bg-green-100",
        message: t("scheduling.response.acceptedMessage"),
      },
      DECLINED: {
        icon: (
          <svg
            className="h-8 w-8 text-red-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ),
        bgColor: "bg-red-100",
        message: t("scheduling.response.declinedMessage"),
      },
      TENTATIVE: {
        icon: (
          <svg
            className="h-8 w-8 text-yellow-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        ),
        bgColor: "bg-yellow-100",
        message: t("scheduling.response.tentativeMessage"),
      },
    }

    const config = statusConfig[selectedStatus!]

    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="mx-auto max-w-md px-6 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full ${config.bgColor}`}
          >
            {config.icon}
          </motion.div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            {t("scheduling.response.submitted")}
          </h1>
          <p className="mb-4 text-gray-600">{config.message}</p>
          <p className="text-sm text-gray-500">{t("scheduling.response.canClose")}</p>
        </div>
      </div>
    )
  }

  // Format interview date/time
  const formatDateTime = (dateStr: string | null) => {
    if (!dateStr) return t("scheduling.response.notScheduled")
    const date = new Date(dateStr)
    return date.toLocaleString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    })
  }

  // Get status badge
  const getStatusBadge = (status: ParticipantStatus) => {
    const config = {
      PENDING: { text: t("scheduling.response.pending"), className: "bg-gray-100 text-gray-800" },
      ACCEPTED: {
        text: t("scheduling.response.accepted"),
        className: "bg-green-100 text-green-800",
      },
      DECLINED: { text: t("scheduling.response.declined"), className: "bg-red-100 text-red-800" },
      TENTATIVE: {
        text: t("scheduling.response.tentative"),
        className: "bg-yellow-100 text-yellow-800",
      },
    }
    const c = config[status]
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${c.className}`}
      >
        {c.text}
      </span>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-lg rounded-xl bg-white p-8 shadow-lg"
      >
        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            {t("scheduling.response.title")}
          </h1>
          <p className="text-gray-600">
            {t("scheduling.response.subtitle", { name: interview.currentParticipant.name })}
          </p>
        </div>

        {/* Interview Details */}
        <div className="mb-6 rounded-lg bg-gray-50 p-4">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">{interview.title}</h2>

          {interview.description && (
            <p className="mb-3 text-sm text-gray-600">{interview.description}</p>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex items-start">
              <svg
                className="mr-2 h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="text-gray-700">{formatDateTime(interview.scheduledAt)}</span>
            </div>

            <div className="flex items-start">
              <svg
                className="mr-2 h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-gray-700">
                {interview.duration} {t("scheduling.response.minutes")}
              </span>
            </div>

            <div className="flex items-start">
              <svg
                className="mr-2 h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span className="text-gray-700">
                {t("scheduling.response.candidate")}: {interview.candidateName}
              </span>
            </div>
          </div>

          {/* Other Participants */}
          {interview.otherParticipants.length > 0 && (
            <div className="mt-4 border-t border-gray-200 pt-3">
              <p className="mb-2 text-xs font-medium text-gray-500 uppercase">
                {t("scheduling.response.otherInterviewers")}
              </p>
              <div className="space-y-1">
                {interview.otherParticipants.map((p) => (
                  <div
                    key={`participant-${p.name}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-gray-700">{p.name}</span>
                    {getStatusBadge(p.status)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Current Status */}
        {interview.currentParticipant.status !== "PENDING" && (
          <div className="mb-6 rounded-lg border border-gray-200 p-4">
            <p className="text-sm text-gray-600">
              {t("scheduling.response.currentStatus")}:{" "}
              {getStatusBadge(interview.currentParticipant.status)}
            </p>
            {interview.currentParticipant.declineReason && (
              <p className="mt-2 text-sm text-gray-500">
                {t("scheduling.response.reason")}: {interview.currentParticipant.declineReason}
              </p>
            )}
          </div>
        )}

        {/* Response Buttons */}
        <div className="mb-4 space-y-3">
          <button
            type="button"
            onClick={() => setSelectedStatus("ACCEPTED")}
            className={`flex w-full items-center justify-center rounded-lg border-2 px-4 py-3 font-medium transition-colors ${
              selectedStatus === "ACCEPTED"
                ? "border-green-500 bg-green-50 text-green-700"
                : "border-gray-200 bg-white text-gray-700 hover:border-green-300 hover:bg-green-50"
            }`}
          >
            <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            {t("scheduling.response.accept")}
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus("TENTATIVE")}
            className={`flex w-full items-center justify-center rounded-lg border-2 px-4 py-3 font-medium transition-colors ${
              selectedStatus === "TENTATIVE"
                ? "border-yellow-500 bg-yellow-50 text-yellow-700"
                : "border-gray-200 bg-white text-gray-700 hover:border-yellow-300 hover:bg-yellow-50"
            }`}
          >
            <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {t("scheduling.response.maybe")}
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus("DECLINED")}
            className={`flex w-full items-center justify-center rounded-lg border-2 px-4 py-3 font-medium transition-colors ${
              selectedStatus === "DECLINED"
                ? "border-red-500 bg-red-50 text-red-700"
                : "border-gray-200 bg-white text-gray-700 hover:border-red-300 hover:bg-red-50"
            }`}
          >
            <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            {t("scheduling.response.decline")}
          </button>
        </div>

        {/* Decline Reason (if declining) */}
        {selectedStatus === "DECLINED" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.2 }}
            className="mb-4"
          >
            <label htmlFor="declineReason" className="mb-1 block text-sm font-medium text-gray-700">
              {t("scheduling.response.declineReasonLabel")} ({t("common.optional")})
            </label>
            <textarea
              id="declineReason"
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
              rows={3}
              placeholder={t("scheduling.response.declineReasonPlaceholder")}
              maxLength={500}
            />
          </motion.div>
        )}

        {/* Submit Button */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!selectedStatus || isSubmitting}
          className={`w-full rounded-lg px-4 py-3 font-medium text-white transition-colors ${
            !selectedStatus || isSubmitting
              ? "cursor-not-allowed bg-gray-300"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isSubmitting ? t("common.submitting") : t("scheduling.response.submit")}
        </button>
      </motion.div>
    </div>
  )
}
