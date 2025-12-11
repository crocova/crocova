"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { ChevronDownIcon } from "./icons"

export interface SearchableSelectOption {
  value: string | number
  label: string
}

export interface SearchableSelectProps {
  /** Currently selected value */
  readonly value: string | number | null
  /** Callback when selection changes */
  readonly onChange: (value: string | number | null) => void
  /** Available options */
  readonly options: SearchableSelectOption[]
  /** Placeholder text when nothing selected */
  readonly placeholder?: string
  /** Placeholder for search input */
  readonly searchPlaceholder?: string
  /** Message when no options match search */
  readonly emptyMessage?: string
  /** Disabled state */
  readonly disabled?: boolean
  /** Error state */
  readonly error?: boolean
  /** Size variant */
  readonly size?: "sm" | "md"
  /** Additional class names */
  readonly className?: string
  /** Loading state */
  readonly isLoading?: boolean
  /** Full width */
  readonly fullWidth?: boolean
}

const sizeClasses = {
  sm: "h-10 px-3 py-2 pr-8 text-sm",
  md: "h-12 px-4 py-3 pr-10 text-base",
}

export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyMessage = "No results found",
  disabled = false,
  error = false,
  size = "sm",
  className,
  isLoading = false,
  fullWidth = true,
}: SearchableSelectProps) {
  const t = useTranslations()
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Find selected option
  const selectedOption = useMemo(() => options.find((opt) => opt.value === value), [options, value])

  // Filter options based on search
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options
    const query = searchQuery.toLowerCase()
    return options.filter((opt) => opt.label.toLowerCase().includes(query))
  }, [options, searchQuery])

  // Reset selected index when filtered options change
  useEffect(() => {
    setSelectedIndex(0)
  }, [filteredOptions])

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [isOpen])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchQuery("")
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleToggle = useCallback(() => {
    if (disabled) return
    setIsOpen((prev) => !prev)
    if (!isOpen) {
      setSearchQuery("")
    }
  }, [disabled, isOpen])

  const handleSelect = useCallback(
    (option: SearchableSelectOption) => {
      onChange(option.value)
      setIsOpen(false)
      setSearchQuery("")
    },
    [onChange]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) {
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          setIsOpen(true)
        }
        return
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setSelectedIndex((i) => Math.min(i + 1, filteredOptions.length - 1))
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedIndex((i) => Math.max(i - 1, 0))
          break
        case "Enter":
          e.preventDefault()
          if (filteredOptions[selectedIndex]) {
            handleSelect(filteredOptions[selectedIndex])
          }
          break
        case "Escape":
          e.preventDefault()
          setIsOpen(false)
          setSearchQuery("")
          break
        case "Tab":
          setIsOpen(false)
          setSearchQuery("")
          break
      }
    },
    [isOpen, filteredOptions, selectedIndex, handleSelect]
  )

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className={cn(
          "font-secondary relative flex items-center rounded-sm border bg-white transition-colors",
          "focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:outline-none",
          fullWidth && "w-full",
          sizeClasses[size],
          error
            ? "border-red-600 text-red-900 focus-visible:border-red-600 focus-visible:ring-red-600"
            : "border-gray-300 text-gray-700 hover:border-gray-400 focus-visible:border-purple-600 focus-visible:ring-purple-600",
          disabled && "cursor-not-allowed opacity-50"
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-disabled={disabled}
      >
        <span className={cn("flex-1 truncate text-left", !selectedOption && "text-gray-400")}>
          {isLoading ? t("common.loading") : selectedOption?.label || placeholder}
        </span>
        <ChevronDownIcon
          size={size === "sm" ? "xs" : "sm"}
          className={cn(
            "absolute top-1/2 -translate-y-1/2 text-gray-400 transition-transform",
            size === "sm" ? "right-2" : "right-3",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="animate-in fade-in slide-in-from-top-2 absolute left-0 z-50 mt-1 w-full origin-top duration-150">
          <div className="rounded-sm border border-gray-200 bg-white shadow-lg">
            {/* Search Input */}
            <div className="border-b border-gray-100 p-2">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                className={cn(
                  "font-secondary w-full rounded-sm border border-gray-200 bg-gray-50 px-3 py-2 text-sm",
                  "placeholder:text-gray-400",
                  "focus:border-purple-300 focus:bg-white focus:ring-1 focus:ring-purple-300 focus:outline-none"
                )}
              />
            </div>

            {/* Options List */}
            <div className="max-h-60 overflow-y-auto py-1" role="listbox">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-4 text-center text-sm text-gray-500">{emptyMessage}</div>
              ) : (
                filteredOptions.map((option, index) => (
                  <button
                    key={option.value}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      handleSelect(option)
                    }}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={cn(
                      "font-secondary flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors",
                      index === selectedIndex
                        ? "bg-purple-50 text-purple-700"
                        : "text-gray-700 hover:bg-gray-50"
                    )}
                    role="option"
                    aria-selected={option.value === value}
                  >
                    <span className={cn(option.value === value && "font-medium")}>
                      {option.label}
                    </span>
                    {option.value === value && (
                      <svg
                        className="h-4 w-4 shrink-0 text-purple-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
