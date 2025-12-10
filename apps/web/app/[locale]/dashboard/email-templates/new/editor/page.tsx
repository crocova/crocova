"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"

import { EmailTemplateFormTemplate } from "@/components/ui-v3/templates/email-template-form-template"
import { useOrganization } from "@/contexts/organization"
import { useAutoCollapseSidebar } from "@/hooks/use-auto-collapse-sidebar"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { getEmailTemplateById } from "@/lib/templates/email-templates"
import { cn } from "@/lib/utils"
import type { EmailTemplateFormErrors, EmailTemplateFormState } from "@/types/email-template"
import {
  initialEmailTemplateFormState,
  TemplateCategory,
  TemplateStatus,
} from "@/types/email-template"

export default function NewEmailTemplateEditorPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const locale = params.locale as string
  const templateId = searchParams.get("template")
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Entry animation state
  const [isVisible, setIsVisible] = useState(false)
  const [entryAnimationComplete, setEntryAnimationComplete] = useState(false)

  // Collapse sidebar ONLY after entry animation completes (event-driven, no delays)
  useAutoCollapseSidebar(entryAnimationComplete)

  // Initialize form state with template if provided
  const [formState, setFormState] = useState<EmailTemplateFormState>(() => {
    const template = templateId && templateId !== "blank" ? getEmailTemplateById(templateId) : null
    if (template) {
      return {
        name: template.content.name,
        subject: template.content.subject,
        body: template.content.body,
        category: template.content.category,
        status: template.content.status,
        description: template.content.description,
      }
    }
    return initialEmailTemplateFormState
  })

  const [errors, setErrors] = useState<EmailTemplateFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)

  // Trigger entry animation after mount
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
    })
  }, [])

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
    if (!validateForm() || !currentOrganization) {
      return
    }

    setIsSubmitting(true)

    try {
      const newTemplate = await apiClient.createEmailTemplate(currentOrganization.id, {
        name: formState.name,
        subject: formState.subject,
        body: formState.body,
        category: formState.category,
        status: formState.status,
        description: formState.description || undefined,
      })

      notify.success(t("emailTemplates.notifications.created"))

      // Redirect to the new template's edit page
      router.push(`/${locale}/dashboard/email-templates/${newTemplate.id}`)
    } catch (error) {
      console.error("Failed to create email template:", error)
      notify.error(t("emailTemplates.notifications.createFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push(`/${locale}/dashboard/email-templates`)
  }

  // Create and publish handler
  const handlePublish = async () => {
    if (!validateForm() || !currentOrganization) {
      return
    }

    setIsPublishing(true)

    try {
      const newTemplate = await apiClient.createEmailTemplate(currentOrganization.id, {
        name: formState.name,
        subject: formState.subject,
        body: formState.body,
        category: formState.category,
        status: TemplateStatus.PUBLISHED,
        description: formState.description || undefined,
      })

      notify.success(t("emailTemplates.notifications.published"))

      // Redirect to the new template's edit page
      router.push(`/${locale}/dashboard/email-templates/${newTemplate.id}`)
    } catch (error) {
      console.error("Failed to create and publish email template:", error)
      notify.error(t("emailTemplates.notifications.publishFailed"))
    } finally {
      setIsPublishing(false)
    }
  }

  // Handle entry animation completion (event-driven sequencing)
  const handleTransitionEnd = useCallback(
    (e: React.TransitionEvent) => {
      // Only respond to opacity to avoid double-fire from transform
      if (e.propertyName === "opacity" && !entryAnimationComplete) {
        setEntryAnimationComplete(true)
      }
    },
    [entryAnimationComplete]
  )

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
    <div
      onTransitionEnd={handleTransitionEnd}
      className={cn(
        "transition-all duration-300 ease-out",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      )}
    >
      <EmailTemplateFormTemplate
        mode="create"
        formState={formState}
        errors={errors}
        isSubmitting={isSubmitting}
        isChangingStatus={isPublishing}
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
        onStatusChange={(status) =>
          setFormState({ ...formState, status: status as TemplateStatus })
        }
        onDescriptionChange={(description) => setFormState({ ...formState, description })}
        onBodyChange={(body) => {
          setFormState({ ...formState, body })
          if (errors.body) setErrors({ ...errors, body: undefined })
        }}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        onPublish={handlePublish}
      />
    </div>
  )
}
