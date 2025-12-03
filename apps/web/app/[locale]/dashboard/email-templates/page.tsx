"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { ViewMode } from "@/components/ui-v3/templates"
import { EmailTemplatesListTemplate } from "@/components/ui-v3/templates/email-templates-list-template"
import type {
  EmailTemplateSortColumn,
  SortDirection,
} from "@/components/ui-v3/templates/email-templates-list-template"
import { useOrganization } from "@/contexts/organization"
import { useTranslations } from "@/lib/i18n"
import { filterMockEmailTemplates } from "@/lib/mock-data/email-templates"
import type { EmailTemplateWithDetailsDto } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

export default function EmailTemplatesPage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization, isAdmin: canManageEmailTemplates } = useOrganization()
  const t = useTranslations()

  // State
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<TemplateStatus | "ALL">("ALL")
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategory | "ALL">("ALL")
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [sortColumn, setSortColumn] = useState<EmailTemplateSortColumn | null>("createdAt")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  const [templateToDelete, setTemplateToDelete] = useState<EmailTemplateWithDetailsDto | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Simulate initial data loading
  useEffect(() => {
    if (!currentOrganization) return

    setIsLoading(true)
    // Simulate API call delay
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [currentOrganization])

  // Filter templates based on search, status, and category
  const filteredTemplates = useMemo(() => {
    return filterMockEmailTemplates(statusFilter, categoryFilter, searchQuery)
  }, [searchQuery, statusFilter, categoryFilter])

  // Sort filtered templates
  const sortedTemplates = useMemo(() => {
    if (!sortColumn) return filteredTemplates

    return [...filteredTemplates].sort((a, b) => {
      let aVal: string | number | null | undefined = a[sortColumn]
      let bVal: string | number | null | undefined = b[sortColumn]

      // Handle null/undefined (for lastSentAt)
      if (aVal == null && bVal == null) return 0
      if (aVal == null) return 1
      if (bVal == null) return -1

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
    if (!templateToDelete) return

    setIsDeleting(true)
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // In a real implementation, this would call the API to delete the template
    // and then refresh the data. For mock data, we just log and close.
    console.log("Deleting template:", templateToDelete.id, templateToDelete.name)
    setTemplateToDelete(null)
    setIsDeleting(false)

    // TODO: When backend is ready, implement actual deletion
    // await apiClient.deleteEmailTemplate(templateToDelete.id)
    // Refresh the data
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
