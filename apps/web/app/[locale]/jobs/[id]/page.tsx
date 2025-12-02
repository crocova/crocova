"use client"

import { useEffect, useState } from "react"
import { notFound, useParams } from "next/navigation"

import type { JourneyWithDetailsDto } from "@crocova/types"

import { ClassicJobPage, ModernJobPage } from "@/components/ui-v3/pages"
import { useTranslations } from "@/lib/i18n"
import { getMockJourneyById } from "@/lib/mock-data/journeys"
import { toCustomFieldFormState, type JobPageProps } from "@/types/journey"

/**
 * Public Job Posting Page
 *
 * This is the real page that applicants see when viewing a job posting.
 * It renders the same components as the preview but in "live" mode with
 * functional form submission.
 */
export default function JobPage() {
  const params = useParams()
  const id = params.id as string
  const t = useTranslations()

  const [journey, setJourney] = useState<JourneyWithDetailsDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  // Fetch journey data
  useEffect(() => {
    /**
     * TODO: MOCK DATA - Replace with real API call before production
     *
     * This currently uses mock data from @/lib/mock-data/journeys.
     * Replace with: GET /api/journeys/{id}
     *
     * The API should return a JourneyWithDetailsDto or 404 if not found.
     */
    const journeyData = getMockJourneyById(id)

    if (!journeyData) {
      setIsLoading(false)
      return
    }

    // Only show published journeys
    if (journeyData.status !== "PUBLISHED") {
      setIsLoading(false)
      return
    }

    setJourney(journeyData)
    setIsLoading(false)
  }, [id])

  // Form submission handler
  const handleSubmit = async (data: Record<string, string>) => {
    setIsSubmitting(true)

    // TODO: Replace with real API call to submit application
    // API endpoint: POST /api/journeys/{id}/applications
    // Payload: { journeyId: id, ...data }
    void data // Suppress unused variable warning until API integration

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setIsSubmitting(false)
    setIsSubmitted(true)
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div
            className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-purple-600"
            role="status"
            aria-label={t("common.loading")}
          />
          <p className="text-gray-600">{t("common.loading")}</p>
        </div>
      </div>
    )
  }

  // Not found state
  if (!journey) {
    notFound()
  }

  // Success state
  if (isSubmitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="mx-auto max-w-md px-6 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-8 w-8 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            {t("journeys.application.submitted")}
          </h1>
          <p className="mb-6 text-gray-600">
            {t("journeys.application.thankYou", { jobTitle: journey.title })}
          </p>
          <a
            href="/"
            className="inline-flex items-center gap-2 font-medium text-purple-600 hover:text-purple-700"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            {t("common.backToHome")}
          </a>
        </div>
      </div>
    )
  }

  // Submitting overlay
  const SubmittingOverlay = isSubmitting ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80">
      <div className="text-center">
        <div
          className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-purple-600"
          role="status"
          aria-label={t("journeys.application.submitting")}
        />
        <p className="text-gray-600">{t("journeys.application.submitting")}</p>
      </div>
    </div>
  ) : null

  // Convert journey to page props
  const pageProps: JobPageProps = {
    title: journey.title,
    description: journey.description,
    department: journey.department,
    location: journey.location,
    fixedFields: journey.fixedFields,
    fixedFieldsOrder: journey.fixedFieldsOrder || ["name", "email", "cv", "phone"],
    customFields: journey.customFields.map(toCustomFieldFormState),
    fastTrack: journey.fastTrack || false,
    mode: "live",
    onSubmit: handleSubmit,
  }

  const layout = journey.previewLayout || "classic"

  return (
    <div className="min-h-screen bg-gray-50">
      {SubmittingOverlay}
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          {layout === "modern" ? (
            <ModernJobPage {...pageProps} />
          ) : (
            <ClassicJobPage {...pageProps} />
          )}
        </div>
      </div>
    </div>
  )
}
