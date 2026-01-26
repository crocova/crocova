"use client"

import { useRef, useState } from "react"

import { motion } from "framer-motion"

import { PERMISSION_GROUPS } from "@/lib/constants/permission-groups"
import { useTranslations } from "@/lib/i18n"
import type { PermissionLevel, PermissionResourceInfo, ResourcePermission } from "@/types/role"

import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import { HelpCircleIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Radio } from "../atoms/radio"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../atoms/table"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { FormField } from "../molecules/form-field"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { EditorHeader } from "../organisms/editor-header"
import { RolesHelpModal } from "../organisms/roles-help"

// Colors for role color picker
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

// Permission levels for the simplified UI
const PERMISSION_LEVELS: { value: PermissionLevel; labelKey: string }[] = [
  { value: "NONE", labelKey: "rolesManagement.permissionLevels.none" },
  { value: "VIEWER", labelKey: "rolesManagement.permissionLevels.viewer" },
  { value: "MANAGER", labelKey: "rolesManagement.permissionLevels.manager" },
]

// Form state type
export interface RoleFormState {
  readonly name: string
  readonly description: string
  readonly color: string
  readonly resourcePermissions: ResourcePermission[]
}

// Form errors type
export interface RoleFormErrors {
  name?: string
  permissions?: string
}

// Props for the template
interface RoleFormTemplateProps {
  readonly mode: "create" | "edit"
  readonly roleId?: string
  readonly isSystemRole?: boolean
  readonly formState: RoleFormState
  readonly errors: RoleFormErrors
  readonly permissionResources: PermissionResourceInfo[]
  readonly isLoading: boolean
  readonly isSaving: boolean
  readonly isDirty?: boolean
  readonly onFieldChange: <K extends keyof RoleFormState>(field: K, value: RoleFormState[K]) => void
  readonly onPermissionLevelChange: (resource: string, level: PermissionLevel) => void
  readonly onSubmit: (e: React.FormEvent) => void
  readonly onCancel: () => void
}

export function RoleFormTemplate({
  mode,
  isSystemRole = false,
  formState,
  errors,
  permissionResources,
  isLoading,
  isSaving,
  isDirty,
  onFieldChange,
  onPermissionLevelChange,
  onSubmit,
  onCancel,
}: RoleFormTemplateProps) {
  const t = useTranslations()
  const formRef = useRef<HTMLFormElement>(null)
  const [showHelpModal, setShowHelpModal] = useState(false)

  const isCreateMode = mode === "create"
  const title = isCreateMode ? t("rolesManagement.createRole") : t("rolesManagement.editRole")
  const subtitle = isCreateMode
    ? t("rolesManagement.createRoleSubtitle")
    : t("rolesManagement.editRoleSubtitle")

  // Handle save from header
  const handleHeaderSave = () => {
    formRef.current?.requestSubmit()
  }

  // Get submit button text
  function getSubmitButtonText() {
    if (isSaving) return t("common.saving")
    if (isCreateMode) return t("rolesManagement.createRole")
    return isDirty ? t("common.saveChanges") : t("common.saved")
  }

  // Check if save should be disabled
  const isSaveDisabled =
    isLoading ||
    isSaving ||
    !formState.name.trim() ||
    isDirty === false ||
    (isSystemRole && !isCreateMode)

  // Get the permission level for a resource
  function getPermissionLevel(resource: string): PermissionLevel {
    const permission = formState.resourcePermissions.find((p) => p.resource === resource)
    return permission?.level ?? "NONE"
  }

  // Render loading state for permissions
  function renderPermissionsLoading() {
    return (
      <div className="space-y-3">
        <SkeletonBox className="h-10 w-full rounded" />
        <SkeletonBox className="h-10 w-full rounded" />
        <SkeletonBox className="h-10 w-full rounded" />
      </div>
    )
  }

  // Render permission table with None/Viewer/Manager radio buttons, grouped by category
  function renderPermissionsTable() {
    if (isLoading) {
      return renderPermissionsLoading()
    }

    // Create a map of resources for quick lookup
    const resourceMap = new Map(permissionResources.map((r) => [r.value, r]))

    // Build flat list of rows with group headers interspersed
    const rows: Array<
      | { type: "header"; groupId: string; labelKey: string }
      | { type: "resource"; resource: PermissionResourceInfo }
    > = []

    for (const group of PERMISSION_GROUPS) {
      // Filter to only include resources that exist in permissionResources
      const groupResources = group.resources
        .map((r) => resourceMap.get(r))
        .filter((r): r is PermissionResourceInfo => r !== undefined)

      // Skip empty groups
      if (groupResources.length === 0) continue

      // Add group header
      rows.push({ type: "header", groupId: group.id, labelKey: group.labelKey })

      // Add resource rows
      for (const resource of groupResources) {
        rows.push({ type: "resource", resource })
      }
    }

    return (
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <Table>
          <TableHeader>
            <TableRow hoverable={false} className="bg-gray-50">
              <TableHead className="min-w-[200px] border-r border-gray-200">
                {t("rolesManagement.resource")}
              </TableHead>
              {PERMISSION_LEVELS.map((level) => (
                <TableHead key={level.value} align="center" className="w-24">
                  <span className="text-xs">{t(level.labelKey)}</span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              if (row.type === "header") {
                return (
                  <TableRow key={`group-${row.groupId}`} hoverable={false}>
                    <TableCell
                      colSpan={1 + PERMISSION_LEVELS.length}
                      className="bg-gray-100 px-4 py-2"
                    >
                      <span className="text-xs font-semibold tracking-wider text-gray-600 uppercase">
                        {t(row.labelKey)}
                      </span>
                    </TableCell>
                  </TableRow>
                )
              }

              const { resource } = row
              const currentLevel = getPermissionLevel(resource.value)
              return (
                <TableRow key={resource.value} hoverable={false}>
                  <TableCell className="border-r border-gray-200">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{resource.label}</p>
                      <p className="text-xs text-gray-500">{resource.description}</p>
                    </div>
                  </TableCell>
                  {PERMISSION_LEVELS.map((level) => (
                    <TableCell key={level.value} align="center" className="py-2">
                      <Radio
                        checked={currentLevel === level.value}
                        onCheckedChange={() => onPermissionLevelChange(resource.value, level.value)}
                        disabled={isSystemRole || isSaving}
                        name={`permission-${resource.value}`}
                        aria-label={`${t(level.labelKey)} ${resource.label}`}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-48px)] flex-col overflow-hidden bg-gray-50">
      {/* Header */}
      <EditorHeader
        title={title}
        subtitle={subtitle}
        onBack={onCancel}
        cancelAction={{
          label: t("common.cancel"),
          variant: "outline",
          onClick: onCancel,
          disabled: isSaving,
        }}
        dangerAction={
          isSystemRole
            ? {
                label: t("rolesManagement.systemRoleWarning"),
                onClick: () => {},
                disabled: true,
                variant: "outline",
                className: "cursor-default border-amber-300 bg-amber-50 text-amber-700 opacity-100",
              }
            : undefined
        }
        saveAction={
          isSystemRole
            ? undefined
            : {
                label: getSubmitButtonText(),
                variant: "default",
                onClick: handleHeaderSave,
                disabled: isSaveDisabled,
                isLoading: isSaving,
                loadingLabel: t("common.saving"),
              }
        }
      />

      {/* Scrollable Content */}
      <motion.div
        className="flex-1 overflow-y-auto p-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
      >
        <CardContainer padding="lg" shadow="sm" className="max-w-3xl">
          <Form ref={formRef} onSubmit={onSubmit} spacing="lg">
            {/* Section: Role Information */}
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                <div>
                  <Heading level={3} size="sm" className="text-gray-900">
                    {t("rolesManagement.roleInformation")}
                  </Heading>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {t("rolesManagement.roleInformationHint")}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHelpModal(true)}
                  className="gap-1.5 text-gray-400 hover:text-gray-600"
                >
                  <HelpCircleIcon size="sm" />
                  <span>{t("common.help")}</span>
                </Button>
              </div>

              {/* Name and Color row */}
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  label={t("rolesManagement.roleName")}
                  required
                  error={errors.name}
                  hint={t("rolesManagement.roleNameHint")}
                >
                  {isLoading ? (
                    <SkeletonBox className="h-10 w-full rounded" />
                  ) : (
                    <Input
                      type="text"
                      value={formState.name}
                      onChange={(e) => onFieldChange("name", e.target.value)}
                      placeholder={t("rolesManagement.roleNamePlaceholder")}
                      error={!!errors.name}
                      disabled={isSystemRole || isSaving}
                      maxLength={100}
                    />
                  )}
                </FormField>

                <FormField label={t("rolesManagement.color")} hint={t("rolesManagement.colorHint")}>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((color) => (
                      <Button
                        key={color.value}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onFieldChange("color", color.value)}
                        disabled={isSystemRole || isSaving || isLoading}
                        className={`h-8 w-8 rounded-full border-2 p-0 transition-all ${
                          formState.color === color.value
                            ? "border-gray-900 ring-2 ring-gray-300"
                            : "border-transparent hover:border-gray-300"
                        } ${isSystemRole || isSaving || isLoading ? "cursor-not-allowed opacity-50" : ""}`}
                        style={{ backgroundColor: color.value }}
                        title={color.label}
                      />
                    ))}
                  </div>
                </FormField>
              </div>

              {/* Description */}
              <FormField
                label={t("rolesManagement.description")}
                hint={t("rolesManagement.descriptionHint")}
              >
                {isLoading ? (
                  <SkeletonBox className="h-20 w-full rounded" />
                ) : (
                  <Textarea
                    value={formState.description}
                    onChange={(e) => onFieldChange("description", e.target.value)}
                    placeholder={t("rolesManagement.descriptionPlaceholder")}
                    disabled={isSystemRole || isSaving}
                    className="min-h-[80px]"
                  />
                )}
              </FormField>
            </div>

            {/* Section: Permissions */}
            <div className="space-y-4 border-t border-gray-100 pt-6">
              <div className="border-b border-gray-100 pb-3">
                <Heading level={3} size="sm" className="text-gray-900">
                  {t("rolesManagement.permissions")}
                </Heading>
                <p className="mt-0.5 text-xs text-gray-500">
                  {t("rolesManagement.permissionsHint")}
                </p>
              </div>

              {errors.permissions && <p className="text-sm text-red-600">{errors.permissions}</p>}

              {renderPermissionsTable()}
            </div>
          </Form>
        </CardContainer>
      </motion.div>

      <RolesHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  )
}
