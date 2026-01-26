"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { PermissionAuditTemplate } from "@/components/ui-v3/templates/permission-audit-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { PermissionEventDto } from "@/types/role"

function AuditContent() {
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string

  const [events, setEvents] = useState<PermissionEventDto[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  const fetchEvents = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const data = await apiClient.getPermissionEvents(currentOrganization.id, {
        targetType: filter !== "all" ? filter : undefined,
        limit: itemsPerPage,
        offset: (currentPage - 1) * itemsPerPage,
      })
      setEvents(data.events)
      setTotal(data.total)
    } catch (error) {
      console.error("Failed to fetch permission events:", error)
      notify.error(t("notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, filter, currentPage, notify, t])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  const handleFilterChange = useCallback((value: string) => {
    setFilter(value)
    setCurrentPage(1)
  }, [])

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])

  const handleBack = useCallback(() => {
    router.push(`/${locale}/dashboard/roles`)
  }, [router, locale])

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
    <PermissionAuditTemplate
      events={events}
      total={total}
      isLoading={isLoading}
      filter={filter}
      onFilterChange={handleFilterChange}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={handlePageChange}
      onBack={handleBack}
    />
  )
}

export function AuditClient() {
  return (
    <Suspense fallback={null}>
      <AuditContent />
    </Suspense>
  )
}
