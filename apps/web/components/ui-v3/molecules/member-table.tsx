"use client"

import { OrganizationRole, type OrganizationMemberWithUserDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Avatar } from "../atoms/avatar"
import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { EditIcon, ShieldIcon, TrashIcon } from "../atoms/icons"
import { DataTable, type DataTableColumn } from "../organisms/data-table"

export type MemberSortColumn = "member" | "role" | "status" | "joinedAt"
export type SortDirection = "asc" | "desc"

// Extended type that includes customRole from the API response
interface MemberWithCustomRole extends OrganizationMemberWithUserDto {
  customRole?: {
    id: string
    name: string
    color: string | null
  } | null
}

interface MemberTableProps {
  readonly members: OrganizationMemberWithUserDto[]
  readonly currentUserId: string | undefined
  readonly canManageMembers: boolean
  readonly isOwner: boolean
  readonly onEditMember: (member: OrganizationMemberWithUserDto) => void
  readonly onRemoveMember: (userId: string) => void
  readonly onViewPermissions?: (member: OrganizationMemberWithUserDto) => void
  // Sorting
  readonly sortColumn?: MemberSortColumn | null
  readonly sortDirection?: SortDirection
  readonly onSort?: (column: MemberSortColumn) => void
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

export function MemberTable({
  members,
  currentUserId,
  canManageMembers,
  isOwner,
  onEditMember,
  onRemoveMember,
  onViewPermissions,
  sortColumn,
  sortDirection = "asc",
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  isRefreshing,
  emptyState,
}: MemberTableProps) {
  const t = useTranslations()

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const getRoleVariant = (role: string): "success" | "warning" | "error" | "info" | "neutral" => {
    switch (role) {
      case OrganizationRole.OWNER:
        return "info"
      case OrganizationRole.ADMIN:
        return "success"
      case OrganizationRole.MEMBER:
        return "neutral"
      case OrganizationRole.VIEWER:
        return "warning"
      default:
        return "neutral"
    }
  }

  const getStatusVariant = (
    status: string
  ): "success" | "warning" | "error" | "info" | "neutral" => {
    switch (status) {
      case "ACTIVE":
        return "success"
      case "SUSPENDED":
        return "error"
      default:
        return "neutral"
    }
  }

  const columns: DataTableColumn<OrganizationMemberWithUserDto>[] = [
    {
      key: "member",
      header: t("members.member"),
      sortable: true,
      alwaysVisible: true,
      width: "300px",
      render: (member) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={member.user?.image}
            fallback={member.user?.name?.[0] || member.user?.email?.[0] || "?"}
            size="sm"
          />
          <div className="min-w-0">
            <p className="font-medium text-gray-900 transition-colors group-hover:text-purple-700">
              {member.user?.name || "Unknown"}
              {member.userId === currentUserId && (
                <span className="ml-2 text-xs text-gray-500">{t("members.you")}</span>
              )}
            </p>
            <p className="truncate text-sm text-gray-500">{member.user?.email}</p>
          </div>
        </div>
      ),
      exportValue: (member) => member.user?.name || member.user?.email || "Unknown",
    },
    {
      key: "role",
      header: t("members.role"),
      sortable: true,
      width: "120px",
      render: (member) => {
        const memberWithCustomRole = member as MemberWithCustomRole
        // Display custom role if available, otherwise fall back to legacy role
        if (memberWithCustomRole.customRole) {
          return (
            <Badge
              variant="custom"
              customColor={memberWithCustomRole.customRole.color || undefined}
            >
              {memberWithCustomRole.customRole.name}
            </Badge>
          )
        }
        // Fallback to legacy role display
        return <Badge variant={getRoleVariant(member.role)}>{member.role}</Badge>
      },
    },
    {
      key: "status",
      header: t("members.status"),
      sortable: true,
      width: "100px",
      render: (member) => <Badge variant={getStatusVariant(member.status)}>{member.status}</Badge>,
    },
    {
      key: "joinedAt",
      header: t("members.joined"),
      sortable: true,
      width: "150px",
      render: (member) => (
        <span className="text-sm text-gray-500">{formatDate(member.joinedAt)}</span>
      ),
    },
  ]

  const renderActions = (member: OrganizationMemberWithUserDto) => {
    const canEdit = member.role !== "OWNER" && member.userId !== currentUserId && isOwner
    const canRemove = member.role !== "OWNER" && member.userId !== currentUserId

    if (!canEdit && !canRemove && !onViewPermissions) return null

    return (
      <>
        {onViewPermissions && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewPermissions(member)}
            className="rounded-sm p-1.5 text-gray-400 hover:bg-purple-50 hover:text-purple-600"
            title={t("members.viewPermissions")}
          >
            <ShieldIcon size="sm" />
          </Button>
        )}
        {canEdit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEditMember(member)}
            className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            title={t("common.edit")}
          >
            <EditIcon size="sm" />
          </Button>
        )}
        {canRemove && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemoveMember(member.userId)}
            className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
            title={t("common.remove")}
          >
            <TrashIcon size="sm" />
          </Button>
        )}
      </>
    )
  }

  return (
    <DataTable
      data={members}
      columns={columns}
      getRowKey={(member) => member.id}
      // eslint-disable-next-line crocova/no-hardcoded-text -- tableId is an identifier, not user-facing text
      tableId="members"
      sortColumn={sortColumn ?? undefined}
      sortDirection={sortDirection}
      onSort={onSort ? (column) => onSort(column as MemberSortColumn) : undefined}
      renderActions={canManageMembers || onViewPermissions ? renderActions : undefined}
      totalItems={totalItems}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={onPageChange}
      onItemsPerPageChange={onItemsPerPageChange}
      isRefreshing={isRefreshing}
      emptyState={emptyState}
    />
  )
}
