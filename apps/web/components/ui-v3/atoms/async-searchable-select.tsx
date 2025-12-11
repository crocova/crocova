"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { useDebounce } from "@/hooks/use-debounce"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { ChevronDownIcon } from "./icons"

export interface AsyncSearchableSelectOption {
  value: string | number
  label: string
}

export interface AsyncSearchableSelectProps {
  /** Currently selected value */
  readonly value: string | number | null
  /** Callback when selection changes */
  readonly onChange: (value: string | number | null) => void
  /** Async search function - called with debounced query */
  readonly onSearch: (query: string) => Promise<AsyncSearchableSelectOption[]>
  /** Optional function to load initial options when dropdown opens with no query */
  readonly loadInitialOptions?: () => Promise<AsyncSearchableSelectOption[]>
  /** Debounce delay in ms (default: 300) */
  readonly debounceMs?: number
  /** Minimum characters before searching (default: 0) */
  readonly minChars?: number
  /** Cache initial options to avoid refetching (default: true) */
  readonly cacheInitialOptions?: boolean
  /** Placeholder text when nothing selected */
  readonly placeholder?: string
  /** Placeholder for search input */
  readonly searchPlaceholder?: string
  /** Message when no options match search */
  readonly emptyMessage?: string
  /** Message when query is too short */
  readonly minCharsMessage?: string
  /** Disabled state */
  readonly disabled?: boolean
  /** Error state */
  readonly error?: boolean
  /** Size variant */
  readonly size?: "sm" | "md"
  /** Additional class names */
  readonly className?: string
  /** Full width */
  readonly fullWidth?: boolean
  /** Currently selected option label (for display when value is set but options haven't loaded) */
  readonly selectedLabel?: string
  /** Optional callback when an option is selected (provides full option with value and label) */
  readonly onSelect?: (option: AsyncSearchableSelectOption) => void
}

const sizeClasses = {
  sm: "h-10 px-3 py-2 pr-8 text-sm",
  md: "h-12 px-4 py-3 pr-10 text-base",
}

export function AsyncSearchableSelect({
  value,
  onChange,
  onSearch,
  loadInitialOptions,
  debounceMs = 300,
  minChars = 0,
  cacheInitialOptions = true,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyMessage = "No results found",
  minCharsMessage = "Type to search...",
  disabled = false,
  error = false,
  size = "sm",
  className,
  fullWidth = true,
  selectedLabel,
  onSelect,
}: AsyncSearchableSelectProps) {
  const t = useTranslations()

  // UI State
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Async State
  const [options, setOptions] = useState<AsyncSearchableSelectOption[]>([])
  const [isLoadingInitial, setIsLoadingInitial] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [errorState, setErrorState] = useState<string | null>(null)

  // Cache for initial options
  const initialOptionsCache = useRef<AsyncSearchableSelectOption[] | null>(null)
  const requestIdRef = useRef(0)

  // Refs
  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Debounced query
  const debouncedQuery = useDebounce(searchQuery, debounceMs)

  // Find selected option from current options
  const selectedOption = useMemo(() => options.find((opt) => opt.value === value), [options, value])

  // Display label: use selectedLabel prop, found option, or placeholder
  const displayLabel = selectedLabel || selectedOption?.label

  // Reset state when disabled changes (e.g., country changes)
  useEffect(() => {
    if (disabled) {
      setOptions([])
      setSearchQuery("")
      initialOptionsCache.current = null
      setErrorState(null)
    }
  }, [disabled])

  // Load initial options when dropdown opens
  useEffect(() => {
    if (!isOpen || disabled || !loadInitialOptions) return
    if (searchQuery.length > 0) return // Don't load initial if there's a query

    // Use cache if available
    if (cacheInitialOptions && initialOptionsCache.current) {
      setOptions(initialOptionsCache.current)
      return
    }

    const currentRequestId = ++requestIdRef.current

    async function fetchInitialOptions() {
      setIsLoadingInitial(true)
      setErrorState(null)

      try {
        const results = await loadInitialOptions!()
        if (currentRequestId !== requestIdRef.current) return // Stale request

        setOptions(results)
        if (cacheInitialOptions) {
          initialOptionsCache.current = results
        }
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) return
        setErrorState(err instanceof Error ? err.message : "Failed to load options")
        setOptions([])
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoadingInitial(false)
        }
      }
    }

    fetchInitialOptions()
  }, [isOpen, disabled, loadInitialOptions, searchQuery, cacheInitialOptions])

  // Search when debounced query changes
  useEffect(() => {
    if (!isOpen || disabled) return
    if (debouncedQuery.length < minChars) {
      // If query is too short but we have initial options, show them
      if (debouncedQuery.length === 0 && initialOptionsCache.current) {
        setOptions(initialOptionsCache.current)
      }
      return
    }

    const currentRequestId = ++requestIdRef.current

    async function performSearch() {
      setIsSearching(true)
      setErrorState(null)

      try {
        const results = await onSearch(debouncedQuery)
        if (currentRequestId !== requestIdRef.current) return // Stale request

        setOptions(results)
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) return
        setErrorState(err instanceof Error ? err.message : "Search failed")
        setOptions([])
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsSearching(false)
        }
      }
    }

    performSearch()
  }, [debouncedQuery, isOpen, disabled, minChars, onSearch])

  // Reset selected index when options change
  useEffect(() => {
    setSelectedIndex(0)
  }, [options])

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
    const opening = !isOpen
    setIsOpen(opening)
    if (opening) {
      setSearchQuery("")
      setErrorState(null)
    }
  }, [disabled, isOpen])

  const handleSelect = useCallback(
    (option: AsyncSearchableSelectOption) => {
      onChange(option.value)
      onSelect?.(option)
      setIsOpen(false)
      setSearchQuery("")
    },
    [onChange, onSelect]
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
          setSelectedIndex((i) => Math.min(i + 1, options.length - 1))
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedIndex((i) => Math.max(i - 1, 0))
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
          setSearchQuery("")
          break
        case "Tab":
          setIsOpen(false)
          setSearchQuery("")
          break
      }
    },
    [isOpen, options, selectedIndex, handleSelect]
  )

  // Determine what to show in dropdown
  const isLoading = isLoadingInitial || isSearching
  const showMinCharsMessage = searchQuery.length > 0 && searchQuery.length < minChars && !isLoading
  const showEmptyMessage = !isLoading && !showMinCharsMessage && options.length === 0 && !errorState
  const showOptions = options.length > 0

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
        <span className={cn("flex-1 truncate text-left", !displayLabel && "text-gray-400")}>
          {displayLabel || placeholder}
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
            <div className="relative border-b border-gray-100 p-2">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                className={cn(
                  "font-secondary w-full rounded-sm border border-gray-200 bg-gray-50 px-3 py-2 pr-8 text-sm",
                  "placeholder:text-gray-400",
                  "focus:border-purple-300 focus:bg-white focus:ring-1 focus:ring-purple-300 focus:outline-none"
                )}
              />
              {/* Search loading indicator */}
              {isSearching && (
                <div className="absolute top-1/2 right-4 -translate-y-1/2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-purple-600" />
                </div>
              )}
            </div>

            {/* Options List */}
            <div className="max-h-60 overflow-y-auto py-1" role="listbox">
              {/* Initial loading state */}
              {isLoadingInitial && options.length === 0 && (
                <div className="flex items-center justify-center gap-2 px-3 py-4 text-sm text-gray-500">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-purple-600" />
                  <span>{t("common.loading")}</span>
                </div>
              )}

              {/* Min chars message */}
              {showMinCharsMessage && (
                <div className="px-3 py-4 text-center text-sm text-gray-500">{minCharsMessage}</div>
              )}

              {/* Error state */}
              {errorState && (
                <div className="px-3 py-4 text-center text-sm text-red-500">{errorState}</div>
              )}

              {/* Empty message */}
              {showEmptyMessage && (
                <div className="px-3 py-4 text-center text-sm text-gray-500">{emptyMessage}</div>
              )}

              {/* Options */}
              {showOptions &&
                options.map((option, index) => (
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
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
