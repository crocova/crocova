"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { InterviewTemplateDetailTemplate } from "@/components/ui-v3/templates/interview-template-detail-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  InterviewerPoolWithDetailsDto,
  InterviewTemplateWithDetailsDto,
} from "@/types/interview-template"

function InterviewTemplateDetailContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const templateId = routeParams.templateId as string
  const { currentOrganization, isAdmin: canManageTemplates } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // State
  const [template, setTemplate] = useState<InterviewTemplateWithDetailsDto | null>(null)
  const [pools, setPools] = useState<InterviewerPoolWithDetailsDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // Fetch template and pools in parallel
  const fetchData = useCallback(async () => {
    if (!currentOrganization || !templateId) return

    try {
      setIsLoading(true)
      const [templateResponse, poolsResponse] = await Promise.all([
        apiClient.getInterviewTemplate(currentOrganization.id, templateId),
        apiClient.getInterviewerPools(currentOrganization.id),
      ])
      setTemplate(templateResponse)
      setPools(poolsResponse)
    } catch (error) {
      console.error("Failed to fetch data:", error)
      notify.error(t("interviewTemplates.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, templateId, notify, t])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Handler functions
  const handleEdit = () => {
    router.push(`/${locale}/dashboard/interviews/templates/${templateId}/edit`)
  }

  const handleDelete = () => {
    setShowDeleteConfirm(true)
  }

  const handleConfirmDelete = async () => {
    if (!currentOrganization || !templateId) return

    setIsDeleting(true)
    try {
      await apiClient.deleteInterviewTemplate(currentOrganization.id, templateId)
      notify.success(t("interviewTemplates.notifications.deleted"))
      router.push(`/${locale}/dashboard/interviews/templates`)
    } catch (error) {
      console.error("Failed to delete template:", error)
      notify.error(t("interviewTemplates.notifications.deleteFailed"))
    } finally {
      setIsDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false)
  }

  const handleBack = () => {
    router.push(`/${locale}/dashboard/interviews/templates`)
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <Heading level={2} className="mb-2 text-xl font-semibold text-gray-900">
            {t("dashboard.noOrganization")}
          </Heading>
          <p className="text-gray-600">{t("dashboard.createOrgToStart")}</p>
        </div>
      </div>
    )
  }

  return (
    <InterviewTemplateDetailTemplate
      template={template}
      pools={pools}
      isLoading={isLoading}
      canManageTemplates={canManageTemplates}
      showDeleteConfirm={showDeleteConfirm}
      isDeleting={isDeleting}
      onEdit={handleEdit}
      onDelete={handleDelete}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={handleCancelDelete}
      onBack={handleBack}
    />
  )
}

export function InterviewTemplateDetailClient() {
  return (
    <Suspense fallback={null}>
      <InterviewTemplateDetailContent />
    </Suspense>
  )
}
