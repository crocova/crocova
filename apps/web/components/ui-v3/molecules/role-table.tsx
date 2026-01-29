"use client"

import { useTranslations } from "@/lib/i18n"
import type { RoleWithMemberCountDto } from "@/types/role"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { CopyIcon, EditIcon, TrashIcon } from "../atoms/icons"
import { DataTable, type DataTableColumn } from "../organisms/data-table"

export type RoleSortColumn = "name" | "memberCount" | "createdAt" | "isSystem"
export type SortDirection = "asc" | "desc"

interface RoleTableProps {
  readonly roles: RoleWithMemberCountDto[]
  readonly onEdit: (role: RoleWithMemberCountDto) => void
  readonly onDelete: (role: RoleWithMemberCountDto) => void
  readonly onDuplicate: (role: RoleWithMemberCountDto) => void
  readonly canManage: boolean
  readonly highlightedRoleId?: string | null
  readonly sortColumn: RoleSortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: RoleSortColumn) => void
  // Pagination props
  readonly totalItems?: number
  readonly currentPage?: number
  readonly itemsPerPage?: number
  readonly onPageChange?: (page: number) => void
  readonly onItemsPerPageChange?: (itemsPerPage: number) => void
  // Loading state
  readonly isRefreshing?: boolean
  // Empty state
  readonly emptyState?: React.ReactNode
}

export function RoleTable({
  roles,
  onEdit,
  onDelete,
  onDuplicate,
  canManage,
  highlightedRoleId,
  sortColumn,
  sortDirection,
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  isRefreshing,
  emptyState,
}: RoleTableProps) {
  const t = useTranslations()

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const columns: DataTableColumn<RoleWithMemberCountDto>[] = [
    {
      key: "name",
      header: t("rolesManagement.roleName"),
      sortable: true,
      alwaysVisible: true,
      width: "220px",
      render: (role) => (
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white"
            style={{ backgroundColor: role.color || "#6B7280" }}
          >
            {role.name.charAt(0).toUpperCase()}
          </div>
          <span className="font-medium text-gray-900 transition-colors group-hover:text-purple-700">
            {role.name}
          </span>
        </div>
      ),
      exportValue: (role) => role.name,
    },
    {
      key: "description",
      header: t("rolesManagement.description"),
      sortable: false,
      width: "300px",
      className: "max-w-[300px] truncate",
      render: (role) => (
        <span className="text-sm text-gray-500">
          {role.description || t("rolesManagement.noDescription")}
        </span>
      ),
      exportValue: (role) => role.description || "",
    },
    {
      key: "isSystem",
      header: t("rolesManagement.type"),
      sortable: true,
      width: "140px",
      render: (role) => (
        <div className="flex items-center gap-1">
          {role.isSystem ? (
            <Badge variant="info" size="sm">
              {t("rolesManagement.systemRole")}
            </Badge>
          ) : (
            <Badge variant="neutral" size="sm">
              {t("rolesManagement.customRole")}
            </Badge>
          )}
        </div>
      ),
      exportValue: (role) => (role.isSystem ? "System" : "Custom"),
    },
    {
      key: "memberCount",
      header: t("rolesManagement.members"),
      sortable: true,
      width: "120px",
      render: (role) => <span className="text-sm text-gray-500">{role.memberCount}</span>,
      exportValue: (role) => role.memberCount,
    },
    {
      key: "createdAt",
      header: t("rolesManagement.created"),
      sortable: true,
      width: "150px",
      render: (role) => <span className="text-sm text-gray-500">{formatDate(role.createdAt)}</span>,
      exportValue: (role) => formatDate(role.createdAt),
    },
  ]

  const renderActions = (role: RoleWithMemberCountDto) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onEdit(role)}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        title={role.isSystem ? t("common.view") : t("common.edit")}
      >
        <EditIcon size="sm" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onDuplicate(role)}
        className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        title={t("rolesManagement.duplicate")}
      >
        <CopyIcon size="sm" />
      </Button>
      {!role.isSystem && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(role)}
          className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
          title={t("common.delete")}
        >
          <TrashIcon size="sm" />
        </Button>
      )}
    </>
  )

  return (
    <DataTable
      data={roles}
      columns={columns}
      getRowKey={(role) => role.id}
      tableId="roles"
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={(column) => onSort(column as RoleSortColumn)}
      onRowClick={(role) => onEdit(role)}
      renderActions={canManage ? renderActions : undefined}
      totalItems={totalItems}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={onPageChange}
      onItemsPerPageChange={onItemsPerPageChange}
      isRefreshing={isRefreshing}
      emptyState={emptyState}
      highlightedRowKey={highlightedRoleId ?? undefined}
    />
  )
}
