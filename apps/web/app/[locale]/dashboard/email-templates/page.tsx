"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { ViewMode } from "@/components/ui-v3/templates"
import { EmailTemplatesListTemplate } from "@/components/ui-v3/templates/email-templates-list-template"
import type {
  EmailTemplateSortColumn,
  SortDirection,
} from "@/components/ui-v3/templates/email-templates-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { EmailTemplateWithDetailsDto } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

export default function EmailTemplatesPage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization, isAdmin: canManageEmailTemplates } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // State
  const [templates, setTemplates] = useState<EmailTemplateWithDetailsDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<TemplateStatus | "ALL">("ALL")
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategory | "ALL">("ALL")
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [sortColumn, setSortColumn] = useState<EmailTemplateSortColumn | null>("createdAt")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [templateToDelete, setTemplateToDelete] = useState<EmailTemplateWithDetailsDto | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch templates from API
  const fetchTemplates = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getEmailTemplates(currentOrganization.id, {
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        category: categoryFilter !== "ALL" ? categoryFilter : undefined,
      })
      setTemplates(response.data)
    } catch (error) {
      console.error("Failed to fetch email templates:", error)
      notify.error(t("emailTemplates.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [currentOrganization, statusFilter, categoryFilter])

  // Fetch on mount and when filters change
  useEffect(() => {
    fetchTemplates()
  }, [fetchTemplates])

  // Filter templates locally by search query
  const filteredTemplates = useMemo(() => {
    if (!searchQuery) return templates

    const query = searchQuery.toLowerCase()
    return templates.filter(
      (template) =>
        template.name.toLowerCase().includes(query) ||
        template.subject.toLowerCase().includes(query)
    )
  }, [templates, searchQuery])

  // Sort filtered templates
  const sortedTemplates = useMemo(() => {
    if (!sortColumn) return filteredTemplates

    return [...filteredTemplates].sort((a, b) => {
      const aRaw = a[sortColumn]
      const bRaw = b[sortColumn]

      // Handle null/undefined (for lastSentAt)
      if (aRaw == null && bRaw == null) return 0
      if (aRaw == null) return 1
      if (bRaw == null) return -1

      // Convert dates/date strings to timestamps for comparison
      let aVal: string | number
      let bVal: string | number
      if (aRaw instanceof Date) {
        aVal = aRaw.getTime()
      } else if (typeof aRaw === "string" && !isNaN(Date.parse(aRaw))) {
        aVal = new Date(aRaw).getTime()
      } else {
        aVal = aRaw as string | number
      }
      if (bRaw instanceof Date) {
        bVal = bRaw.getTime()
      } else if (typeof bRaw === "string" && !isNaN(Date.parse(bRaw))) {
        bVal = new Date(bRaw).getTime()
      } else {
        bVal = bRaw as string | number
      }

      // String comparison (case-insensitive)
      if (typeof aVal === "string" && typeof bVal === "string") {
        aVal = aVal.toLowerCase()
        bVal = bVal.toLowerCase()
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1
      return 0
    })
  }, [filteredTemplates, sortColumn, sortDirection])

  // Sort handler
  const handleSort = (column: EmailTemplateSortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
    } else {
      setSortColumn(column)
      setSortDirection("asc")
    }
  }

  // Handlers
  const handleCreateTemplate = () => {
    router.push(`/${locale}/dashboard/email-templates/new`)
  }

  const handleEditTemplate = (templateId: string) => {
    router.push(`/${locale}/dashboard/email-templates/${templateId}`)
  }

  const handleDeleteTemplate = (template: EmailTemplateWithDetailsDto) => {
    setTemplateToDelete(template)
  }

  const handleConfirmDelete = async () => {
    if (!templateToDelete || !currentOrganization) return

    setIsDeleting(true)
    try {
      await apiClient.deleteEmailTemplate(currentOrganization.id, templateToDelete.id)
      notify.success(t("emailTemplates.notifications.deleted"))
      setTemplateToDelete(null)
      // Refresh the list
      await fetchTemplates()
    } catch (error) {
      console.error("Failed to delete template:", error)
      notify.error(t("emailTemplates.notifications.deleteFailed"))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelDelete = () => {
    setTemplateToDelete(null)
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
    <EmailTemplatesListTemplate
      templates={sortedTemplates}
      isLoading={isLoading}
      canManageEmailTemplates={canManageEmailTemplates}
      searchQuery={searchQuery}
      statusFilter={statusFilter}
      categoryFilter={categoryFilter}
      viewMode={viewMode}
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={handleSort}
      templateToDelete={templateToDelete}
      isDeleting={isDeleting}
      onSearchChange={setSearchQuery}
      onStatusFilterChange={setStatusFilter}
      onCategoryFilterChange={setCategoryFilter}
      onViewModeChange={setViewMode}
      onCreateTemplate={handleCreateTemplate}
      onEditTemplate={handleEditTemplate}
      onDeleteTemplate={handleDeleteTemplate}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={handleCancelDelete}
    />
  )
}
