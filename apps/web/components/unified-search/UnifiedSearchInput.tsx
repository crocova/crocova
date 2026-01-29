"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

import { SearchResult } from "@/components/help-search/hooks/useHelpSearch"
import { useLocale, useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { SearchIcon } from "../ui-v3/atoms/icons"
import { SearchableDashboardSection } from "./hooks/useDashboardSections"
import { useUnifiedSearch } from "./hooks/useUnifiedSearch"
import { UnifiedSearchDropdown } from "./UnifiedSearchDropdown"

export function UnifiedSearchInput() {
  const t = useTranslations()
  const router = useRouter()
  const locale = useLocale()

  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)

  const {
    query,
    setQuery,
    isSearching,
    clearSearch,
    sectionResults,
    articleResults,
    quickNavigationSections,
    popularArticles,
    allResults,
  } = useUnifiedSearch()

  // Calculate total items for keyboard navigation
  const getTotalItems = useCallback(() => {
    if (query.trim()) {
      return allResults.length
    }
    // Empty state: quick nav + popular articles
    return quickNavigationSections.length + popularArticles.length
  }, [query, allResults.length, quickNavigationSections.length, popularArticles.length])

  // Reset selection when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [allResults.length, query])

  // Handle click outside
  useEffect(() => {
    if (!isOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isOpen])

  // Navigate to section
  const handleSelectSection = useCallback(
    (section: SearchableDashboardSection) => {
      router.push(`/${locale}${section.path}`)
      setIsOpen(false)
      clearSearch()
    },
    [router, locale, clearSearch]
  )

  // Navigate to help article
  const handleSelectArticle = useCallback(
    (article: SearchResult["article"]) => {
      router.push(`/${locale}${article.path}`)
      setIsOpen(false)
      clearSearch()
    },
    [router, locale, clearSearch]
  )

  // Handle Enter key selection - extracted for cognitive complexity
  const handleEnterKey = useCallback(() => {
    if (query.trim()) {
      // Search results mode
      const result = allResults[selectedIndex]
      if (!result) return
      if (result.type === "section") {
        handleSelectSection(result.data)
      } else {
        handleSelectArticle(result.data)
      }
      return
    }
    // Empty state mode
    if (selectedIndex < quickNavigationSections.length) {
      handleSelectSection(quickNavigationSections[selectedIndex])
      return
    }
    const articleIndex = selectedIndex - quickNavigationSections.length
    const article = popularArticles[articleIndex]
    if (article) {
      handleSelectArticle(article)
    }
  }, [
    query,
    allResults,
    selectedIndex,
    quickNavigationSections,
    popularArticles,
    handleSelectSection,
    handleSelectArticle,
  ])

  // Handle Escape key - extracted for cognitive complexity
  const handleEscapeKey = useCallback(() => {
    if (query) {
      clearSearch()
    } else {
      setIsOpen(false)
      inputRef.current?.blur()
    }
  }, [query, clearSearch])

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      switch (event.key) {
        case "ArrowDown": {
          event.preventDefault()
          const totalItems = getTotalItems()
          if (totalItems === 0) return
          setSelectedIndex((prev) => (prev + 1) % totalItems)
          break
        }
        case "ArrowUp": {
          event.preventDefault()
          const totalItems = getTotalItems()
          if (totalItems === 0) return
          setSelectedIndex((prev) => (prev - 1 + totalItems) % totalItems)
          break
        }
        case "Enter":
          event.preventDefault()
          handleEnterKey()
          break
        case "Escape":
          event.preventDefault()
          handleEscapeKey()
          break
      }
    },
    [getTotalItems, handleEnterKey, handleEscapeKey]
  )

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      {/* Search Input */}
      <div className="relative">
        <SearchIcon
          size="xs"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={t("unifiedSearch.placeholder")}
          className={cn(
            "h-8 w-[200px] rounded-md pr-12 pl-9 text-sm transition-all",
            "bg-white/95 text-gray-900 placeholder:text-gray-400",
            "border border-white/20",
            "focus:w-[280px] focus:bg-white focus:ring-2 focus:ring-white/30 focus:outline-none",
            "hover:bg-white"
          )}
        />
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div
          className={cn(
            "absolute top-full right-0 mt-2",
            "max-h-[70vh] w-[400px] overflow-y-auto",
            "bg-white",
            "border border-gray-200",
            "shadow-xl",
            "animate-in fade-in-0 slide-in-from-top-2 duration-150"
          )}
        >
          <UnifiedSearchDropdown
            query={query}
            isSearching={isSearching}
            sectionResults={sectionResults}
            articleResults={articleResults}
            quickNavigationSections={quickNavigationSections}
            popularArticles={popularArticles}
            allResults={allResults}
            selectedIndex={selectedIndex}
            onSelectSection={handleSelectSection}
            onSelectArticle={handleSelectArticle}
            onMouseEnterResult={setSelectedIndex}
          />
        </div>
      )}
    </div>
  )
}
