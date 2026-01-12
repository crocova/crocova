"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { ChevronDownIcon } from "./icons"

export interface ComboboxOption {
  value: string | number
  label: string
  sublabel?: string
}

export interface ComboboxProps {
  /** Currently selected option */
  readonly value: ComboboxOption | null
  /** Callback when selection changes */
  readonly onChange: (option: ComboboxOption | null) => void
  /** Available options to display */
  readonly options: ComboboxOption[]
  /** Callback when search query changes */
  readonly onSearch: (query: string) => void
  /** Loading state - shows spinner */
  readonly isLoading?: boolean
  /** Disabled state */
  readonly disabled?: boolean
  /** Error state */
  readonly error?: boolean
  /** Placeholder text for input */
  readonly placeholder?: string
  /** Message when no options match */
  readonly emptyMessage?: string
  /** Message when query is too short */
  readonly minCharsMessage?: string
  /** Minimum characters before showing results */
  readonly minChars?: number
  /** Additional class names */
  readonly className?: string
}

export function Combobox({
  value,
  onChange,
  options,
  onSearch,
  isLoading = false,
  disabled = false,
  error = false,
  placeholder = "Search...",
  emptyMessage = "No results found",
  minCharsMessage = "Type to search...",
  minChars = 2,
  className,
}: ComboboxProps) {
  const t = useTranslations()
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reset selected index when options change
  useEffect(() => {
    setSelectedIndex(0)
  }, [options])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Handle input change
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newQuery = e.target.value
      setQuery(newQuery)
      onSearch(newQuery)
      if (!isOpen) {
        setIsOpen(true)
      }
    },
    [onSearch, isOpen]
  )

  // Handle option selection
  const handleSelect = useCallback(
    (option: ComboboxOption) => {
      onChange(option)
      setQuery(option.label)
      setIsOpen(false)
    },
    [onChange]
  )

  // Clear selection
  const handleClear = useCallback(() => {
    onChange(null)
    setQuery("")
    onSearch("")
    inputRef.current?.focus()
  }, [onChange, onSearch])

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) {
        if (e.key === "ArrowDown" || e.key === "Enter") {
          e.preventDefault()
          setIsOpen(true)
        }
        return
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setSelectedIndex((i) => (i + 1) % Math.max(options.length, 1))
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedIndex((i) => (i - 1 + options.length) % Math.max(options.length, 1))
          break
        case "Enter":
          e.preventDefault()
          if (options[selectedIndex]) {
            handleSelect(options[selectedIndex])
          }
          break
        case "Escape":
          e.preventDefault()
          setIsOpen(false)
          break
        case "Tab":
          if (options[selectedIndex]) {
            handleSelect(options[selectedIndex])
          }
          setIsOpen(false)
          break
      }
    },
    [isOpen, options, selectedIndex, handleSelect]
  )

  // Handle focus
  const handleFocus = useCallback(() => {
    if (query.length >= minChars || options.length > 0) {
      setIsOpen(true)
    }
  }, [query, minChars, options])

  // Determine what to show in dropdown
  const showMinCharsMessage = query.length > 0 && query.length < minChars
  const showEmptyMessage = !isLoading && query.length >= minChars && options.length === 0
  const showOptions = options.length > 0

  // Render right side icon based on state
  function renderRightIcon() {
    if (isLoading) {
      return (
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-purple-600" />
      )
    }

    if (value) {
      return (
        <button
          type="button"
          onClick={handleClear}
          disabled={disabled}
          className="text-gray-400 hover:text-gray-600 focus:outline-none disabled:opacity-50"
          aria-label={t("combobox.clearSelection")}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )
    }

    return (
      <ChevronDownIcon
        size="sm"
        className={cn("text-gray-400 transition-transform", isOpen && "rotate-180")}
      />
    )
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {/* Input */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          placeholder={placeholder}
          disabled={disabled}
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-autocomplete="list"
          className={cn(
            "font-secondary flex h-12 w-full rounded-sm border bg-white px-4 py-3 pr-10 text-base transition-colors",
            "placeholder:text-gray-400",
            "focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:outline-none",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error
              ? "border-red-600 text-red-900 focus-visible:ring-red-600"
              : "border-gray-300 focus-visible:border-purple-600 focus-visible:ring-purple-600"
          )}
        />

        {/* Right side icons */}
        <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-3">
          {renderRightIcon()}
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div
          className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-sm border border-gray-200 bg-white shadow-lg"
          role="listbox"
        >
          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center justify-center py-4 text-sm text-gray-500">
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-purple-600" />
              {t("combobox.searching")}
            </div>
          )}

          {/* Min chars message */}
          {!isLoading && showMinCharsMessage && (
            <div className="px-3 py-4 text-center text-sm text-gray-500">{minCharsMessage}</div>
          )}

          {/* Empty message */}
          {showEmptyMessage && (
            <div className="px-3 py-4 text-center text-sm text-gray-500">{emptyMessage}</div>
          )}

          {/* Options */}
          {!isLoading && showOptions && (
            <div className="py-1">
              {options.map((option, index) => (
                <button
                  key={option.value}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault() // Prevent input blur
                    handleSelect(option)
                  }}
                  className={cn(
                    "flex w-full flex-col px-3 py-2 text-left transition-colors",
                    index === selectedIndex ? "bg-purple-50" : "hover:bg-gray-50"
                  )}
                  role="option"
                  aria-selected={index === selectedIndex}
                >
                  <span
                    className={cn(
                      "text-sm",
                      index === selectedIndex ? "font-medium text-purple-700" : "text-gray-900"
                    )}
                  >
                    {option.label}
                  </span>
                  {option.sublabel && (
                    <span className="text-xs text-gray-500">{option.sublabel}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
