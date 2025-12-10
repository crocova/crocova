"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { JobPostingSummaryDto } from "@crocova/types"

import { JourneyEditorTemplate } from "@/components/ui-v3/templates/journey-editor-template"
import { useOrganization } from "@/contexts/organization"
import { useJourneyBuilder } from "@/hooks/use-journey-builder"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { JourneyFormErrors } from "@/types/journey"

export default function NewJourneyPage() {
  const t = useTranslations()
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization } = useOrganization()
  const notify = useNotification()

  // Journey builder hook
  const builder = useJourneyBuilder()

  // State
  const [errors, setErrors] = useState<JourneyFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Job postings state
  const [jobPostings, setJobPostings] = useState<JobPostingSummaryDto[]>([])
  const [isLoadingJobPostings, setIsLoadingJobPostings] = useState(false)

  // Fetch job postings for the organization
  useEffect(() => {
    if (!currentOrganization) return

    setIsLoadingJobPostings(true)
    apiClient
      .getJobPostings(currentOrganization.id)
      .then((response) => setJobPostings(response.data))
      .catch((error) => console.error("Failed to fetch job postings:", error))
      .finally(() => setIsLoadingJobPostings(false))
  }, [currentOrganization])

  // Validate form using effective name
  const validateForm = useCallback((): boolean => {
    const newErrors: JourneyFormErrors = {}

    // Use effective name (either explicit or computed default)
    const effectiveName = builder.getEffectiveName(jobPostings)
    if (!effectiveName.trim()) {
      newErrors.name = t("journeys.validation.nameRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [builder, jobPostings, t])

  // Handle save
  const handleSubmit = useCallback(async () => {
    // Persist effective name before validation
    const effectiveName = builder.getEffectiveName(jobPostings)
    builder.setNameIfEmpty(effectiveName)

    if (!validateForm()) {
      notify.error(t("journeys.validation.fixErrors"))
      return
    }

    setIsSubmitting(true)
    try {
      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      notify.success(t("journeys.toasts.savedAsDraft"))
      router.push(`/${locale}/dashboard/journeys`)
    } catch (error) {
      console.error("Failed to save journey:", error)
      notify.error(t("journeys.toasts.saveFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }, [validateForm, notify, router, locale, builder, jobPostings, t])

  // Handle activate
  const handleActivate = useCallback(async () => {
    // Persist effective name before validation
    const effectiveName = builder.getEffectiveName(jobPostings)
    builder.setNameIfEmpty(effectiveName)

    if (!validateForm()) {
      notify.error(t("journeys.validation.fixErrors"))
      return
    }

    if (builder.formState.steps.length === 0) {
      notify.error(t("journeys.validation.addAtLeastOneStep"))
      return
    }

    setIsSubmitting(true)
    try {
      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      notify.success(t("journeys.toasts.activated"))
      router.push(`/${locale}/dashboard/journeys`)
    } catch (error) {
      console.error("Failed to activate journey:", error)
      notify.error(t("journeys.toasts.activateFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }, [validateForm, notify, router, locale, builder, jobPostings, t])

  // Handle cancel
  const handleCancel = useCallback(() => {
    router.push(`/${locale}/dashboard/journeys`)
  }, [router, locale])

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

  return (
    <JourneyEditorTemplate
      mode="create"
      builder={builder}
      errors={errors}
      jobPostings={jobPostings}
      isLoadingJobPostings={isLoadingJobPostings}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      onActivate={handleActivate}
    />
  )
}
