"use client"

import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"

import type { PaginationMeta } from "@crocova/types"

import {
  InterviewerPoolsListTemplate,
  type SortColumn,
  type SortDirection,
  type ViewMode,
} from "@/components/ui-v3/templates/interviewer-pools-list-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { InterviewerPoolWithDetailsDto } from "@/types/interview-template"

function InterviewersPageContent() {
  const router = useRouter()
  const routeParams = useParams()
  const searchParams = useSearchParams()
  const locale = routeParams.locale as string
  const { currentOrganization, isAdmin: canManagePools } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Get highlighted pool ID from URL (after create/edit)
  const highlightedPoolId = searchParams.get("highlight")

  // State
  const [pools, setPools] = useState<InterviewerPoolWithDetailsDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [poolToDelete, setPoolToDelete] = useState<InterviewerPoolWithDetailsDto | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // View mode state (default: list)
  const [viewMode, setViewMode] = useState<ViewMode>("list")

  // Sort state
  const [sortColumn, setSortColumn] = useState<SortColumn | null>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")

  // Search state
  const [searchInput, setSearchInput] = useState("")

  // Pagination state (client-side)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(20)

  // Fetch pools from API
  const fetchPools = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getInterviewerPools(currentOrganization.id)
      setPools(response)
    } catch (error) {
      console.error("Failed to fetch interviewer pools:", error)
      notify.error(t("interviewerPools.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, notify, t])

  // Fetch on mount
  useEffect(() => {
    fetchPools()
  }, [fetchPools])

  // Clear highlight from URL after a delay
  useEffect(() => {
    if (highlightedPoolId) {
      const timer = setTimeout(() => {
        const url = new URL(window.location.href)
        url.searchParams.delete("highlight")
        router.replace(url.pathname + url.search, { scroll: false })
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [highlightedPoolId, router])

  // Client-side search filtering
  const filteredPools = useMemo(() => {
    if (!searchInput.trim()) return pools
    const searchLower = searchInput.toLowerCase()
    return pools.filter(
      (pool) =>
        pool.name.toLowerCase().includes(searchLower) ||
        pool.description?.toLowerCase().includes(searchLower)
    )
  }, [pools, searchInput])

  // Client-side pagination
  const paginatedPools = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredPools.slice(start, start + itemsPerPage)
  }, [filteredPools, currentPage, itemsPerPage])

  // Pagination meta
  const meta: PaginationMeta = useMemo(
    () => ({
      page: currentPage,
      limit: itemsPerPage,
      total: filteredPools.length,
      totalPages: Math.ceil(filteredPools.length / itemsPerPage),
      hasNextPage: currentPage < Math.ceil(filteredPools.length / itemsPerPage),
      hasPreviousPage: currentPage > 1,
    }),
    [filteredPools.length, currentPage, itemsPerPage]
  )

  // Search handlers
  const handleSearch = useCallback(() => {
    setCurrentPage(1)
  }, [])

  const handleClearFilters = useCallback(() => {
    setSearchInput("")
    setCurrentPage(1)
  }, [])

  // Pagination handlers
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])

  const handleItemsPerPageChange = useCallback((limit: number) => {
    setItemsPerPage(limit)
    setCurrentPage(1)
  }, [])

  // Handler functions
  const handleCreatePool = () => {
    router.push(`/${locale}/dashboard/interviewers/new`)
  }

  const handleViewPool = (poolId: string) => {
    router.push(`/${locale}/dashboard/interviewers/${poolId}`)
  }

  const handleEditPool = (poolId: string) => {
    router.push(`/${locale}/dashboard/interviewers/${poolId}/edit`)
  }

  const handleDeletePool = (pool: InterviewerPoolWithDetailsDto) => {
    setPoolToDelete(pool)
  }

  const handleConfirmDelete = async () => {
    if (!poolToDelete || !currentOrganization) return

    setIsDeleting(true)
    try {
      await apiClient.deleteInterviewerPool(currentOrganization.id, poolToDelete.id)
      setPools((prev) => prev.filter((p) => p.id !== poolToDelete.id))
      notify.success(t("interviewerPools.notifications.deleted"))
      setPoolToDelete(null)
    } catch (error) {
      console.error("Failed to delete pool:", error)
      notify.error(t("interviewerPools.notifications.deleteFailed"))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelDelete = () => {
    setPoolToDelete(null)
  }

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
    } else {
      setSortColumn(column)
      setSortDirection("asc")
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
    <InterviewerPoolsListTemplate
      pools={paginatedPools}
      isLoading={isLoading}
      canManagePools={canManagePools}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      searchQuery={searchInput}
      onSearchChange={setSearchInput}
      onSearch={handleSearch}
      onClearFilters={handleClearFilters}
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={handleSort}
      totalItems={meta.total}
      currentPage={meta.page}
      itemsPerPage={meta.limit}
      onPageChange={handlePageChange}
      onItemsPerPageChange={handleItemsPerPageChange}
      highlightedPoolId={highlightedPoolId}
      poolToDelete={poolToDelete}
      isDeleting={isDeleting}
      onCreatePool={handleCreatePool}
      onViewPool={handleViewPool}
      onEditPool={handleEditPool}
      onDeletePool={handleDeletePool}
      onConfirmDelete={handleConfirmDelete}
      onCancelDelete={handleCancelDelete}
    />
  )
}

export function InterviewersClient() {
  return (
    <Suspense fallback={null}>
      <InterviewersPageContent />
    </Suspense>
  )
}
