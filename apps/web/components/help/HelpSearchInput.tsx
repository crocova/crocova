"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import {
  buildNavigationItems,
  HelpSearchDropdown,
  popularArticlePaths,
  useHelpSearch,
  useRecentSearches,
} from "@/components/help-search"
import { cn } from "@/lib/utils"

interface HelpSearchInputProps {
  readonly placeholder?: string
  readonly className?: string
  /** Visual variant for different backgrounds */
  readonly variant?: "dark" | "light"
}

export function HelpSearchInput({
  placeholder = "Search help articles...",
  className,
  variant = "dark",
}: HelpSearchInputProps) {
  const { query, setQuery, results, isSearching, clearSearch, getArticleByPath } = useHelpSearch()
  const { recentSearches } = useRecentSearches()
  const router = useRouter()
  const { locale } = useParams()

  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Detect OS for shortcut display
  const isMac = typeof navigator !== "undefined" && navigator.platform.toUpperCase().includes("MAC")
  const shortcutKey = isMac ? "⌘" : "Ctrl"

  // Popular articles for navigation
  const popularArticles = useMemo(
    () =>
      popularArticlePaths
        .map((path) => getArticleByPath(path))
        .filter((a): a is NonNullable<typeof a> => a !== undefined),
    [getArticleByPath]
  )

  // Build navigation items for keyboard handling
  const navigationItems = useMemo(
    () => buildNavigationItems(query, results, recentSearches, popularArticles),
    [query, results, recentSearches, popularArticles]
  )

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [results, query])

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Scroll selected item into view
  useEffect(() => {
    if (!listRef.current || !isDropdownOpen) return
    const selectedElement = listRef.current.querySelector(`[data-index="${selectedIndex}"]`)
    if (selectedElement) {
      selectedElement.scrollIntoView({ block: "nearest" })
    }
  }, [selectedIndex, isDropdownOpen])

  const handleFocus = useCallback(() => {
    setIsDropdownOpen(true)
  }, [])

  const handleClose = useCallback(() => {
    setIsDropdownOpen(false)
    clearSearch()
    setSelectedIndex(0)
    inputRef.current?.blur()
  }, [clearSearch])

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setQuery(e.target.value)
      if (!isDropdownOpen) {
        setIsDropdownOpen(true)
      }
    },
    [setQuery, isDropdownOpen]
  )

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (!isDropdownOpen) {
        if (event.key === "ArrowDown" || event.key === "Enter") {
          event.preventDefault()
          setIsDropdownOpen(true)
        }
        return
      }

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault()
          setSelectedIndex((prev) => Math.min(prev + 1, navigationItems.length - 1))
          break
        case "ArrowUp":
          event.preventDefault()
          setSelectedIndex((prev) => Math.max(prev - 1, 0))
          break
        case "Enter": {
          event.preventDefault()
          const selected = navigationItems[selectedIndex]
          if (selected) {
            if (selected.type === "recent") {
              setQuery(selected.query)
            } else {
              handleClose()
              router.push(`/${locale}${selected.article.path}`)
            }
          }
          break
        }
        case "Escape":
          event.preventDefault()
          if (query) {
            clearSearch()
            setSelectedIndex(0)
          } else {
            handleClose()
          }
          break
        case "Tab":
          setIsDropdownOpen(false)
          break
      }
    },
    [
      isDropdownOpen,
      selectedIndex,
      navigationItems,
      query,
      clearSearch,
      handleClose,
      setQuery,
      router,
      locale,
    ]
  )

  // Style variants
  const isDark = variant === "dark"

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {/* Search Input */}
      <div
        className={cn(
          "relative flex w-full items-center rounded-md border transition-all",
          isDark
            ? cn(
                "bg-white/10",
                isDropdownOpen
                  ? "border-white/40 bg-white/20"
                  : "border-white/20 hover:border-white/30 hover:bg-white/15"
              )
            : cn(
                "bg-white",
                isDropdownOpen
                  ? "border-[#80018a] ring-2 ring-[#80018a]/20"
                  : "border-gray-300 hover:border-gray-400"
              )
        )}
      >
        {/* Search Icon */}
        <svg
          className={cn(
            "absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2",
            isDark ? "text-white/50" : "text-gray-400"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            "w-full bg-transparent py-1.5 pr-14 pl-9 text-sm",
            "focus:ring-0 focus:outline-none",
            isDark ? "text-white placeholder-white/50" : "text-gray-900 placeholder-gray-500"
          )}
        />

        {/* Shortcut indicator / Clear button */}
        {query ? (
          <button
            type="button"
            onClick={() => {
              clearSearch()
              inputRef.current?.focus()
            }}
            className={cn(
              "absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5",
              isDark ? "text-white/50 hover:text-white/80" : "text-gray-400 hover:text-gray-600"
            )}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        ) : (
          <kbd
            className={cn(
              "absolute top-1/2 right-2 -translate-y-1/2 rounded border px-1.5 py-0.5 text-[10px] font-medium",
              isDark
                ? "border-white/20 bg-white/10 text-white/60"
                : "border-gray-200 bg-gray-100 text-gray-500"
            )}
          >
            {shortcutKey}K
          </kbd>
        )}
      </div>

      {/* Dropdown Panel */}
      {isDropdownOpen && (
        <HelpSearchDropdown
          query={query}
          setQuery={setQuery}
          results={results}
          isSearching={isSearching}
          selectedIndex={selectedIndex}
          setSelectedIndex={setSelectedIndex}
          getArticleByPath={getArticleByPath}
          onClose={handleClose}
          listRef={listRef}
        />
      )}
    </div>
  )
}
