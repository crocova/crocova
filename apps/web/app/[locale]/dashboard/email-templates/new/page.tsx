"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { EmailTemplateFormTemplate } from "@/components/ui-v3/templates/email-template-form-template"
import { useOrganization } from "@/contexts/organization"
import { useAutoCollapseSidebar } from "@/hooks/use-auto-collapse-sidebar"
import { useTranslations } from "@/lib/i18n"
import type { EmailTemplateFormErrors, EmailTemplateFormState } from "@/types/email-template"
import {
  initialEmailTemplateFormState,
  TemplateCategory,
  TemplateStatus,
} from "@/types/email-template"

export default function NewEmailTemplatePage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()

  // Auto-collapse sidebar when editor is open
  useAutoCollapseSidebar()

  // Form state
  const [formState, setFormState] = useState<EmailTemplateFormState>(initialEmailTemplateFormState)
  const [errors, setErrors] = useState<EmailTemplateFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Validation
  const validateForm = (): boolean => {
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
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    console.log("Creating email template:", {
      ...formState,
      organizationId: currentOrganization?.id,
      createdAt: new Date().toISOString(),
    })

    // TODO: When backend is ready, implement actual creation
    // const newTemplate = await apiClient.createEmailTemplate(currentOrganization.id, formState)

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

  return (
    <EmailTemplateFormTemplate
      mode="create"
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
