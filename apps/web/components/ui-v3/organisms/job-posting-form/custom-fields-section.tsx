"use client"

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"

import { CustomFieldType } from "@crocova/types"

import { Dropdown } from "@/components/ui-v3/atoms/dropdown"
import { Heading } from "@/components/ui-v3/atoms/heading"
import { Label } from "@/components/ui-v3/atoms/label"
import {
  CustomFieldCard,
  SortableFixedFieldCard,
} from "@/components/ui-v3/molecules/custom-field-card"
import { useTranslations } from "@/lib/i18n"
import type {
  CustomFieldErrors,
  CustomFieldFormState,
  CustomFieldOptionFormState,
  FixedFieldKey,
  JobPostingFormState,
} from "@/types/job-posting"

interface CustomFieldsSectionProps {
  readonly fixedFields: JobPostingFormState["fixedFields"]
  readonly fixedFieldsOrder: FixedFieldKey[]
  readonly customFields: CustomFieldFormState[]
  readonly fastTrack?: boolean
  readonly onFixedFieldChange: (
    field: FixedFieldKey,
    updates: { enabled?: boolean; required?: boolean }
  ) => void
  readonly onReorderFixedFields: (activeId: string, overId: string) => void
  readonly onAddField: (fieldType: CustomFieldType) => void
  readonly onUpdateField: (id: string, updates: Partial<CustomFieldFormState>) => void
  readonly onDeleteField: (id: string) => void
  readonly onReorderFields: (activeId: string, overId: string) => void
  readonly onAddOption: (fieldId: string) => void
  readonly onUpdateOption: (
    fieldId: string,
    optionId: string,
    updates: Partial<CustomFieldOptionFormState>
  ) => void
  readonly onDeleteOption: (fieldId: string, optionId: string) => void
  readonly onReorderOptions: (fieldId: string, activeId: string, overId: string) => void
  readonly errors?: Record<string, CustomFieldErrors>
}

export function CustomFieldsSection({
  fixedFields,
  fixedFieldsOrder,
  customFields,
  fastTrack,
  onFixedFieldChange,
  onReorderFixedFields,
  onAddField,
  onUpdateField,
  onDeleteField,
  onReorderFields,
  onAddOption,
  onUpdateOption,
  onDeleteOption,
  onReorderOptions,
  errors,
}: CustomFieldsSectionProps) {
  const t = useTranslations()

  const fieldTypeOptions = [
    { value: "TEXT", label: t("jobPostings.fieldTypes.text") },
    { value: "TEXTAREA", label: t("jobPostings.fieldTypes.textarea") },
    { value: "RADIO", label: t("jobPostings.fieldTypes.radio") },
    { value: "DROPDOWN", label: t("jobPostings.fieldTypes.dropdown") },
  ]

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleFixedFieldsDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      onReorderFixedFields(active.id as string, over.id as string)
    }
  }

  const handleCustomFieldsDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      onReorderFields(active.id as string, over.id as string)
    }
  }

  const handleAddField = (type: CustomFieldType) => {
    onAddField(type)
  }

  const fixedFieldLabels: Record<FixedFieldKey, { label: string; type: string }> = {
    name: { label: t("jobPostings.form.fullName"), type: t("jobPostings.form.typeText") },
    email: { label: t("jobPostings.form.emailAddress"), type: t("jobPostings.form.typeEmail") },
    cv: { label: t("jobPostings.form.resumeCV"), type: t("jobPostings.form.typeFile") },
    phone: { label: t("jobPostings.form.phone"), type: t("jobPostings.form.typePhone") },
  }

  return (
    <div className="space-y-5 px-6 py-6">
      <div>
        <Heading level={2} size="md" className="text-gray-900">
          {t("jobPostings.form.customFields")}
        </Heading>
        <p className="mt-1 text-sm text-gray-500">{t("jobPostings.form.customFieldsSubtitle")}</p>
      </div>

      {/* Fixed Fields */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-700">
          {t("jobPostings.form.fixedFields")}
        </Label>
        <p className="-mt-1 mb-3 text-xs text-gray-500">
          {t("jobPostings.form.fixedFieldsHelper")}
        </p>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleFixedFieldsDragEnd}
        >
          <SortableContext items={fixedFieldsOrder} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {fixedFieldsOrder.map((fieldKey) => (
                <SortableFixedFieldCard
                  key={fieldKey}
                  id={fieldKey}
                  label={fixedFieldLabels[fieldKey].label}
                  type={fixedFieldLabels[fieldKey].type}
                  enabled={fixedFields[fieldKey].enabled}
                  required={fixedFields[fieldKey].required}
                  onRequiredChange={(required) => onFixedFieldChange(fieldKey, { required })}
                  canToggleEnabled={fieldKey === "phone"}
                  lockedVisible={fieldKey === "phone" && fastTrack}
                  onEnabledChange={(enabled) => onFixedFieldChange(fieldKey, { enabled })}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-100" />

      {/* Custom Fields */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm font-medium text-gray-700">
              {t("jobPostings.form.customFieldsLabel")}
            </Label>
            <p className="mt-0.5 text-xs text-gray-500">
              {t("jobPostings.form.customFieldsDescription")}
            </p>
          </div>

          <Dropdown
            options={fieldTypeOptions.map((opt) => ({
              value: opt.value,
              label: opt.label,
            }))}
            value=""
            onChange={(value) => handleAddField(value as CustomFieldType)}
            placeholder={`+ ${t("jobPostings.form.addField")}`}
            size="sm"
            className="[&>button]:border-purple-200 [&>button]:text-purple-600 [&>button]:hover:border-purple-300 [&>button]:hover:bg-purple-50"
          />
        </div>

        {customFields.length === 0 ? (
          <div className="rounded-sm border-2 border-dashed border-gray-200 py-8 text-center">
            <p className="text-sm text-gray-500">{t("jobPostings.form.noCustomFields")}</p>
            <p className="mt-1 text-xs text-gray-400">
              {t("jobPostings.form.noCustomFieldsHelper")}
            </p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleCustomFieldsDragEnd}
          >
            <SortableContext
              items={customFields.map((f) => f.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {customFields.map((field) => (
                  <CustomFieldCard
                    key={field.id}
                    field={field}
                    onUpdate={(updates) => onUpdateField(field.id, updates)}
                    onDelete={() => onDeleteField(field.id)}
                    onAddOption={() => onAddOption(field.id)}
                    onUpdateOption={(optionId, updates) =>
                      onUpdateOption(field.id, optionId, updates)
                    }
                    onDeleteOption={(optionId) => onDeleteOption(field.id, optionId)}
                    onReorderOptions={(activeId, overId) =>
                      onReorderOptions(field.id, activeId, overId)
                    }
                    errors={errors?.[field.id]}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  )
}
