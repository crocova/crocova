"use client"

import { useState } from "react"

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
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { CustomFieldType } from "@crocova/types"

import { Button } from "@/components/ui-v3/atoms/button"
import { Dropdown } from "@/components/ui-v3/atoms/dropdown"
import { Heading } from "@/components/ui-v3/atoms/heading"
import {
  DownloadIcon,
  GripVerticalIcon,
  HelpCircleIcon,
  LayersIcon,
  TrashIcon,
} from "@/components/ui-v3/atoms/icons"
import { Label } from "@/components/ui-v3/atoms/label"
import {
  CustomFieldCard,
  SortableFixedFieldCard,
} from "@/components/ui-v3/molecules/custom-field-card"
import { CustomFieldsHelpModal } from "@/components/ui-v3/organisms/custom-fields-help/custom-fields-help-modal"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  CustomFieldErrors,
  CustomFieldFormState,
  CustomFieldOptionFormState,
  FixedFieldKey,
  JobPostingFormState,
  QuestionGroupReferenceFormState,
  SortableFormItem,
} from "@/types/job-posting"
import { isCustomFieldItem } from "@/types/job-posting"

interface CustomFieldsSectionProps {
  readonly fixedFields: JobPostingFormState["fixedFields"]
  readonly fixedFieldsOrder: FixedFieldKey[]
  readonly sortableItems: SortableFormItem[]
  readonly fastTrack?: boolean
  readonly onFixedFieldChange: (
    field: FixedFieldKey,
    updates: { enabled?: boolean; required?: boolean }
  ) => void
  readonly onReorderFixedFields: (activeId: string, overId: string) => void
  readonly onAddField: (fieldType: CustomFieldType) => void
  readonly onUpdateField: (id: string, updates: Partial<CustomFieldFormState>) => void
  readonly onDeleteItem: (id: string) => void
  readonly onReorderItems: (activeId: string, overId: string) => void
  readonly onAddOption: (fieldId: string) => void
  readonly onUpdateOption: (
    fieldId: string,
    optionId: string,
    updates: Partial<CustomFieldOptionFormState>
  ) => void
  readonly onDeleteOption: (fieldId: string, optionId: string) => void
  readonly onReorderOptions: (fieldId: string, activeId: string, overId: string) => void
  readonly onOpenQuestionPicker?: () => void
  readonly errors?: Record<string, CustomFieldErrors>
}

export function CustomFieldsSection({
  fixedFields,
  fixedFieldsOrder,
  sortableItems,
  fastTrack,
  onFixedFieldChange,
  onReorderFixedFields,
  onAddField,
  onUpdateField,
  onDeleteItem,
  onReorderItems,
  onAddOption,
  onUpdateOption,
  onDeleteOption,
  onReorderOptions,
  onOpenQuestionPicker,
  errors,
}: CustomFieldsSectionProps) {
  const t = useTranslations()
  const [showHelpModal, setShowHelpModal] = useState(false)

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

  const handleSortableItemsDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      onReorderItems(active.id as string, over.id as string)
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

  // Render unified sortable items content
  function renderSortableItemsContent() {
    // Show empty state if no items
    if (sortableItems.length === 0) {
      return (
        <div className="rounded-sm border-2 border-dashed border-gray-200 py-8 text-center">
          <p className="text-sm text-gray-500">{t("jobPostings.form.noCustomFields")}</p>
          <p className="mt-1 text-xs text-gray-400">{t("jobPostings.form.noCustomFieldsHelper")}</p>
        </div>
      )
    }

    // Unified DndContext for all sortable items (custom fields + question group references)
    return (
      <DndContext
        id="sortable-form-items-dnd"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleSortableItemsDragEnd}
      >
        <SortableContext
          items={sortableItems.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {sortableItems.map((item) =>
              isCustomFieldItem(item) ? (
                <CustomFieldCard
                  key={item.id}
                  field={item.data}
                  onUpdate={(updates) => onUpdateField(item.id, updates)}
                  onDelete={() => onDeleteItem(item.id)}
                  onAddOption={() => onAddOption(item.id)}
                  onUpdateOption={(optionId, updates) => onUpdateOption(item.id, optionId, updates)}
                  onDeleteOption={(optionId) => onDeleteOption(item.id, optionId)}
                  onReorderOptions={(activeId, overId) =>
                    onReorderOptions(item.id, activeId, overId)
                  }
                  errors={errors?.[item.id]}
                />
              ) : (
                <SortableQuestionGroupRefCard
                  key={item.id}
                  reference={item.data}
                  onRemove={() => onDeleteItem(item.id)}
                />
              )
            )}
          </div>
        </SortableContext>
      </DndContext>
    )
  }

  return (
    <div className="space-y-5 px-6 py-6">
      <div className="flex items-start justify-between">
        <div>
          <Heading level={2} size="md" className="text-gray-900">
            {t("jobPostings.form.customFields")}
          </Heading>
          <p className="mt-1 text-sm text-gray-500">{t("jobPostings.form.customFieldsSubtitle")}</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowHelpModal(true)}
          className="text-gray-400 hover:text-gray-600"
        >
          <HelpCircleIcon size="sm" />
        </Button>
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
          id="fixed-fields-dnd"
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

      {/* Custom Fields + Question Group References (Unified) */}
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

          <div className="flex items-center gap-2">
            {onOpenQuestionPicker && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenQuestionPicker}
                className="border-purple-300 font-normal text-purple-700 hover:border-purple-400 hover:bg-purple-50"
              >
                <DownloadIcon size="xs" className="mr-1.5" />
                {t("jobPostings.form.importQuestions")}
              </Button>
            )}
            <Dropdown
              options={fieldTypeOptions.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              value=""
              onChange={(value) => handleAddField(value as CustomFieldType)}
              placeholder={`+ ${t("jobPostings.form.addField")}`}
              size="sm"
              className="[&>button]:border-purple-300 [&>button]:font-normal [&>button]:text-purple-700 [&>button]:hover:border-purple-400 [&>button]:hover:bg-purple-50"
            />
          </div>
        </div>

        {/* Unified Sortable Items */}
        {renderSortableItemsContent()}
      </div>

      {/* Help Modal */}
      <CustomFieldsHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  )
}

// =============================================================================
// Sortable Question Group Reference Card
// =============================================================================

interface SortableQuestionGroupRefCardProps {
  readonly reference: QuestionGroupReferenceFormState
  readonly onRemove: () => void
}

function SortableQuestionGroupRefCard({ reference, onRemove }: SortableQuestionGroupRefCardProps) {
  const t = useTranslations()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: reference.id,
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
        "flex items-center gap-3 rounded-sm border border-purple-200 bg-purple-50 p-3",
        isDragging && "z-50 opacity-90 shadow-lg"
      )}
    >
      {/* Drag Handle */}
      <Button
        type="button"
        variant="ghost"
        className="h-auto cursor-grab touch-none p-0 text-purple-400 hover:bg-transparent hover:text-purple-600 active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVerticalIcon size="sm" />
      </Button>

      <LayersIcon size="sm" className="text-purple-500" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-purple-900">{reference.questionGroupName}</span>
          <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700">
            {t("jobQuestions.questionsCount", { count: reference.questionCount })}
          </span>
        </div>
        {reference.questionGroupDescription && (
          <p className="mt-0.5 truncate text-sm text-purple-600">
            {reference.questionGroupDescription}
          </p>
        )}
        <p className="mt-1 text-xs text-purple-500">{t("jobPostings.form.referenceAutoUpdate")}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onRemove}
        className="text-purple-400 hover:text-purple-600"
      >
        <TrashIcon size="xs" />
      </Button>
    </div>
  )
}
