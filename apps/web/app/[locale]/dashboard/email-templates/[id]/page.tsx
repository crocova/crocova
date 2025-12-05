"use client"

import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { EmailTemplateFormTemplate } from "@/components/ui-v3/templates/email-template-form-template"
import { useOrganization } from "@/contexts/organization"
import { useAutoCollapseSidebar } from "@/hooks/use-auto-collapse-sidebar"
import { useTranslations } from "@/lib/i18n"
import { getMockEmailTemplateById } from "@/lib/mock-data/email-templates"
import type { EmailTemplateFormErrors, EmailTemplateFormState } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

export default function EditEmailTemplatePage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const templateId = params.id as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()

  // Auto-collapse sidebar when editor is open
  useAutoCollapseSidebar()

  // State
  const [formState, setFormState] = useState<EmailTemplateFormState | null>(null)
  const [errors, setErrors] = useState<EmailTemplateFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Ref to track if component is still mounted
  const isMountedRef = useRef(true)

  // Cleanup mounted ref on unmount
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // Load template data
  useEffect(() => {
    let cancelled = false

    const loadTemplate = async () => {
      setIsLoading(true)

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 300))

      // Check if cancelled or unmounted before setting state
      if (cancelled || !isMountedRef.current) return

      // Get mock data
      const template = getMockEmailTemplateById(templateId)

      if (!template) {
        console.error("Template not found:", templateId)
        router.push(`/${locale}/dashboard/email-templates`)
        return
      }

      // Convert to form state
      setFormState({
        name: template.name,
        subject: template.subject,
        body: template.body,
        category: template.category,
        status: template.status,
        description: template.description || "",
      })

      setIsLoading(false)
    }

    if (currentOrganization) {
      loadTemplate()
    }

    return () => {
      cancelled = true
    }
  }, [templateId, currentOrganization, router, locale])

  // Validation
  const validateForm = (): boolean => {
    if (!formState) return false

    const newErrors: EmailTemplateFormErrors = {}

    if (!formState.name.trim()) {
      newErrors.name = t("emailTemplates.form.validation.nameRequired")
    }

    if (!formState.subject.trim()) {
      newErrors.subject = t("emailTemplates.form.validation.subjectRequired")
    }

    if (!formState.body.trim() || formState.body === "<p></p>") {
      newErrors.body = t("emailTemplates.form.validation.bodyRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handlers
  const handleSubmit = async () => {
    if (!validateForm() || !formState) {
      return
    }

    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    console.log("Updating email template:", {
      id: templateId,
      ...formState,
      updatedAt: new Date().toISOString(),
    })

    // TODO: When backend is ready, implement actual update
    // const updatedTemplate = await apiClient.updateEmailTemplate(templateId, formState)

    setIsSubmitting(false)

    // Redirect to list
    router.push(`/${locale}/dashboard/email-templates`)
  }

  const handleCancel = () => {
    router.push(`/${locale}/dashboard/email-templates`)
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            {t("dashboard.noOrganization")}
          </h2>
          <p className="text-gray-600">{t("dashboard.createOrgToStart")}</p>
        </div>
      </div>
    )
  }

  // Loading state
  if (isLoading || !formState) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-purple-600 border-r-transparent" />
          <p className="mt-4 text-gray-600">{t("common.loading")}</p>
        </div>
      </div>
    )
  }

  return (
    <EmailTemplateFormTemplate
      mode="edit"
      templateId={templateId}
      formState={formState}
      errors={errors}
      isSubmitting={isSubmitting}
      onNameChange={(name) => {
        setFormState({ ...formState, name })
        if (errors.name) setErrors({ ...errors, name: undefined })
      }}
      onSubjectChange={(subject) => {
        setFormState({ ...formState, subject })
        if (errors.subject) setErrors({ ...errors, subject: undefined })
      }}
      onCategoryChange={(category) =>
        setFormState({ ...formState, category: category as TemplateCategory })
      }
      onStatusChange={(status) => setFormState({ ...formState, status: status as TemplateStatus })}
      onDescriptionChange={(description) => setFormState({ ...formState, description })}
      onBodyChange={(body) => {
        setFormState({ ...formState, body })
        if (errors.body) setErrors({ ...errors, body: undefined })
      }}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}
