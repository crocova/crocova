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
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { Button } from "@/components/ui-v3/atoms/button"
import { DragHandleIcon, PlusIcon, TrashIcon } from "@/components/ui-v3/atoms/icons"
import { Input } from "@/components/ui-v3/atoms/input"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { CustomFieldOptionFormState } from "@/types/job-posting"

interface SortableOptionProps {
  readonly option: CustomFieldOptionFormState
  readonly onUpdate: (updates: Partial<CustomFieldOptionFormState>) => void
  readonly onDelete: () => void
  readonly canDelete: boolean
  readonly placeholder: string
}

function SortableOption({
  option,
  onUpdate,
  onDelete,
  canDelete,
  placeholder,
}: SortableOptionProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: option.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("flex items-center gap-2", isDragging && "opacity-50")}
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

      <Input
        value={option.label}
        onChange={(e) => {
          const label = e.target.value
          // Auto-generate value from label if value is empty or matches old label pattern
          const value = label
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9-]/g, "")
          onUpdate({ label, value })
        }}
        placeholder={placeholder}
        className="h-10 flex-1"
      />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onDelete}
        disabled={!canDelete}
        className={cn(
          "rounded-lg p-2 transition-colors",
          canDelete
            ? "text-gray-400 hover:bg-red-50 hover:text-red-600"
            : "cursor-not-allowed text-gray-200"
        )}
      >
        <TrashIcon size="sm" />
      </Button>
    </div>
  )
}

interface FieldOptionsEditorProps {
  readonly options: CustomFieldOptionFormState[]
  readonly onAddOption: () => void
  readonly onUpdateOption: (optionId: string, updates: Partial<CustomFieldOptionFormState>) => void
  readonly onDeleteOption: (optionId: string) => void
  readonly onReorderOptions: (activeId: string, overId: string) => void
}

export function FieldOptionsEditor({
  options,
  onAddOption,
  onUpdateOption,
  onDeleteOption,
  onReorderOptions,
}: FieldOptionsEditorProps) {
  const t = useTranslations()
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      onReorderOptions(active.id as string, over.id as string)
    }
  }

  const canDelete = options.length > 1

  return (
    <div className="space-y-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={options.map((o) => o.id)} strategy={verticalListSortingStrategy}>
          {options.map((option) => (
            <SortableOption
              key={option.id}
              option={option}
              onUpdate={(updates) => onUpdateOption(option.id, updates)}
              onDelete={() => onDeleteOption(option.id)}
              canDelete={canDelete}
              placeholder={t("jobPostings.form.optionPlaceholder")}
            />
          ))}
        </SortableContext>
      </DndContext>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onAddOption}
        className="text-purple-600 hover:text-purple-700"
      >
        <PlusIcon size="sm" className="mr-1" />
        {t("jobPostings.form.addOption")}
      </Button>
    </div>
  )
}
