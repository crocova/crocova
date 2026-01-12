"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { TimezoneDto, TimezoneGroupDto } from "@/types/timezone"

import { CheckIcon, ChevronDownIcon } from "../atoms/icons"
import { Label } from "../atoms/label"

interface TimezoneSelectorProps {
  /** Currently selected timezone ID */
  readonly value: string | null
  /** Callback when selection changes */
  readonly onChange: (timezoneId: string, timezone: TimezoneDto) => void
  /** Disabled state */
  readonly disabled?: boolean
  /** Error state */
  readonly error?: boolean
  /** Size variant */
  readonly size?: "sm" | "md"
  /** Additional class names */
  readonly className?: string
  /** Show label */
  readonly showLabel?: boolean
  /** Custom label */
  readonly label?: string
  /** Whether this is a required field */
  readonly required?: boolean
  /** Placeholder text */
  readonly placeholder?: string
}

/**
 * Parse timezone label to extract main city and other cities
 * Input: "(GMT-05:00) New York, Brooklyn, Queens, The Bronx, Manhattan"
 * Output: { mainCity: "New York", otherCities: "Brooklyn, Queens, The Bronx, Manhattan" }
 */
function parseTimezoneLabel(label: string): { mainCity: string; otherCities: string } {
  // Remove "(GMT-XX:XX) " or "(GMT+XX:XX) " prefix
  const withoutGmt = label.replace(/^\(GMT[+-]\d{2}:\d{2}\)\s*/, "")
  const cities = withoutGmt.split(", ")
  return {
    mainCity: cities[0] || label,
    otherCities: cities.slice(1).join(", "),
  }
}

interface TimezoneItemProps {
  readonly timezone: TimezoneDto
  readonly isSelected: boolean
  readonly isHighlighted: boolean
  readonly onSelect: () => void
  readonly onMouseEnter: () => void
}

/**
 * Individual timezone item with two-line layout
 */
function TimezoneItem({
  timezone,
  isSelected,
  isHighlighted,
  onSelect,
  onMouseEnter,
}: TimezoneItemProps) {
  const { mainCity, otherCities } = parseTimezoneLabel(timezone.label)

  return (
    // eslint-disable-next-line crocova/no-html-in-compositions -- Custom list item button with two-line layout incompatible with Button atom
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault()
        onSelect()
      }}
      onMouseEnter={onMouseEnter}
      className={cn(
        "font-secondary flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors",
        isHighlighted ? "bg-purple-50" : "hover:bg-gray-50"
      )}
      role="option"
      aria-selected={isSelected}
    >
      {/* Checkmark column */}
      <div className="w-4 shrink-0 pt-0.5">
        {isSelected && <CheckIcon size="xs" className="text-purple-600" />}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-sm",
              isSelected ? "font-medium text-purple-700" : "text-gray-700"
            )}
          >
            {mainCity}
          </span>
          <span className="shrink-0 rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
            {timezone.utcOffset}
          </span>
        </div>
        {otherCities && <div className="mt-0.5 truncate text-xs text-gray-400">{otherCities}</div>}
      </div>
    </button>
  )
}

export function TimezoneSelector({
  value,
  onChange,
  disabled = false,
  error = false,
  size = "sm",
  className,
  showLabel = false,
  label,
  required = false,
  placeholder,
}: TimezoneSelectorProps) {
  const t = useTranslations()
  const notify = useNotification()
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [timezoneGroups, setTimezoneGroups] = useState<TimezoneGroupDto[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Fetch timezones on mount
  useEffect(() => {
    async function fetchTimezones() {
      try {
        setIsLoading(true)
        const data = await apiClient.getTimezonesGrouped()
        setTimezoneGroups(data)
      } catch (err) {
        console.error("Failed to fetch timezones:", err)
        notify.error(t("notifications.fetchFailed"))
      } finally {
        setIsLoading(false)
      }
    }
    fetchTimezones()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Only run on mount
  }, [])

  // Flatten all timezones for searching and selection
  const allTimezones = useMemo(() => {
    return timezoneGroups.flatMap((group) => group.timezones)
  }, [timezoneGroups])

  // Find selected timezone
  const selectedTimezone = useMemo(
    () => allTimezones.find((tz) => tz.id === value),
    [allTimezones, value]
  )

  // Filter options based on search
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return timezoneGroups

    const query = searchQuery.toLowerCase()
    return timezoneGroups
      .map((group) => ({
        ...group,
        timezones: group.timezones.filter(
          (tz) =>
            tz.code.toLowerCase().includes(query) ||
            tz.label.toLowerCase().includes(query) ||
            tz.utcOffset.includes(query)
        ),
      }))
      .filter((group) => group.timezones.length > 0)
  }, [timezoneGroups, searchQuery])

  // Flatten filtered timezones for keyboard navigation
  const filteredTimezones = useMemo(() => {
    return filteredGroups.flatMap((group) => group.timezones)
  }, [filteredGroups])

  // Reset selected index when filtered options change
  useEffect(() => {
    setSelectedIndex(0)
  }, [filteredTimezones.length])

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
    (timezone: TimezoneDto) => {
      onChange(timezone.id, timezone)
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
          setSelectedIndex((i) => Math.min(i + 1, filteredTimezones.length - 1))
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedIndex((i) => Math.max(i - 1, 0))
          break
        case "Enter":
          e.preventDefault()
          if (filteredTimezones[selectedIndex]) {
            handleSelect(filteredTimezones[selectedIndex])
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
    [isOpen, filteredTimezones, selectedIndex, handleSelect]
  )

  const displayLabel = label || t("common.timezone")
  const displayPlaceholder = placeholder || t("common.selectTimezone") || "Select timezone..."

  const sizeClasses = {
    sm: "h-10 px-3 py-2 pr-8 text-sm",
    md: "h-12 px-4 py-3 pr-10 text-base",
  }

  // Format selected timezone for trigger display - show all cities
  const formatTriggerLabel = (tz: TimezoneDto) => {
    const { mainCity, otherCities } = parseTimezoneLabel(tz.label)
    const cities = otherCities ? `${mainCity}, ${otherCities}` : mainCity
    return `${cities} (UTC${tz.utcOffset})`
  }

  // Get display text for trigger button
  function getTriggerDisplayText() {
    if (isLoading) {
      return t("common.loading")
    }
    if (selectedTimezone) {
      return formatTriggerLabel(selectedTimezone)
    }
    return displayPlaceholder
  }

  return (
    <div className={cn("space-y-1.5", className)}>
      {showLabel && (
        <Label className="text-sm font-medium text-gray-700">
          {displayLabel}
          {required && <span className="ml-1 text-red-500">*</span>}
        </Label>
      )}

      <div ref={containerRef} className="relative">
        {/* Trigger Button */}
        {/* eslint-disable-next-line crocova/no-html-in-compositions -- Custom dropdown trigger with complex layout incompatible with Button atom */}
        <button
          type="button"
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          disabled={disabled || isLoading}
          className={cn(
            "font-secondary relative flex w-full items-center rounded-sm border bg-white transition-colors",
            "focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:outline-none",
            sizeClasses[size],
            error
              ? "border-red-600 text-red-900 focus-visible:border-red-600 focus-visible:ring-red-600"
              : "border-gray-300 text-gray-700 hover:border-gray-400 focus-visible:border-purple-600 focus-visible:ring-purple-600",
            (disabled || isLoading) && "cursor-not-allowed opacity-50"
          )}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-disabled={disabled || isLoading}
        >
          <span className={cn("flex-1 truncate text-left", !selectedTimezone && "text-gray-400")}>
            {getTriggerDisplayText()}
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
          <div className="animate-in fade-in slide-in-from-top-2 absolute left-0 z-50 mt-1 w-full min-w-[360px] origin-top duration-150">
            <div className="rounded-md border border-gray-200 bg-white shadow-lg">
              {/* Search Input */}
              <div className="border-b border-gray-100 p-2">
                {/* eslint-disable-next-line crocova/no-html-in-compositions -- Custom search input with specific dropdown styling incompatible with Input atom */}
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t("account.searchTimezone") || "Search by city or timezone..."}
                  className={cn(
                    "font-secondary w-full rounded-sm border border-gray-200 bg-gray-50 px-3 py-2 text-sm",
                    "placeholder:text-gray-400",
                    "focus:border-purple-300 focus:bg-white focus:ring-1 focus:ring-purple-300 focus:outline-none"
                  )}
                />
              </div>

              {/* Options List - Grouped by Region */}
              <div className="max-h-72 overflow-y-auto" role="listbox">
                {filteredGroups.length === 0 ? (
                  <div className="px-3 py-6 text-center text-sm text-gray-500">
                    {t("common.noResults") || "No results found"}
                  </div>
                ) : (
                  filteredGroups.map((group) => (
                    <div key={group.region}>
                      {/* Region Header */}
                      <div className="sticky top-0 z-10 border-b border-gray-100 bg-gray-50 px-3 py-2 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                        {group.region}
                      </div>
                      {/* Timezones in this region */}
                      {group.timezones.map((timezone) => {
                        const globalIndex = filteredTimezones.indexOf(timezone)
                        return (
                          <TimezoneItem
                            key={timezone.id}
                            timezone={timezone}
                            isSelected={timezone.id === value}
                            isHighlighted={globalIndex === selectedIndex}
                            onSelect={() => handleSelect(timezone)}
                            onMouseEnter={() => setSelectedIndex(globalIndex)}
                          />
                        )
                      })}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
