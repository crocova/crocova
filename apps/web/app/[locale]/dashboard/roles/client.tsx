"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"

import type { PaginationMeta } from "@crocova/types"

import {
  RolesListTemplate,
  type RoleSortColumn,
  type ViewMode,
} from "@/components/ui-v3/templates/roles-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { useTableParams } from "@/hooks/use-table-params"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { RoleWithMemberCountDto } from "@/types/role"

function RolesPageContent() {
  const { currentOrganization, isAdmin } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()
  const router = useRouter()
  const routeParams = useParams()
  const searchParams = useSearchParams()
  const locale = routeParams.locale as string

  // Get highlight param from URL
  const highlightedRoleId = searchParams.get("highlight")

  // URL-synced table params
  const { params, setParam, setParams, toggleSort, resetParams, hasActiveFilters } = useTableParams(
    {
      defaultLimit: 20,
      defaultSortBy: "createdAt",
      defaultSortOrder: "desc",
    }
  )

  // Data state
  const [roles, setRoles] = useState<RoleWithMemberCountDto[]>([])
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [searchInput, setSearchInput] = useState(params.search ?? "")

  // Modal state (only for delete and duplicate)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showDuplicateModal, setShowDuplicateModal] = useState(false)
  const [deletingRole, setDeletingRole] = useState<RoleWithMemberCountDto | null>(null)
  const [duplicatingRole, setDuplicatingRole] = useState<RoleWithMemberCountDto | null>(null)

  // Form state (only for duplicate)
  const [duplicateName, setDuplicateName] = useState("")

  // Action state
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDuplicating, setIsDuplicating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Clear highlight after a delay
  useEffect(() => {
    if (highlightedRoleId) {
      const timer = setTimeout(() => {
        // Remove highlight from URL without navigation
        const url = new URL(window.location.href)
        url.searchParams.delete("highlight")
        window.history.replaceState({}, "", url.toString())
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [highlightedRoleId])

  // Sync search input when URL params change (browser navigation)
  useEffect(() => {
    setSearchInput(params.search ?? "")
  }, [params.search])

  // Fetch data
  const fetchRoles = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getRoles(currentOrganization.id, {
        page: params.page,
        limit: params.limit,
        search: params.search,
        sortBy: params.sortBy,
        sortOrder: params.sortOrder,
      })
      setRoles(response.data)
      setMeta(response.meta)
    } catch (err) {
      console.error("Failed to fetch roles:", err)
      notify.error(t("notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [
    currentOrganization,
    params.page,
    params.limit,
    params.search,
    params.sortBy,
    params.sortOrder,
  ])

  useEffect(() => {
    fetchRoles()
  }, [fetchRoles])

  // Handler functions
  const handleSort = (column: RoleSortColumn) => {
    toggleSort(column)
  }

  // Search handler
  const handleSearch = useCallback(() => {
    setParams({ search: searchInput || undefined, page: 1 })
  }, [searchInput, setParams])

  const handlePageChange = (page: number) => {
    setParam("page", page)
  }

  const handleItemsPerPageChange = (limit: number) => {
    setParams({ limit, page: 1 })
  }

  const handleClearFilters = () => {
    setSearchInput("")
    resetParams()
  }

  // Navigation handlers
  const handleCreateRole = useCallback(() => {
    router.push(`/${locale}/dashboard/roles/new`)
  }, [router, locale])

  const handleViewAuditLog = useCallback(() => {
    router.push(`/${locale}/dashboard/roles/audit`)
  }, [router, locale])

  const handleEditRole = useCallback(
    (role: RoleWithMemberCountDto) => {
      router.push(`/${locale}/dashboard/roles/${role.id}/edit`)
    },
    [router, locale]
  )

  // Delete modal handlers
  const handleOpenDeleteConfirm = useCallback((role: RoleWithMemberCountDto) => {
    setDeletingRole(role)
    setError(null)
    setShowDeleteConfirm(true)
  }, [])

  const handleCloseDeleteConfirm = useCallback(() => {
    setShowDeleteConfirm(false)
    setDeletingRole(null)
    setError(null)
  }, [])

  // Duplicate modal handlers
  const handleOpenDuplicateModal = useCallback((role: RoleWithMemberCountDto) => {
    setDuplicatingRole(role)
    setDuplicateName(`${role.name} (Copy)`)
    setError(null)
    setShowDuplicateModal(true)
  }, [])

  const handleCloseDuplicateModal = useCallback(() => {
    setShowDuplicateModal(false)
    setDuplicatingRole(null)
    setDuplicateName("")
    setError(null)
  }, [])

  // Delete role
  const handleDeleteRole = useCallback(async () => {
    if (!currentOrganization || !deletingRole) return

    setIsDeleting(true)
    setError(null)

    try {
      await apiClient.deleteRole(currentOrganization.id, deletingRole.id)
      notify.success(t("rolesManagement.roleDeleted"))
      handleCloseDeleteConfirm()
      await fetchRoles()
    } catch (err) {
      console.error("Failed to delete role:", err)
      const message = err instanceof Error ? err.message : t("notifications.deleteFailed")
      setError(message)
    } finally {
      setIsDeleting(false)
    }
  }, [currentOrganization, deletingRole, notify, t, handleCloseDeleteConfirm, fetchRoles])

  // Duplicate role
  const handleDuplicateRole = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!currentOrganization || !duplicatingRole) return

      setIsDuplicating(true)
      setError(null)

      try {
        const newRole = await apiClient.duplicateRole(
          currentOrganization.id,
          duplicatingRole.id,
          duplicateName.trim()
        )
        notify.success(t("rolesManagement.roleDuplicated"))
        handleCloseDuplicateModal()
        await fetchRoles()
        // Navigate to edit the new role
        router.push(`/${locale}/dashboard/roles/${newRole.id}/edit`)
      } catch (err) {
        console.error("Failed to duplicate role:", err)
        const message = err instanceof Error ? err.message : t("notifications.saveFailed")
        setError(message)
      } finally {
        setIsDuplicating(false)
      }
    },
    [
      currentOrganization,
      duplicatingRole,
      duplicateName,
      notify,
      t,
      handleCloseDuplicateModal,
      fetchRoles,
      router,
      locale,
    ]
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

  // Use totalItems for determining if we should show filters (data exists in DB)
  // Use roles.length for current page results
  const hasAnyRoles = meta.total > 0 || roles.length > 0

  return (
    <RolesListTemplate
      roles={roles}
      isLoading={isLoading}
      canManageRoles={isAdmin}
      highlightedRoleId={highlightedRoleId}
      searchQuery={searchInput}
      onSearchChange={setSearchInput}
      onSearch={handleSearch}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      sortColumn={(params.sortBy as RoleSortColumn) ?? "createdAt"}
      sortDirection={params.sortOrder ?? "desc"}
      onSort={handleSort}
      showDeleteConfirm={showDeleteConfirm}
      showDuplicateModal={showDuplicateModal}
      deletingRole={deletingRole}
      duplicateName={duplicateName}
      isDeleting={isDeleting}
      isDuplicating={isDuplicating}
      error={error}
      hasAnyRoles={hasAnyRoles}
      hasActiveFilters={hasActiveFilters}
      onViewAuditLog={handleViewAuditLog}
      onCreateRole={handleCreateRole}
      onEditRole={handleEditRole}
      onOpenDeleteConfirm={handleOpenDeleteConfirm}
      onCloseDeleteConfirm={handleCloseDeleteConfirm}
      onOpenDuplicateModal={handleOpenDuplicateModal}
      onCloseDuplicateModal={handleCloseDuplicateModal}
      onClearFilters={handleClearFilters}
      onDuplicateNameChange={setDuplicateName}
      onDeleteRole={handleDeleteRole}
      onDuplicateRole={handleDuplicateRole}
      // Pagination props
      totalItems={meta.total}
      currentPage={meta.page}
      itemsPerPage={meta.limit}
      onPageChange={handlePageChange}
      onItemsPerPageChange={handleItemsPerPageChange}
    />
  )
}

export function RolesClient() {
  return (
    <Suspense fallback={null}>
      <RolesPageContent />
    </Suspense>
  )
}
