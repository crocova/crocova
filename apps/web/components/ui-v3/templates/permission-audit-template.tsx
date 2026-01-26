"use client"

import { useTranslations } from "@/lib/i18n"
import type { PermissionEventDto } from "@/types/role"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { ArrowLeftIcon } from "../atoms/icons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { CardContainer } from "../molecules/card-container"
import { PageHeader } from "../molecules/page-header"

interface PermissionAuditTemplateProps {
  readonly events: PermissionEventDto[]
  readonly total: number
  readonly isLoading: boolean
  readonly filter: string
  readonly onFilterChange: (value: string) => void
  readonly currentPage: number
  readonly itemsPerPage: number
  readonly onPageChange: (page: number) => void
  readonly onBack: () => void
}

/**
 * Map an audit action string to a Badge variant for visual distinction.
 */
function getActionBadgeVariant(
  action: string
): "success" | "warning" | "error" | "info" | "neutral" {
  const normalized = action.toLowerCase()
  if (normalized.includes("create") || normalized.includes("add")) return "success"
  if (normalized.includes("update") || normalized.includes("change")) return "warning"
  if (normalized.includes("delete") || normalized.includes("remove")) return "error"
  if (normalized.includes("assign") || normalized.includes("grant")) return "info"
  return "neutral"
}

/**
 * Summarise a changes object into a short human-readable string.
 * Returns the list of changed keys when available, otherwise a dash.
 */
function summarizeChanges(changes: Record<string, unknown> | null): string {
  if (!changes) return "-"
  const keys = Object.keys(changes)
  if (keys.length === 0) return "-"
  return keys.join(", ")
}

export function PermissionAuditTemplate({
  events,
  total,
  isLoading,
  filter,
  onFilterChange,
  currentPage,
  itemsPerPage,
  onPageChange,
  onBack,
}: PermissionAuditTemplateProps) {
  const t = useTranslations()

  const totalPages = Math.max(1, Math.ceil(total / itemsPerPage))
  const startItem = total === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, total)

  const filterOptions = [
    { value: "all", label: t("rolesManagement.audit.filterAll") },
    { value: "role", label: t("rolesManagement.audit.filterRole") },
    { value: "user", label: t("rolesManagement.audit.filterUser") },
  ]

  // ---------------------------------------------------------------------------
  // Loading skeleton
  // ---------------------------------------------------------------------------
  function renderSkeleton() {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={`skeleton-${i}`} className="flex items-center gap-4">
            <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
            <div className="h-5 w-20 animate-pulse rounded-full bg-gray-200" />
            <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
            <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
            <div className="h-4 flex-1 animate-pulse rounded bg-gray-200" />
          </div>
        ))}
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // Empty state
  // ---------------------------------------------------------------------------
  function renderEmptyState() {
    return (
      <div className="py-16 text-center">
        <p className="text-gray-500">{t("rolesManagement.audit.noEvents")}</p>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // Events table
  // ---------------------------------------------------------------------------
  function renderEventsTable() {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("rolesManagement.audit.date")}</TableHead>
            <TableHead>{t("rolesManagement.audit.action")}</TableHead>
            <TableHead>{t("rolesManagement.audit.targetType")}</TableHead>
            <TableHead>{t("rolesManagement.audit.targetId")}</TableHead>
            <TableHead>{t("rolesManagement.audit.changes")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id}>
              <TableCell className="whitespace-nowrap text-gray-600">
                {new Date(event.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </TableCell>
              <TableCell>
                <Badge variant={getActionBadgeVariant(event.action)} size="sm">
                  {event.action}
                </Badge>
              </TableCell>
              <TableCell className="text-gray-700">{event.targetType}</TableCell>
              <TableCell>
                <span className="font-mono text-xs text-gray-500">{event.targetId}</span>
              </TableCell>
              <TableCell className="max-w-xs truncate text-gray-600">
                {summarizeChanges(event.changes)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

  // ---------------------------------------------------------------------------
  // Content switcher
  // ---------------------------------------------------------------------------
  function renderContent() {
    if (isLoading) {
      return renderSkeleton()
    }
    if (events.length === 0) {
      return renderEmptyState()
    }
    return renderEventsTable()
  }

  // ---------------------------------------------------------------------------
  // Main render
  // ---------------------------------------------------------------------------
  return (
    <div className="p-8">
      {/* Back button */}
      <Button variant="ghost" size="sm" onClick={onBack} className="mb-4">
        <ArrowLeftIcon size="sm" className="mr-1" />
        {t("common.back")}
      </Button>

      {/* Header */}
      <PageHeader
        title={t("rolesManagement.audit.title")}
        subtitle={t("rolesManagement.audit.subtitle")}
      />

      {/* Filter */}
      <div className="mb-6 flex items-center gap-4">
        <Dropdown
          options={filterOptions}
          value={filter}
          onChange={onFilterChange}
          size="md"
          className="min-w-[200px]"
        />
      </div>

      {/* Content */}
      <CardContainer padding="none" shadow="sm">
        {renderContent()}
      </CardContainer>

      {/* Pagination */}
      {total > 0 && (
        <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
          <span>
            {t("rolesManagement.audit.showing", {
              start: startItem,
              end: endItem,
              total,
            })}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              {t("rolesManagement.audit.previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              {t("rolesManagement.audit.next")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
