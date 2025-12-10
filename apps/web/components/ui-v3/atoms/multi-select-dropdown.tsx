"use client"

import { useEffect, useRef, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { ChevronDownIcon, ChevronUpIcon, CloseIcon } from "./icons"

export interface MultiSelectOption {
  value: string
  label: string
  description?: string
  badge?: {
    label: string
    colorClass: string
  }
  disabled?: boolean
}

export interface MultiSelectDropdownProps {
  options: MultiSelectOption[]
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
  size?: "sm" | "md"
  error?: boolean
  disabled?: boolean
  fullWidth?: boolean
  showSelectAll?: boolean
  maxHeight?: string
  isLoading?: boolean
  emptyMessage?: string
  maxVisibleChips?: number
}

export function MultiSelectDropdown({
  options,
  values,
  onChange,
  placeholder = "Select...",
  size = "md",
  error,
  disabled,
  fullWidth,
  showSelectAll = false,
  maxHeight = "15rem",
  isLoading,
  emptyMessage = "No options available",
  maxVisibleChips = 2,
}: MultiSelectDropdownProps) {
  const t = useTranslations()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Escape key handler
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [])

  const handleToggle = (value: string) => {
    const newValues = values.includes(value)
      ? values.filter((v) => v !== value)
      : [...values, value]
    onChange(newValues)
  }

  const handleSelectAll = () => {
    onChange(options.filter((o) => !o.disabled).map((o) => o.value))
  }

  const handleClear = () => {
    onChange([])
  }

  // Get selected options for chip display
  const selectedOptions = options.filter((o) => values.includes(o.value))

  return (
    <div ref={containerRef} className={cn("relative", fullWidth && "w-full")}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-sm border px-3 text-left",
          size === "sm" ? "min-h-8 py-1 text-sm" : "min-h-10 py-1.5 text-sm",
          error ? "border-red-300" : "border-gray-300",
          disabled
            ? "cursor-not-allowed bg-gray-50 text-gray-400"
            : "bg-white hover:border-gray-400"
        )}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {values.length === 0 ? (
          <span className="text-gray-500">{placeholder}</span>
        ) : (
          <div className="flex flex-1 flex-wrap items-center gap-1 overflow-hidden">
            {selectedOptions.slice(0, maxVisibleChips).map((option) => (
              <span
                key={option.value}
                className="inline-flex items-center gap-1 rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700"
              >
                <span className="max-w-[120px] truncate">{option.label}</span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleToggle(option.value)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.stopPropagation()
                      e.preventDefault()
                      handleToggle(option.value)
                    }
                  }}
                  className="cursor-pointer text-purple-500 hover:text-purple-700"
                >
                  <CloseIcon size="xs" />
                </span>
              </span>
            ))}
            {values.length > maxVisibleChips && (
              <span className="text-xs text-gray-500">
                +{values.length - maxVisibleChips} {t("common.more")}
              </span>
            )}
          </div>
        )}
        {isOpen ? (
          <ChevronUpIcon size="sm" className="shrink-0 text-gray-400" />
        ) : (
          <ChevronDownIcon size="sm" className="shrink-0 text-gray-400" />
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full rounded-sm border border-gray-200 bg-white shadow-lg">
          {/* Select All / Clear */}
          {showSelectAll && options.length > 0 && (
            <div className="flex gap-2 border-b border-gray-100 px-3 py-2">
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-xs text-purple-600 hover:underline"
              >
                {t("common.selectAll")}
              </button>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-gray-500 hover:underline"
              >
                {t("common.clear")}
              </button>
            </div>
          )}

          {/* Options List */}
          <div className="overflow-y-auto" style={{ maxHeight }}>
            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
              </div>
            ) : options.length === 0 ? (
              <div className="py-6 text-center text-sm text-gray-500">{emptyMessage}</div>
            ) : (
              options.map((option) => {
                const isSelected = values.includes(option.value)
                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors",
                      isSelected ? "bg-purple-50" : "hover:bg-gray-50",
                      option.disabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => !option.disabled && handleToggle(option.value)}
                      disabled={option.disabled}
                      className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">{option.label}</p>
                      {option.description && (
                        <p className="truncate text-xs text-gray-500">{option.description}</p>
                      )}
                    </div>
                    {option.badge && (
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                          option.badge.colorClass
                        )}
                      >
                        {option.badge.label}
                      </span>
                    )}
                  </label>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
