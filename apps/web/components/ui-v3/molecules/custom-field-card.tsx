"use client"

import { useState } from "react"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import type { CustomFieldType } from "@crocova/types"

import { Button } from "@/components/ui-v3/atoms/button"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  DragHandleIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  TrashIcon,
} from "@/components/ui-v3/atoms/icons"
import { Input } from "@/components/ui-v3/atoms/input"
import { Label } from "@/components/ui-v3/atoms/label"
import { Switch } from "@/components/ui-v3/atoms/switch"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  CustomFieldErrors,
  CustomFieldFormState,
  CustomFieldOptionFormState,
} from "@/types/job-posting"

import { FieldOptionsEditor } from "./field-options-editor"

const fieldTypeIcons: Record<CustomFieldType, React.ReactNode> = {
  TEXT: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8" />
    </svg>
  ),
  TEXTAREA: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6h16M4 10h16M4 14h16M4 18h10"
      />
    </svg>
  ),
  NUMBER: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
      />
    </svg>
  ),
  DATE: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  ),
  CHECKBOX: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  RADIO: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <circle cx="12" cy="12" r="8" strokeWidth={2} />
      <circle cx="12" cy="12" r="4" fill="currentColor" />
    </svg>
  ),
  DROPDOWN: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 9l4-4 4 4m0 6l-4 4-4-4"
      />
    </svg>
  ),
}

interface CustomFieldCardProps {
  readonly field: CustomFieldFormState
  readonly onUpdate: (updates: Partial<CustomFieldFormState>) => void
  readonly onDelete: () => void
  readonly onAddOption: () => void
  readonly onUpdateOption: (optionId: string, updates: Partial<CustomFieldOptionFormState>) => void
  readonly onDeleteOption: (optionId: string) => void
  readonly onReorderOptions: (activeId: string, overId: string) => void
  readonly errors?: CustomFieldErrors
  readonly isDraggable?: boolean
}

export function CustomFieldCard({
  field,
  onUpdate,
  onDelete,
  onAddOption,
  onUpdateOption,
  onDeleteOption,
  onReorderOptions,
  errors,
  isDraggable = true,
}: CustomFieldCardProps) {
  const t = useTranslations()
  const [isExpanded, setIsExpanded] = useState(true)

  const fieldTypeLabels: Record<CustomFieldType, string> = {
    TEXT: t("jobPostings.fieldTypes.text"),
    TEXTAREA: t("jobPostings.fieldTypes.textarea"),
    NUMBER: t("jobPostings.fieldTypes.number"),
    DATE: t("jobPostings.fieldTypes.date"),
    CHECKBOX: t("jobPostings.fieldTypes.checkbox"),
    RADIO: t("jobPostings.fieldTypes.radio"),
    DROPDOWN: t("jobPostings.fieldTypes.dropdown"),
  }

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
    disabled: !isDraggable,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const hasOptions = field.type === "RADIO" || field.type === "DROPDOWN"

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-sm border bg-white transition-all",
        isDragging ? "border-purple-300 opacity-90 shadow-lg" : "border-gray-200",
        errors?.label && "border-red-300"
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3">
        {isDraggable && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="cursor-grab touch-none p-0 text-gray-400 hover:text-gray-600"
            {...attributes}
            {...listeners}
          >
            <DragHandleIcon size="sm" />
          </Button>
        )}

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="text-gray-500">{fieldTypeIcons[field.type]}</span>
          <span className="truncate font-medium text-gray-900">
            {field.label || t("jobPostings.form.untitledField")}
          </span>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-400">
            {fieldTypeLabels[field.type]}
          </span>
          {field.required && (
            <span className="text-xs font-medium text-purple-600">
              {t("jobPostings.form.required")}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label={isExpanded ? "Collapse field settings" : "Expand field settings"}
          >
            {isExpanded ? <ChevronUpIcon size="sm" /> : <ChevronDownIcon size="sm" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
            aria-label={t("jobPostings.form.deleteField")}
          >
            <TrashIcon size="sm" />
          </Button>
        </div>
      </div>

      {/* Content */}
      {isExpanded && (
        <div className="space-y-4 p-4">
          {/* Type Hint */}
          <p className="text-[11px] text-gray-400">
            {t(`jobPostings.fieldTypeHints.${field.type.toLowerCase()}`)}
          </p>

          {/* Label Field */}
          <div className="space-y-2">
            <Label>
              {t("jobPostings.form.fieldLabel")}
              <span className="ml-1 text-red-600">*</span>
            </Label>
            <Input
              value={field.label}
              onChange={(e) => onUpdate({ label: e.target.value })}
              placeholder={t("jobPostings.form.fieldLabelPlaceholder")}
              error={!!errors?.label}
            />
            {errors?.label && <span className="text-xs text-red-600">{errors.label}</span>}
          </div>

          {/* Placeholder Field (for TEXT and TEXTAREA) */}
          {(field.type === "TEXT" || field.type === "TEXTAREA") && (
            <div className="space-y-1">
              <Label>{t("jobPostings.form.placeholderText")}</Label>
              <Input
                value={field.placeholder}
                onChange={(e) => onUpdate({ placeholder: e.target.value })}
                placeholder={t("jobPostings.form.placeholderTextPlaceholder")}
              />
              <p className="text-[11px] text-gray-400">{t("jobPostings.placeholderHint")}</p>
            </div>
          )}

          {/* Options (for RADIO and DROPDOWN) */}
          {hasOptions && (
            <div className="space-y-2">
              <Label>
                {t("jobPostings.form.options")}
                <span className="ml-1 text-red-600">*</span>
              </Label>
              <FieldOptionsEditor
                options={field.options}
                onAddOption={onAddOption}
                onUpdateOption={onUpdateOption}
                onDeleteOption={onDeleteOption}
                onReorderOptions={onReorderOptions}
              />
              {errors?.options && <span className="text-xs text-red-600">{errors.options}</span>}
            </div>
          )}

          {/* Required Toggle */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-2">
            <div className="flex flex-col">
              <Label className="cursor-pointer">{t("jobPostings.form.requiredField")}</Label>
              <span className="text-xs text-gray-500">
                {t("jobPostings.form.requiredFieldHelper")}
              </span>
            </div>
            <Switch
              checked={field.required}
              onChange={(checked) => onUpdate({ required: checked })}
              size="sm"
            />
          </div>
        </div>
      )}
    </div>
  )
}

// Sortable version for fixed fields with drag & drop
interface SortableFixedFieldCardProps {
  readonly id: string
  readonly label: string
  readonly type: string
  readonly enabled: boolean
  readonly required: boolean
  readonly onRequiredChange: (required: boolean) => void
  readonly canToggleEnabled?: boolean
  readonly lockedVisible?: boolean
  readonly onEnabledChange?: (enabled: boolean) => void
}

export function SortableFixedFieldCard({
  id,
  label,
  type,
  enabled,
  required,
  onRequiredChange,
  canToggleEnabled = false,
  lockedVisible = false,
  onEnabledChange,
}: SortableFixedFieldCardProps) {
  const t = useTranslations()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-3 rounded-sm border bg-gray-50 px-4 py-3 transition-all",
        isDragging ? "border-purple-300 opacity-90 shadow-lg" : "border-gray-200"
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="cursor-grab touch-none p-0 text-gray-400 hover:text-gray-600"
        {...attributes}
        {...listeners}
      >
        <DragHandleIcon size="sm" />
      </Button>

      <div className="text-gray-400">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8" />
        </svg>
      </div>

      <div className="flex-1">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-400">
          {type}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {canToggleEnabled &&
          (lockedVisible ? (
            <div
              className="cursor-not-allowed rounded-sm p-1.5 text-purple-400"
              title={t("jobPostings.form.phoneLockedForFastTrack")}
            >
              <LockIcon size="sm" />
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onEnabledChange?.(!enabled)}
              className={cn(
                "rounded-sm p-1.5 transition-colors",
                enabled
                  ? "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                  : "text-gray-300 hover:bg-gray-100 hover:text-gray-500"
              )}
              aria-label={enabled ? "Hide field" : "Show field"}
            >
              {enabled ? <EyeIcon size="sm" /> : <EyeOffIcon size="sm" />}
            </Button>
          ))}
        <span className="text-xs text-gray-500">{t("jobPostings.form.required")}</span>
        <Switch
          checked={required}
          onChange={onRequiredChange}
          size="sm"
          disabled={!enabled || lockedVisible}
        />
      </div>
    </div>
  )
}
