"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { closestCenter, DndContext, type DragEndEvent } from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { Button } from "@/components/ui-v3/atoms/button"
import { DragHandleIcon, PlusIcon, TrashIcon } from "@/components/ui-v3/atoms/icons"
import { Input } from "@/components/ui-v3/atoms/input"
import { useDebouncedCallback } from "@/hooks/use-debounce"
import { useTranslations } from "@/lib/i18n"
import { getPerkIconList, PerkIcon } from "@/lib/perk-icons"
import { cn } from "@/lib/utils"

import { SectionWrapper } from "./section-wrapper"

interface Perk {
  id: string
  icon: string
  title: string
  description?: string
  order: number
}

interface PerksSectionProps {
  readonly perks: Perk[]
  readonly onAdd: (data: { icon: string; title: string; description?: string }) => Promise<void>
  readonly onUpdate: (
    id: string,
    data: { icon?: string; title?: string; description?: string }
  ) => Promise<void>
  readonly onDelete: (id: string) => Promise<void>
  readonly onReorder: (perks: Perk[]) => Promise<void>
  readonly disabled?: boolean
  readonly inline?: boolean
}

// SVG Icon Picker with fixed positioning (portal)
function IconPicker({
  value,
  onChange,
  disabled,
}: {
  readonly value: string
  readonly onChange: (icon: string) => void
  readonly disabled?: boolean
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const iconList = getPerkIconList()

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setPosition({
        top: rect.bottom + 4,
        left: rect.left,
      })
    }
  }, [isOpen])

  return (
    <>
      {/* Selected Icon Button */}
      {/* eslint-disable-next-line crocova/no-html-in-compositions -- Custom icon picker toggle button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          "flex h-9 w-12 flex-shrink-0 items-center justify-center rounded-sm border border-gray-200 bg-white transition-colors focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none",
          !disabled && "hover:border-gray-300 hover:bg-gray-50",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <PerkIcon name={value} className="h-5 w-5 text-gray-600" />
      </button>

      {/* Icon Grid Dropdown (Portal) */}
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            {/* Backdrop */}
            <div className="fixed inset-0 z-50" onClick={() => setIsOpen(false)} />

            {/* Dropdown */}
            <div
              className="fixed z-50 rounded-sm border border-gray-200 bg-white p-2 shadow-lg"
              style={{ top: position.top, left: position.left }}
            >
              <div className="grid grid-cols-7 gap-1">
                {iconList.map(({ name, label }) => (
                  /* eslint-disable-next-line crocova/no-html-in-compositions -- Custom icon grid picker */
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      onChange(name)
                      setIsOpen(false)
                    }}
                    title={label}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-sm transition-colors focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none",
                      value === name
                        ? "bg-purple-100 text-purple-700"
                        : "text-gray-600 hover:bg-gray-100"
                    )}
                  >
                    <PerkIcon name={name} className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
          </>,
          document.body
        )}
    </>
  )
}

// Sortable perk item for drag-and-drop
function SortablePerkItem({
  perk,
  localTitle,
  onTitleChange,
  onIconChange,
  onDelete,
  disabled,
  isDeleting,
}: {
  readonly perk: Perk
  readonly localTitle: string
  readonly onTitleChange: (title: string) => void
  readonly onIconChange: (icon: string) => void
  readonly onDelete: () => void
  readonly disabled?: boolean
  readonly isDeleting: boolean
}) {
  const t = useTranslations()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: perk.id,
    disabled,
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
        "flex items-center gap-2 rounded-sm border border-gray-200 bg-gray-50 p-2",
        isDragging && "border-purple-300 opacity-50 shadow-lg"
      )}
    >
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "h-9 w-9 flex-shrink-0 cursor-grab touch-none p-0 text-gray-400",
          disabled && "cursor-not-allowed opacity-50"
        )}
        disabled={disabled}
        {...attributes}
        {...listeners}
      >
        <DragHandleIcon size="sm" />
      </Button>
      <IconPicker value={perk.icon} onChange={onIconChange} disabled={disabled} />
      <Input
        value={localTitle}
        onChange={(e) => onTitleChange(e.target.value)}
        disabled={disabled}
        placeholder={t("careerPage.perks.perkTitlePlaceholder")}
        className="flex-1"
      />
      <Button
        variant="ghost"
        size="sm"
        onClick={onDelete}
        disabled={disabled || isDeleting}
        className="h-9 w-9 flex-shrink-0 p-0 text-gray-400 hover:bg-red-50 hover:text-red-500"
      >
        <TrashIcon size="sm" />
      </Button>
    </div>
  )
}

export function PerksSection({
  perks,
  onAdd,
  onUpdate,
  onDelete,
  onReorder,
  disabled,
  inline,
}: PerksSectionProps) {
  const t = useTranslations()
  const [isAdding, setIsAdding] = useState(false)
  const [newPerk, setNewPerk] = useState({ icon: "star", title: "" })
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Local state for editing perks (for instant UI updates)
  const [localTitles, setLocalTitles] = useState<Record<string, string>>({})

  // Sync local state when perks change from parent
  useEffect(() => {
    const newLocalTitles: Record<string, string> = {}
    perks.forEach((perk) => {
      newLocalTitles[perk.id] = localTitles[perk.id] ?? perk.title
    })
    setLocalTitles(newLocalTitles)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Intentionally exclude localTitles to prevent infinite loop
  }, [perks])

  // Debounced save for text fields (500ms delay)
  const { debouncedFn: debouncedUpdate } = useDebouncedCallback(
    async (id: string, title: string) => {
      await onUpdate(id, { title })
    },
    500
  )

  const handleAdd = async () => {
    if (!newPerk.title.trim()) return

    setIsAdding(true)
    try {
      await onAdd({ icon: newPerk.icon, title: newPerk.title })
      setNewPerk({ icon: "star", title: "" })
    } finally {
      setIsAdding(false)
    }
  }

  // Handle Enter key to add perk
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && newPerk.title.trim()) {
      e.preventDefault()
      handleAdd()
    }
  }

  // Immediate icon update
  const handleIconUpdate = async (id: string, icon: string) => {
    await onUpdate(id, { icon })
  }

  // Local update + debounced save for title
  const handleTitleUpdate = (id: string, title: string) => {
    setLocalTitles((prev) => ({ ...prev, [id]: title }))
    debouncedUpdate(id, title)
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIndex = perks.findIndex((p) => p.id === active.id)
      const newIndex = perks.findIndex((p) => p.id === over.id)
      const reordered = arrayMove(perks, oldIndex, newIndex)
      onReorder(reordered)
    }
  }

  const content = (
    <div className="space-y-3">
      {/* Help note */}
      <p className="text-xs text-gray-500">{t("careerPage.help.perks.overview")}</p>

      {/* Existing Perks with Drag-and-Drop */}
      {perks.length > 0 ? (
        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={perks.map((p) => p.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {perks.map((perk) => (
                <SortablePerkItem
                  key={perk.id}
                  perk={perk}
                  localTitle={localTitles[perk.id] ?? perk.title}
                  onTitleChange={(title) => handleTitleUpdate(perk.id, title)}
                  onIconChange={(icon) => handleIconUpdate(perk.id, icon)}
                  onDelete={() => handleDelete(perk.id)}
                  disabled={disabled}
                  isDeleting={deletingId === perk.id}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="rounded-sm border-2 border-dashed border-gray-200 bg-gray-50 py-6 text-center">
          <p className="text-sm text-gray-500">{t("careerPage.perks.noPerks")}</p>
        </div>
      )}

      {/* Add New Perk */}
      <div className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-2">
        <IconPicker
          value={newPerk.icon}
          onChange={(icon) => setNewPerk({ ...newPerk, icon })}
          disabled={disabled}
        />
        <Input
          value={newPerk.title}
          onChange={(e) => setNewPerk({ ...newPerk, title: e.target.value })}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={t("careerPage.perks.perkTitlePlaceholder")}
          className="flex-1"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={handleAdd}
          disabled={disabled || isAdding || !newPerk.title.trim()}
          className="flex-shrink-0"
        >
          <PlusIcon size="sm" className="mr-1" />
          {t("careerPage.perks.add")}
        </Button>
      </div>
    </div>
  )

  if (inline) {
    return content
  }

  return (
    <SectionWrapper
      title={t("careerPage.sections.perks")}
      description={t("careerPage.sections.perksDescription")}
    >
      {content}
    </SectionWrapper>
  )
}
