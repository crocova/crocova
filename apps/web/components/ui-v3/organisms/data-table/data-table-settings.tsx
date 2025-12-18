"use client"

import { useEffect, useRef, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { Checkbox } from "../../atoms/checkbox"
import { CheckIcon, LockIcon, SlidersIcon } from "../../atoms/icons"
import { NumberDropdown } from "../../atoms/number-dropdown"
import type { TableDensity } from "./data-table.types"

interface ColumnInfo {
  key: string
  header: string
  alwaysVisible?: boolean
}

interface DataTableSettingsProps {
  // Column visibility
  readonly columns: ColumnInfo[]
  readonly visibleColumns: string[]
  readonly onVisibleColumnsChange: (columns: string[]) => void

  // Density
  readonly density: TableDensity
  readonly onDensityChange: (density: TableDensity) => void

  // Rows per page
  readonly itemsPerPage: number
  readonly onItemsPerPageChange: (count: number) => void
  readonly itemsPerPageOptions?: number[]
}

const densityOptions: { value: TableDensity; labelKey: string }[] = [
  { value: "compact", labelKey: "common.table.densityCompact" },
  { value: "comfortable", labelKey: "common.table.densityComfortable" },
  { value: "spacious", labelKey: "common.table.densitySpacious" },
]

const defaultItemsPerPageOptions = [10, 20, 50, 100]

export function DataTableSettings({
  columns,
  visibleColumns,
  onVisibleColumnsChange,
  density,
  onDensityChange,
  itemsPerPage,
  onItemsPerPageChange,
  itemsPerPageOptions = defaultItemsPerPageOptions,
}: DataTableSettingsProps) {
  const t = useTranslations()
  const [isOpen, setIsOpen] = useState(false)
  const [openDirection, setOpenDirection] = useState<"up" | "down">("up")
  const popoverRef = useRef<HTMLDivElement>(null)

  // Calculate best position and toggle popover
  const handleToggle = () => {
    if (!isOpen && popoverRef.current) {
      const rect = popoverRef.current.getBoundingClientRect()
      const spaceAbove = rect.top
      const spaceBelow = window.innerHeight - rect.bottom

      // Open downward if more space below, otherwise open upward
      setOpenDirection(spaceBelow > spaceAbove ? "down" : "up")
    }
    setIsOpen(!isOpen)
  }

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Close on escape
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [])

  // Column visibility handlers
  const toggleColumn = (columnKey: string) => {
    const column = columns.find((c) => c.key === columnKey)
    if (column?.alwaysVisible) return

    if (visibleColumns.includes(columnKey)) {
      onVisibleColumnsChange(visibleColumns.filter((key) => key !== columnKey))
    } else {
      onVisibleColumnsChange([...visibleColumns, columnKey])
    }
  }

  return (
    <div ref={popoverRef} className="relative">
      {/* Trigger Button - Single minimal icon */}
      <Button
        variant="ghost"
        size="sm"
        onClick={handleToggle}
        className={cn(
          "h-8 w-8 p-0",
          "text-gray-400 hover:bg-gray-100 hover:text-gray-600",
          isOpen && "bg-gray-100 text-gray-600"
        )}
        title={t("common.table.settings")}
        aria-label={t("common.table.settings")}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <SlidersIcon size="xs" />
      </Button>

      {/* Settings Popover */}
      {isOpen && (
        <div
          className={cn(
            "animate-in fade-in-0 absolute right-0 z-50 w-60 rounded-lg border border-gray-200 bg-white shadow-lg duration-150",
            openDirection === "up"
              ? "slide-in-from-bottom-2 bottom-full mb-2 origin-bottom-right"
              : "slide-in-from-top-2 top-full mt-2 origin-top-right"
          )}
          role="dialog"
          aria-label={t("common.table.settings")}
        >
          {/* Columns Section */}
          <div className="border-b border-gray-100">
            <div
              className="max-h-[180px] overflow-y-auto py-1.5"
              role="listbox"
              aria-label={t("common.table.columns")}
            >
              {columns.map((column) => {
                const isVisible = visibleColumns.includes(column.key)
                const isLocked = column.alwaysVisible

                return (
                  <div
                    key={column.key}
                    onClick={() => toggleColumn(column.key)}
                    role="option"
                    aria-selected={isVisible}
                    className={cn(
                      "flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-sm transition-colors",
                      isLocked
                        ? "cursor-default text-gray-400"
                        : "cursor-pointer text-gray-700 hover:bg-gray-50"
                    )}
                  >
                    <Checkbox checked={isVisible} disabled={isLocked} className="h-3.5 w-3.5" />
                    <span className="flex-1 truncate">{column.header}</span>
                    {isLocked && <LockIcon size="xs" className="shrink-0 text-gray-300" />}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Density Section */}
          <div className="border-b border-gray-100 py-1.5">
            {densityOptions.map((option) => (
              <Button
                key={option.value}
                variant="ghost"
                size="sm"
                onClick={() => onDensityChange(option.value)}
                className={cn(
                  "h-auto w-full justify-between rounded-none px-3 py-1.5 text-left font-normal",
                  option.value === density
                    ? "bg-purple-50 font-medium text-purple-700 hover:bg-purple-50"
                    : "text-gray-700 hover:bg-gray-50"
                )}
              >
                <span className="text-sm">{t(option.labelKey)}</span>
                {option.value === density && <CheckIcon size="xs" className="text-purple-600" />}
              </Button>
            ))}
          </div>

          {/* Rows per page Section */}
          <div className="px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{t("common.table.rowsPerPage")}</span>
              <NumberDropdown
                value={itemsPerPage}
                onChange={onItemsPerPageChange}
                options={itemsPerPageOptions}
                size="xs"
                allowCustom
                min={1}
                max={500}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
