"use client"

import { useCallback, useEffect, useState } from "react"
import { useGoogleReCaptcha } from "react-google-recaptcha-v3"
import { notFound, useParams, useRouter } from "next/navigation"

import { motion } from "framer-motion"

import type { PublicJobPostingDto } from "@crocova/types"

import { RecaptchaProvider } from "@/components/providers/recaptcha-provider"
import { ClassicJobPage, ModernJobPage } from "@/components/ui-v3/pages"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { ALLOWED_RESUME_TYPES, MAX_RESUME_SIZE } from "@/types/application"
import { toCustomFieldFormState, type FixedFieldKey, type JobPageProps } from "@/types/job-posting"

/**
 * Generate an SVG favicon with an initial character
 * Uses the same purple gradient as the organization switcher
 */
function generateInitialFavicon(name: string): string {
  const initial = name.charAt(0).toUpperCase()
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:#a855f7"/><stop offset="100%" style="stop-color:#a800b7"/></linearGradient></defs><rect width="32" height="32" fill="url(#grad)" rx="6"/><text x="16" y="22" font-family="system-ui, sans-serif" font-size="18" font-weight="600" fill="white" text-anchor="middle">${initial}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/**
 * Public Job Posting Page
 *
 * This is the real page that applicants see when viewing a job posting.
 * It renders the same components as the preview but in "live" mode with
 * functional form submission.
 */
export default function JobPage() {
  return (
    <RecaptchaProvider>
      <JobPageContent />
    </RecaptchaProvider>
  )
}

function JobPageContent() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const urlLocale = params.locale as string
  const t = useTranslations()
  const notify = useNotification()
  const { executeRecaptcha } = useGoogleReCaptcha()

  const [jobPosting, setJobPosting] = useState<PublicJobPostingDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isAlreadyApplied, setIsAlreadyApplied] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Track the CV file using state (updated via callback from CVUploadField)
  const [cvFile, setCvFile] = useState<File | null>(null)

  // Callback for when CV file is selected/changed in the upload field
  const handleFileSelect = useCallback((file: File | null) => {
    setCvFile(file)
  }, [])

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

  // Set page title and favicon when job posting data is available
  useEffect(() => {
    if (jobPosting) {
      // Update page title
      document.title = `${jobPosting.title} - ${jobPosting.organizationName}`

      // Update favicon to organization logo or initial-based fallback
      const faviconUrl = jobPosting.organizationLogo
        ? jobPosting.organizationLogo
        : generateInitialFavicon(jobPosting.organizationName || "J")

      let link = document.querySelector("link[rel='icon']") as HTMLLinkElement | null
      if (!link) {
        link = document.createElement("link")
        link.rel = "icon"
        document.head.appendChild(link)
      }
      link.href = faviconUrl
    }

    // Cleanup: restore original favicon when leaving page
    return () => {
      const link = document.querySelector("link[rel='icon']") as HTMLLinkElement | null
      if (link) {
        link.href = "/favicon.svg"
      }
    }
  }, [jobPosting])

  // Upload CV file to S3 and return the URL
  const uploadResume = async (file: File): Promise<{ url: string; fileName: string } | null> => {
    // Validate file type
    if (!ALLOWED_RESUME_TYPES.includes(file.type as (typeof ALLOWED_RESUME_TYPES)[number])) {
      throw new Error(t("jobPostings.application.errors.invalidFileType"))
    }

    // Validate file size
    if (file.size > MAX_RESUME_SIZE) {
      throw new Error(t("jobPostings.application.errors.fileTooLarge"))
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
      throw new Error(t("jobPostings.application.errors.uploadFailed"))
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
      // Comprehensive reCAPTCHA debugging
      const recaptchaState = {
        hasExecuteRecaptcha: !!executeRecaptcha,
        typeOfExecuteRecaptcha: typeof executeRecaptcha,
        grecaptchaLoaded:
          typeof window !== "undefined" &&
          !!(window as unknown as { grecaptcha?: unknown }).grecaptcha,
      }
      console.log("[reCAPTCHA] State check:", recaptchaState)

      // Get reCAPTCHA token with graceful degradation
      let recaptchaToken: string | undefined
      if (executeRecaptcha) {
        try {
          console.log("[reCAPTCHA] Attempting to execute...")
          recaptchaToken = await executeRecaptcha("submit_application")
          console.log("[reCAPTCHA] Token obtained successfully")
        } catch (recaptchaError) {
          // Log detailed error info for debugging
          console.error("[reCAPTCHA] Token generation failed:", {
            error: recaptchaError,
            errorMessage:
              recaptchaError instanceof Error ? recaptchaError.message : String(recaptchaError),
            errorName: recaptchaError instanceof Error ? recaptchaError.name : "unknown",
            state: recaptchaState,
          })
          // Graceful degradation: proceed without token instead of blocking user
          // Backend will log and can flag for review if needed
          console.warn("[reCAPTCHA] Proceeding without token - graceful degradation")
        }
      } else {
        // reCAPTCHA not available - log for debugging but don't block
        console.warn(
          "[reCAPTCHA] executeRecaptcha is undefined - provider not ready or site key missing"
        )
      }

      // Parse applicant info from form data
      const { firstName, lastName } = parseFullName(data.name || "")
      const email = data.email || ""
      const phone = data.phone || undefined

      // Upload CV if provided
      let resumeUrl: string | undefined
      let resumeFileName: string | undefined

      if (cvFile) {
        const uploadResult = await uploadResume(cvFile)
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
        recaptchaToken,
      })

      setIsSubmitted(true)
    } catch (error) {
      // Check if it's an "already applied" error (409 Conflict)
      if (error instanceof Error && error.message.toLowerCase().includes("already applied")) {
        setIsAlreadyApplied(true)
        return // Show success-like screen instead of error
      }

      console.error("Application submission error:", error)
      const errorMessage =
        error instanceof Error ? error.message : t("jobPostings.application.errors.generic")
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

  // Not found state
  if (!jobPosting) {
    notFound()
  }

  // Success/Loading state with instant animation (also handles "already applied")
  if (isSubmitting || isSubmitted || isAlreadyApplied) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <motion.div
          className="mx-auto max-w-md px-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {/* Animated circle - breathes while loading, settles on complete */}
          <motion.div
            key={isSubmitted || isAlreadyApplied ? "complete" : "loading"}
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={
              isSubmitted || isAlreadyApplied
                ? { scale: 1, opacity: 1 }
                : {
                    scale: [0.7, 1.3, 0.7],
                    opacity: 1,
                  }
            }
            transition={
              isSubmitted || isAlreadyApplied
                ? { type: "spring", stiffness: 200, damping: 15 }
                : { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
            }
          >
            {/* Checkmark - only draws when complete */}
            <svg
              className="h-8 w-8 text-gray-800"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <motion.path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={
                  isSubmitted || isAlreadyApplied
                    ? { pathLength: 1, opacity: 1 }
                    : { pathLength: 0, opacity: 0 }
                }
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </svg>
          </motion.div>

          {/* Title - only shows when complete */}
          <motion.h1
            className="mb-2 text-2xl font-bold text-gray-900"
            initial={{ opacity: 0, y: 10 }}
            animate={isSubmitted || isAlreadyApplied ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{
              duration: 0.4,
              delay: isSubmitted || isAlreadyApplied ? 0.2 : 0,
              ease: "easeOut",
            }}
          >
            {isAlreadyApplied
              ? t("jobPostings.application.alreadyApplied")
              : t("jobPostings.application.submitted")}
          </motion.h1>

          {/* Thank you message - only shows when complete */}
          <motion.p
            className="mb-6 text-gray-600"
            initial={{ opacity: 0, y: 10 }}
            animate={isSubmitted || isAlreadyApplied ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{
              duration: 0.4,
              delay: isSubmitted || isAlreadyApplied ? 0.3 : 0,
              ease: "easeOut",
            }}
          >
            {isAlreadyApplied
              ? t("jobPostings.application.alreadyAppliedMessage", { jobTitle: jobPosting.title })
              : t("jobPostings.application.thankYou", { jobTitle: jobPosting.title })}
          </motion.p>

          {/* Back link - only shows when complete */}
          <motion.a
            href={`/${urlLocale}/jobs/${id}`}
            className="inline-flex items-center gap-2 font-medium text-gray-600 hover:text-gray-800"
            initial={{ opacity: 0 }}
            animate={isSubmitted || isAlreadyApplied ? { opacity: 1 } : { opacity: 0 }}
            transition={{
              duration: 0.3,
              delay: isSubmitted || isAlreadyApplied ? 0.4 : 0,
              ease: "easeOut",
            }}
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
            {t("jobPostings.application.backToJob")}
          </motion.a>
        </motion.div>
      </div>
    )
  }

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
    fastTrack: jobPosting.fastTrack,
    mode: "live",
    onSubmit: handleSubmit,
    onFileSelect: handleFileSelect,
  }

  // PreviewLayout from API is uppercase enum (CLASSIC, MODERN)
  // Cast to string for comparison since enum type doesn't match string literal
  const isModernLayout = (jobPosting.previewLayout as string) === "MODERN"

  return (
    <div className="min-h-screen bg-white">
      <div
        className={`mx-auto max-w-4xl px-4 py-8 transition-opacity duration-300 ${
          isSubmitting ? "pointer-events-none opacity-50" : "opacity-100"
        }`}
      >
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
                  {t("jobPostings.application.errors.title")}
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
