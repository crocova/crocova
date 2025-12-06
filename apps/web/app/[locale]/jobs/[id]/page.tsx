"use client"

import { useEffect, useRef, useState } from "react"
import { notFound, useParams, useRouter } from "next/navigation"

import type { PublicJobPostingDto } from "@crocova/types"

import { ClassicJobPage, ModernJobPage } from "@/components/ui-v3/pages"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { ALLOWED_RESUME_TYPES, MAX_RESUME_SIZE } from "@/types/application"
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
  const notify = useNotification()

  const [jobPosting, setJobPosting] = useState<PublicJobPostingDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Track the CV file separately since FormData converts files to strings
  const cvFileRef = useRef<File | null>(null)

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

  // Track CV file when it changes
  useEffect(() => {
    const handleFileChange = (e: Event) => {
      const input = e.target as HTMLInputElement
      if (input.name !== "cv") return

      // Keep ref in sync with the field: set to null when cleared
      cvFileRef.current = input.files?.[0] ?? null
    }

    // Listen for file input changes
    document.addEventListener("change", handleFileChange)
    return () => document.removeEventListener("change", handleFileChange)
  }, [])

  // Upload CV file to S3 and return the URL
  const uploadResume = async (file: File): Promise<{ url: string; fileName: string } | null> => {
    // Validate file type
    if (!ALLOWED_RESUME_TYPES.includes(file.type as (typeof ALLOWED_RESUME_TYPES)[number])) {
      throw new Error(t("journeys.application.errors.invalidFileType"))
    }

    // Validate file size
    if (file.size > MAX_RESUME_SIZE) {
      throw new Error(t("journeys.application.errors.fileTooLarge"))
    }

    // Get presigned upload URL
    const { uploadUrl, key } = await apiClient.getPublicDocumentUploadUrl({
      fileName: file.name,
      contentType: file.type,
      fileSize: file.size,
      jobPostingId: id,
    })

    // Upload file to S3
    const uploadResponse = await fetch(uploadUrl, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": file.type,
      },
    })

    if (!uploadResponse.ok) {
      throw new Error(t("journeys.application.errors.uploadFailed"))
    }

    return { url: key, fileName: file.name }
  }

  // Parse full name into first and last name
  const parseFullName = (fullName: string): { firstName: string; lastName: string } => {
    const trimmed = fullName.trim()
    const parts = trimmed.split(/\s+/)
    if (parts.length === 1) {
      return { firstName: parts[0], lastName: "" }
    }
    const firstName = parts[0]
    const lastName = parts.slice(1).join(" ")
    return { firstName, lastName }
  }

  // Form submission handler
  const handleSubmit = async (data: Record<string, string>) => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Parse applicant info from form data
      const { firstName, lastName } = parseFullName(data.name || "")
      const email = data.email || ""
      const phone = data.phone || undefined

      // Upload CV if provided
      let resumeUrl: string | undefined
      let resumeFileName: string | undefined

      if (cvFileRef.current) {
        const uploadResult = await uploadResume(cvFileRef.current)
        if (uploadResult) {
          resumeUrl = uploadResult.url
          resumeFileName = uploadResult.fileName
        }
      }

      // Build form responses from custom fields (exclude fixed fields)
      const fixedFieldKeys = ["name", "email", "cv", "phone"]
      const formResponses: Record<string, unknown> = {}
      for (const [key, value] of Object.entries(data)) {
        if (!fixedFieldKeys.includes(key) && value) {
          formResponses[key] = value
        }
      }

      // Submit application
      await apiClient.submitPublicApplication({
        jobPostingId: id,
        applicant: {
          firstName,
          lastName,
          email,
          phone,
          gdprConsent: true, // Implicit consent by submitting
        },
        formResponses: Object.keys(formResponses).length > 0 ? formResponses : undefined,
        resumeUrl,
        resumeFileName,
        source: "direct", // Direct application from job page
      })

      setIsSubmitted(true)
    } catch (error) {
      console.error("Application submission error:", error)
      const errorMessage =
        error instanceof Error ? error.message : t("journeys.application.errors.generic")
      setSubmitError(errorMessage)
      notify.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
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
        {/* Error alert */}
        {submitError && (
          <div
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4"
            role="alert"
            aria-live="polite"
          >
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <h3 className="font-medium text-red-800">
                  {t("journeys.application.errors.title")}
                </h3>
                <p className="mt-1 text-sm text-red-700">{submitError}</p>
              </div>
              <button
                type="button"
                onClick={() => setSubmitError(null)}
                className="ml-auto flex-shrink-0 rounded-md p-1.5 text-red-600 hover:bg-red-100"
                aria-label={t("common.close")}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}
        {isModernLayout ? <ModernJobPage {...pageProps} /> : <ClassicJobPage {...pageProps} />}
      </div>
    </div>
  )
}
