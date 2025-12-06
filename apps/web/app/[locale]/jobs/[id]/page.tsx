"use client"

import { useEffect, useState } from "react"
import { notFound, useParams, useRouter } from "next/navigation"

import type { PublicJobPostingDto } from "@crocova/types"

import { ClassicJobPage, ModernJobPage } from "@/components/ui-v3/pages"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { toCustomFieldFormState, type FixedFieldKey, type JobPageProps } from "@/types/job-posting"

/**
 * Public Job Posting Page
 *
 * This is the real page that applicants see when viewing a job posting.
 * It renders the same components as the preview but in "live" mode with
 * functional form submission.
 */
export default function JobPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const urlLocale = params.locale as string
  const t = useTranslations()

  const [jobPosting, setJobPosting] = useState<PublicJobPostingDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  // Fetch job posting data and handle locale redirect
  useEffect(() => {
    const fetchJobPosting = async () => {
      try {
        const data = await apiClient.getPublicJobPosting(id)

        // Redirect to organization's default locale if different from URL
        const orgLocale = data.organizationDefaultLocale
        if (urlLocale !== orgLocale) {
          setIsRedirecting(true)
          router.replace(`/${orgLocale}/jobs/${id}`)
          return
        }

        setJobPosting(data)
      } catch {
        // Job posting not found or not published
        setJobPosting(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchJobPosting()
  }, [id, urlLocale, router])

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

  // Loading state (including redirect)
  if (isLoading || isRedirecting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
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
  if (!jobPosting) {
    notFound()
  }

  // Success state
  if (isSubmitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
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
            {t("journeys.application.thankYou", { jobTitle: jobPosting.title })}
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

  // Default fixed fields configuration
  const defaultFixedFields = {
    name: { enabled: true, required: true },
    email: { enabled: true, required: true },
    cv: { enabled: true, required: true },
    phone: { enabled: false, required: false },
  }

  // Convert job posting to page props
  const pageProps: JobPageProps = {
    title: jobPosting.title,
    description: jobPosting.description,
    departmentName: jobPosting.departmentName ?? undefined,
    locations: jobPosting.locations,
    organizationName: jobPosting.organizationName,
    organizationLogo: jobPosting.organizationLogo,
    fixedFields: {
      name: jobPosting.fixedFields?.name || defaultFixedFields.name,
      email: jobPosting.fixedFields?.email || defaultFixedFields.email,
      cv: jobPosting.fixedFields?.cv || defaultFixedFields.cv,
      phone: jobPosting.fixedFields?.phone || defaultFixedFields.phone,
    },
    fixedFieldsOrder: (jobPosting.fixedFieldsOrder || [
      "name",
      "email",
      "cv",
      "phone",
    ]) as FixedFieldKey[],
    customFields: jobPosting.customFields.map(toCustomFieldFormState),
    fastTrack: false, // Not exposed in public API for security
    mode: "live",
    onSubmit: handleSubmit,
  }

  // PreviewLayout from API is uppercase enum (CLASSIC, MODERN)
  // Cast to string for comparison since enum type doesn't match string literal
  const isModernLayout = (jobPosting.previewLayout as string) === "MODERN"

  return (
    <div className="min-h-screen bg-white">
      {SubmittingOverlay}
      <div className="mx-auto max-w-4xl px-4 py-8">
        {isModernLayout ? <ModernJobPage {...pageProps} /> : <ClassicJobPage {...pageProps} />}
      </div>
    </div>
  )
}
