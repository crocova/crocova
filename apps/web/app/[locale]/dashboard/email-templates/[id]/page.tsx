"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { EmailTemplateEditSkeletonTemplate } from "@/components/ui-v3/templates/email-template-edit-skeleton-template"
import { EmailTemplateFormTemplate } from "@/components/ui-v3/templates/email-template-form-template"
import { useOrganization } from "@/contexts/organization"
import { useAutoCollapseSidebar } from "@/hooks/use-auto-collapse-sidebar"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { EmailTemplateFormErrors, EmailTemplateFormState } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

export default function EditEmailTemplatePage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const templateId = params.id as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Entry animation state
  const [isVisible, setIsVisible] = useState(false)
  const [entryAnimationComplete, setEntryAnimationComplete] = useState(false)

  // Collapse sidebar ONLY after entry animation completes (event-driven, no delays)
  useAutoCollapseSidebar(entryAnimationComplete)

  // State
  const [formState, setFormState] = useState<EmailTemplateFormState | null>(null)
  const [errors, setErrors] = useState<EmailTemplateFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isChangingStatus, setIsChangingStatus] = useState(false)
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

  // Trigger entry animation after mount
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
    })
  }, [])

  // Load template data
  useEffect(() => {
    let cancelled = false

    const loadTemplate = async () => {
      if (!currentOrganization) return

      setIsLoading(true)

      try {
        const template = await apiClient.getEmailTemplate(currentOrganization.id, templateId)

        // Check if cancelled or unmounted before setting state
        if (cancelled || !isMountedRef.current) return

        // Convert to form state
        setFormState({
          name: template.name,
          subject: template.subject,
          body: template.body,
          category: template.category as TemplateCategory,
          status: template.status as TemplateStatus,
          description: template.description || "",
        })
      } catch (error) {
        console.error("Failed to load template:", error)
        if (!cancelled && isMountedRef.current) {
          notify.error(t("emailTemplates.notifications.notFound"))
          router.push(`/${locale}/dashboard/email-templates`)
        }
      } finally {
        if (!cancelled && isMountedRef.current) {
          setIsLoading(false)
        }
      }
    }

    loadTemplate()

    return () => {
      cancelled = true
    }
    // Only re-run when the template ID, organization, or locale actually changes
    // notify and t are intentionally excluded - they are used for side effects only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId, currentOrganization?.id, locale])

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
    if (!validateForm() || !formState || !currentOrganization) {
      return
    }

    setIsSubmitting(true)

    try {
      await apiClient.updateEmailTemplate(currentOrganization.id, templateId, {
        name: formState.name,
        subject: formState.subject,
        body: formState.body,
        category: formState.category,
        status: formState.status,
        description: formState.description || undefined,
      })

      notify.success(t("emailTemplates.notifications.updated"))

      // Redirect to list
      router.push(`/${locale}/dashboard/email-templates`)
    } catch (error) {
      console.error("Failed to update template:", error)
      notify.error(t("emailTemplates.notifications.updateFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push(`/${locale}/dashboard/email-templates`)
  }

  // Publish handler
  const handlePublish = async () => {
    if (!formState || !currentOrganization) return

    setIsChangingStatus(true)

    try {
      await apiClient.updateEmailTemplate(currentOrganization.id, templateId, {
        name: formState.name,
        subject: formState.subject,
        body: formState.body,
        category: formState.category,
        status: TemplateStatus.PUBLISHED,
        description: formState.description || undefined,
      })

      setFormState({ ...formState, status: TemplateStatus.PUBLISHED })
      notify.success(t("emailTemplates.notifications.published"))
    } catch (error) {
      console.error("Failed to publish template:", error)
      notify.error(t("emailTemplates.notifications.publishFailed"))
    } finally {
      setIsChangingStatus(false)
    }
  }

  // Archive handler
  const handleArchive = async () => {
    if (!formState || !currentOrganization) return

    setIsChangingStatus(true)

    try {
      await apiClient.updateEmailTemplate(currentOrganization.id, templateId, {
        name: formState.name,
        subject: formState.subject,
        body: formState.body,
        category: formState.category,
        status: TemplateStatus.ARCHIVED,
        description: formState.description || undefined,
      })

      setFormState({ ...formState, status: TemplateStatus.ARCHIVED })
      notify.success(t("emailTemplates.notifications.archived"))
    } catch (error) {
      console.error("Failed to archive template:", error)
      notify.error(t("emailTemplates.notifications.archiveFailed"))
    } finally {
      setIsChangingStatus(false)
    }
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
    <div
      onTransitionEnd={handleTransitionEnd}
      className={cn(
        "transition-all duration-300 ease-out",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      )}
    >
      {isLoading || !formState ? (
        <EmailTemplateEditSkeletonTemplate />
      ) : (
        <EmailTemplateFormTemplate
          mode="edit"
          templateId={templateId}
          formState={formState}
          errors={errors}
          isSubmitting={isSubmitting}
          isChangingStatus={isChangingStatus}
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
          onArchive={handleArchive}
        />
      )}
    </div>
  )
}
