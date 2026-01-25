"use client"

import { useTranslations } from "@/lib/i18n"
import type {
  CreateRolePermissionDto,
  PermissionActionInfo,
  PermissionResourceInfo,
  RoleWithMemberCountDto,
  RoleWithPermissionsDto,
} from "@/types/role"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import { CopyIcon, EditIcon, PlusIcon, ShieldIcon, TrashIcon, UsersIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { EmptyState } from "../molecules/empty-state"
import { FormField } from "../molecules/form-field"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"

interface RolesListTemplateProps {
  // Data
  readonly roles: RoleWithMemberCountDto[]
  readonly permissionResources: PermissionResourceInfo[]
  readonly permissionActions: PermissionActionInfo[]

  // State
  readonly isLoading: boolean
  readonly canManageRoles: boolean

  // Create/Edit modal state
  readonly showCreateModal: boolean
  readonly showEditModal: boolean
  readonly showDeleteConfirm: boolean
  readonly showDuplicateModal: boolean
  readonly editingRole: RoleWithPermissionsDto | null
  readonly deletingRole: RoleWithMemberCountDto | null

  // Form state
  readonly formName: string
  readonly formDescription: string
  readonly formColor: string
  readonly formIsDefault: boolean
  readonly formPermissions: CreateRolePermissionDto[]
  readonly duplicateName: string

  // Action states
  readonly isSaving: boolean
  readonly isDeleting: boolean
  readonly isDuplicating: boolean
  readonly error: string | null

  // Handlers
  readonly onOpenCreateModal: () => void
  readonly onCloseCreateModal: () => void
  readonly onOpenEditModal: (role: RoleWithMemberCountDto) => void
  readonly onCloseEditModal: () => void
  readonly onOpenDeleteConfirm: (role: RoleWithMemberCountDto) => void
  readonly onCloseDeleteConfirm: () => void
  readonly onOpenDuplicateModal: (role: RoleWithMemberCountDto) => void
  readonly onCloseDuplicateModal: () => void

  // Form handlers
  readonly onNameChange: (value: string) => void
  readonly onDescriptionChange: (value: string) => void
  readonly onColorChange: (value: string) => void
  readonly onIsDefaultChange: (value: boolean) => void
  readonly onPermissionToggle: (resource: string, action: string) => void
  readonly onDuplicateNameChange: (value: string) => void

  // Actions
  readonly onCreateRole: (e: React.FormEvent) => void
  readonly onUpdateRole: (e: React.FormEvent) => void
  readonly onDeleteRole: () => void
  readonly onDuplicateRole: (e: React.FormEvent) => void
}

const COLORS = [
  { value: "#6366F1", label: "Indigo" },
  { value: "#8B5CF6", label: "Violet" },
  { value: "#A855F7", label: "Purple" },
  { value: "#EC4899", label: "Pink" },
  { value: "#EF4444", label: "Red" },
  { value: "#F97316", label: "Orange" },
  { value: "#EAB308", label: "Yellow" },
  { value: "#22C55E", label: "Green" },
  { value: "#14B8A6", label: "Teal" },
  { value: "#3B82F6", label: "Blue" },
  { value: "#6B7280", label: "Gray" },
] as const

export function RolesListTemplate({
  roles,
  permissionResources,
  permissionActions,
  isLoading,
  canManageRoles,
  showCreateModal,
  showEditModal,
  showDeleteConfirm,
  showDuplicateModal,
  editingRole,
  deletingRole,
  formName,
  formDescription,
  formColor,
  formIsDefault,
  formPermissions,
  duplicateName,
  isSaving,
  isDeleting,
  isDuplicating,
  error,
  onOpenCreateModal,
  onCloseCreateModal,
  onOpenEditModal,
  onCloseEditModal,
  onOpenDeleteConfirm,
  onCloseDeleteConfirm,
  onOpenDuplicateModal,
  onCloseDuplicateModal,
  onNameChange,
  onDescriptionChange,
  onColorChange,
  onIsDefaultChange,
  onPermissionToggle,
  onDuplicateNameChange,
  onCreateRole,
  onUpdateRole,
  onDeleteRole,
  onDuplicateRole,
}: RolesListTemplateProps) {
  const t = useTranslations()

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const hasPermission = (resource: string, action: string) => {
    return formPermissions.some(
      (p) => p.resource === resource && p.action === action && !p.inverted
    )
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeaderSkeleton />
        <LoadingSkeleton variant="card" count={4} />
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <PageHeader
        title={t("rolesManagement.title")}
        subtitle={t("rolesManagement.subtitle")}
        actions={
          canManageRoles && (
            <Button onClick={onOpenCreateModal}>
              <PlusIcon size="sm" className="mr-2" />
              {t("rolesManagement.createRole")}
            </Button>
          )
        }
      />

      {/* Roles Grid */}
      {roles.length === 0 ? (
        <EmptyState
          icon={<ShieldIcon size="lg" />}
          title={t("rolesManagement.noRoles")}
          description={t("rolesManagement.noRolesDescription")}
          action={
            canManageRoles
              ? { label: t("rolesManagement.createRole"), onClick: onOpenCreateModal }
              : undefined
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* Add Card */}
          {canManageRoles && (
            <Button
              variant="ghost"
              onClick={onOpenCreateModal}
              className="flex h-auto min-h-[200px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-gray-500 transition-colors hover:border-[#a800b7] hover:bg-purple-50 hover:text-[#a800b7]"
            >
              <PlusIcon size="lg" className="mb-2" />
              <span className="text-sm font-medium">{t("rolesManagement.createNew")}</span>
            </Button>
          )}

          {/* Role Cards */}
          {roles.map((role) => (
            <CardContainer
              key={role.id}
              padding="md"
              shadow="sm"
              className="transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex items-start justify-between">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-lg text-lg font-bold text-white"
                  style={{ backgroundColor: role.color || "#6B7280" }}
                >
                  {role.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex items-center gap-1">
                  {role.isSystem && (
                    <Badge variant="info" size="sm">
                      {t("rolesManagement.systemRole")}
                    </Badge>
                  )}
                  {role.isDefault && (
                    <Badge variant="success" size="sm">
                      {t("rolesManagement.default")}
                    </Badge>
                  )}
                </div>
              </div>

              <Heading level={3} size="md">
                {role.name}
              </Heading>
              <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                {role.description || t("rolesManagement.noDescription")}
              </p>

              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                <UsersIcon size="sm" />
                <span>
                  {role.memberCount}{" "}
                  {role.memberCount === 1
                    ? t("rolesManagement.member")
                    : t("rolesManagement.members")}
                </span>
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <p className="text-xs text-gray-500">
                  {t("rolesManagement.created")} {formatDate(role.createdAt)}
                </p>
              </div>

              {canManageRoles && (
                <div className="mt-4 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenEditModal(role)}
                    className="flex-1"
                  >
                    <EditIcon size="sm" className="mr-1" />
                    {t("common.edit")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenDuplicateModal(role)}
                    title={t("rolesManagement.duplicate")}
                  >
                    <CopyIcon size="sm" />
                  </Button>
                  {!role.isSystem && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onOpenDeleteConfirm(role)}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      title={t("common.delete")}
                    >
                      <TrashIcon size="sm" />
                    </Button>
                  )}
                </div>
              )}
            </CardContainer>
          ))}
        </div>
      )}

      {/* Create Role Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={onCloseCreateModal}
        title={t("rolesManagement.createRole")}
        size="lg"
      >
        <Form onSubmit={onCreateRole} spacing="md">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label={t("rolesManagement.roleName")} required>
              <Input
                type="text"
                value={formName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder={t("rolesManagement.roleNamePlaceholder")}
                required
              />
            </FormField>
            <FormField label={t("rolesManagement.color")}>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((color) => (
                  <Button
                    key={color.value}
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onColorChange(color.value)}
                    className={`h-8 w-8 rounded-full border-2 p-0 transition-all ${
                      formColor === color.value
                        ? "border-gray-900 ring-2 ring-gray-300"
                        : "border-transparent hover:border-gray-300"
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.label}
                  />
                ))}
              </div>
            </FormField>
          </div>

          <FormField label={t("rolesManagement.description")}>
            <Textarea
              value={formDescription}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder={t("rolesManagement.descriptionPlaceholder")}
              className="min-h-[60px]"
            />
          </FormField>

          <FormField label="">
            <Label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={formIsDefault}
                onCheckedChange={(checked) => onIsDefaultChange(checked === true)}
              />
              <span>{t("rolesManagement.setAsDefault")}</span>
            </Label>
          </FormField>

          {/* Permissions Matrix */}
          <div className="mt-4">
            <Heading level={4} size="sm" className="mb-3">
              {t("rolesManagement.permissions")}
            </Heading>
            <div className="rounded-lg border border-gray-200">
              <Table className="min-w-full">
                <TableHeader className="bg-gray-50">
                  <TableRow hoverable={false}>
                    <TableHead className="text-xs font-medium tracking-wider text-gray-500 uppercase">
                      {t("rolesManagement.resource")}
                    </TableHead>
                    {permissionActions.map((action) => (
                      <TableHead
                        key={action.value}
                        align="center"
                        className="text-xs font-medium tracking-wider text-gray-500 uppercase"
                      >
                        {action.label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {permissionResources.map((resource) => (
                    <TableRow key={resource.value}>
                      <TableCell className="text-sm font-medium whitespace-nowrap text-gray-900">
                        {resource.label}
                      </TableCell>
                      {permissionActions.map((action) => (
                        <TableCell key={action.value} align="center">
                          <Checkbox
                            checked={hasPermission(resource.value, action.value)}
                            onCheckedChange={() => onPermissionToggle(resource.value, action.value)}
                          />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onCloseCreateModal}
              disabled={isSaving}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isSaving || !formName.trim()}>
              {isSaving ? t("common.saving") : t("rolesManagement.createRole")}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Edit Role Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={onCloseEditModal}
        title={t("rolesManagement.editRole")}
        size="lg"
      >
        <Form onSubmit={onUpdateRole} spacing="md">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label={t("rolesManagement.roleName")} required>
              <Input
                type="text"
                value={formName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder={t("rolesManagement.roleNamePlaceholder")}
                disabled={editingRole?.isSystem}
                required
              />
            </FormField>
            <FormField label={t("rolesManagement.color")}>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((color) => (
                  <Button
                    key={color.value}
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onColorChange(color.value)}
                    disabled={editingRole?.isSystem}
                    className={`h-8 w-8 rounded-full border-2 p-0 transition-all ${
                      formColor === color.value
                        ? "border-gray-900 ring-2 ring-gray-300"
                        : "border-transparent hover:border-gray-300"
                    } ${editingRole?.isSystem ? "cursor-not-allowed opacity-50" : ""}`}
                    style={{ backgroundColor: color.value }}
                    title={color.label}
                  />
                ))}
              </div>
            </FormField>
          </div>

          <FormField label={t("rolesManagement.description")}>
            <Textarea
              value={formDescription}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder={t("rolesManagement.descriptionPlaceholder")}
              disabled={editingRole?.isSystem}
              className="min-h-[60px]"
            />
          </FormField>

          <FormField label="">
            <Label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={formIsDefault}
                onCheckedChange={(checked) => onIsDefaultChange(checked === true)}
              />
              <span>{t("rolesManagement.setAsDefault")}</span>
            </Label>
          </FormField>

          {/* Permissions Matrix */}
          {!editingRole?.isSystem && (
            <div className="mt-4">
              <Heading level={4} size="sm" className="mb-3">
                {t("rolesManagement.permissions")}
              </Heading>
              <div className="rounded-lg border border-gray-200">
                <Table className="min-w-full">
                  <TableHeader className="bg-gray-50">
                    <TableRow hoverable={false}>
                      <TableHead className="text-xs font-medium tracking-wider text-gray-500 uppercase">
                        {t("rolesManagement.resource")}
                      </TableHead>
                      {permissionActions.map((action) => (
                        <TableHead
                          key={action.value}
                          align="center"
                          className="text-xs font-medium tracking-wider text-gray-500 uppercase"
                        >
                          {action.label}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {permissionResources.map((resource) => (
                      <TableRow key={resource.value}>
                        <TableCell className="text-sm font-medium whitespace-nowrap text-gray-900">
                          {resource.label}
                        </TableCell>
                        {permissionActions.map((action) => (
                          <TableCell key={action.value} align="center">
                            <Checkbox
                              checked={hasPermission(resource.value, action.value)}
                              onCheckedChange={() =>
                                onPermissionToggle(resource.value, action.value)
                              }
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {editingRole?.isSystem && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
              {t("rolesManagement.systemRoleWarning")}
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <ModalFooter>
            <Button type="button" variant="outline" onClick={onCloseEditModal} disabled={isSaving}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isSaving || !formName.trim()}>
              {isSaving ? t("common.saving") : t("common.save")}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={onCloseDeleteConfirm}
        title={t("rolesManagement.deleteRole")}
        size="sm"
      >
        <div className="py-4">
          <p className="text-gray-600">
            {t("rolesManagement.deleteConfirmation", { name: deletingRole?.name || "" })}
          </p>
          {deletingRole && deletingRole.memberCount > 0 && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
              {t("rolesManagement.deleteWithMembers", { count: deletingRole.memberCount })}
            </div>
          )}
        </div>

        <ModalFooter>
          <Button variant="outline" onClick={onCloseDeleteConfirm} disabled={isDeleting}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="warning"
            onClick={onDeleteRole}
            disabled={isDeleting || (deletingRole?.memberCount ?? 0) > 0}
          >
            {isDeleting ? t("common.deleting") : t("common.delete")}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Duplicate Modal */}
      <Modal
        isOpen={showDuplicateModal}
        onClose={onCloseDuplicateModal}
        title={t("rolesManagement.duplicateRole")}
        size="sm"
      >
        <Form onSubmit={onDuplicateRole} spacing="md">
          <FormField label={t("rolesManagement.newRoleName")} required>
            <Input
              type="text"
              value={duplicateName}
              onChange={(e) => onDuplicateNameChange(e.target.value)}
              placeholder={t("rolesManagement.newRoleNamePlaceholder")}
              required
            />
          </FormField>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onCloseDuplicateModal}
              disabled={isDuplicating}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isDuplicating || !duplicateName.trim()}>
              {isDuplicating ? t("common.duplicating") : t("rolesManagement.duplicate")}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  )
}
