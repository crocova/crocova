"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useParams, usePathname, useRouter } from "next/navigation"

import { UnifiedResult, useUnifiedSearch } from "@/components/unified-search/hooks/useUnifiedSearch"
import {
  CompactSectionItem,
  SectionResultItem,
} from "@/components/unified-search/SectionResultItem"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { useHelpSearchModal } from "./HelpSearchProvider"
import { useHelpSearch, useRecentSearches } from "./hooks/useHelpSearch"
import { CompactResultItem, SearchResultItem } from "./SearchResultItem"
import { popularArticlePaths } from "./utils/buildSearchIndex"

export function HelpSearchModal() {
  const { isOpen, closeSearch } = useHelpSearchModal()
  const { query, setQuery, results, isSearching, clearSearch, getArticleByPath } = useHelpSearch()
  const { recentSearches, addRecentSearch, clearRecentSearches } = useRecentSearches()
  const router = useRouter()
  const { locale } = useParams()
  const t = useTranslations()
  const pathname = usePathname()
  const isDashboard = pathname?.startsWith(`/${locale}/dashboard`)

  // Unified search (for dashboard mode)
  const unifiedSearch = useUnifiedSearch()

  const [mounted, setMounted] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Handle mounting for portal
  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  // Handle visibility with animation
  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
      document.body.style.overflow = "hidden"
      // Focus input after animation starts
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      setIsVisible(false)
      document.body.style.overflow = ""
      // Clear search when closing
      clearSearch()
      setSelectedIndex(0)
    }

    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen, clearSearch])

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [results])

  // Get items to display in the list
  const hasQuery = query.trim().length > 0
  const hasResults = results.length > 0

  // Popular articles
  const popularArticles = useMemo(
    () =>
      popularArticlePaths
        .map((path) => getArticleByPath(path))
        .filter((a): a is NonNullable<typeof a> => a !== undefined),
    [getArticleByPath]
  )

  // Build list of items for keyboard navigation
  type NavigationItem =
    | { type: "recent"; query: string }
    | { type: "result" | "popular"; article: NonNullable<ReturnType<typeof getArticleByPath>> }
    | UnifiedResult

  const navigationItems = useMemo((): NavigationItem[] => {
    if (isDashboard) {
      // Dashboard mode: unified search
      if (hasQuery) {
        return unifiedSearch.allResults
      }
      // Empty state: quick nav sections + popular articles
      return [
        ...unifiedSearch.quickNavigationSections.map((section) => ({
          type: "section" as const,
          data: section,
        })),
        ...unifiedSearch.popularArticles.map((article) => ({
          type: "article" as const,
          data: article,
        })),
      ]
    }

    // Non-dashboard mode: existing behavior
    return hasQuery && hasResults
      ? results.map((r) => ({ type: "result" as const, article: r.article }))
      : [
          ...recentSearches.slice(0, 3).map((q) => ({ type: "recent" as const, query: q })),
          ...popularArticles.map((a) => ({ type: "popular" as const, article: a })),
        ]
  }, [
    isDashboard,
    hasQuery,
    hasResults,
    results,
    recentSearches,
    popularArticles,
    unifiedSearch.allResults,
    unifiedSearch.quickNavigationSections,
    unifiedSearch.popularArticles,
  ])

  const navigateToArticle = useCallback(
    (path: string, searchQuery?: string) => {
      if (searchQuery) {
        addRecentSearch(searchQuery)
      }
      closeSearch()
      router.push(`/${locale}${path}`)
    },
    [router, locale, closeSearch, addRecentSearch]
  )

  const navigateToSection = useCallback(
    (path: string) => {
      closeSearch()
      router.push(`/${locale}${path}`)
    },
    [router, locale, closeSearch]
  )

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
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
            if ("type" in selected && selected.type === "section") {
              // Dashboard section
              navigateToSection(selected.data.path)
            } else if ("type" in selected && selected.type === "article") {
              // Article from unified search
              navigateToArticle(selected.data.path, query || undefined)
            } else if ("query" in selected) {
              // Recent search
              setQuery(selected.query)
            } else if ("article" in selected) {
              // Article from help search
              navigateToArticle(selected.article.path, query || undefined)
            }
          }
          break
        }
        case "Escape":
          event.preventDefault()
          if (query) {
            clearSearch()
          } else {
            closeSearch()
          }
          break
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [
    isOpen,
    selectedIndex,
    navigationItems,
    query,
    clearSearch,
    closeSearch,
    setQuery,
    navigateToArticle,
    navigateToSection,
  ])

  // Scroll selected item into view
  useEffect(() => {
    if (!listRef.current) return
    const selectedElement = listRef.current.querySelector(`[data-index="${selectedIndex}"]`)
    if (selectedElement) {
      selectedElement.scrollIntoView({ block: "nearest" })
    }
  }, [selectedIndex])

  // Handle overlay click
  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      closeSearch()
    }
  }

  // Detect OS for shortcut display
  const isMac = typeof navigator !== "undefined" && navigator.platform.toUpperCase().includes("MAC")
  const shortcutKey = isMac ? "⌘" : "Ctrl"

  if (!mounted || !isOpen) return null

  const modalContent = (
    <div
      className={cn(
        "fixed inset-0 z-[100] flex items-start justify-center p-4 pt-[15vh]",
        "transition-opacity duration-200",
        isVisible ? "opacity-100" : "opacity-0"
      )}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-label={t("help.search.modal.placeholder")}
    >
      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-200",
          isVisible ? "opacity-100" : "opacity-0"
        )}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className={cn(
          "relative z-10 w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-2xl transition-all duration-200",
          isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        )}
      >
        {/* Search Input */}
        <div className="flex items-center border-b border-gray-200 px-4">
          <svg
            className="h-5 w-5 flex-shrink-0 text-gray-400"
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
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("help.search.modal.placeholder")}
            className="flex-1 border-0 bg-transparent px-3 py-4 text-base text-gray-900 placeholder-gray-400 focus:ring-0 focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={clearSearch}
              className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          ) : (
            <kbd className="rounded border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-500">
              Esc
            </kbd>
          )}
        </div>

        {/* Results Area */}
        <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-2">
          {/* Loading state */}
          {(isSearching || (isDashboard && unifiedSearch.isSearching)) && (
            <div className="flex items-center justify-center py-8">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#80018a] border-t-transparent" />
            </div>
          )}

          {/* Dashboard mode: search results */}
          {isDashboard &&
            !unifiedSearch.isSearching &&
            hasQuery &&
            unifiedSearch.allResults.length > 0 && (
              <div className="space-y-4">
                {/* Section results */}
                {unifiedSearch.sectionResults.length > 0 && (
                  <div>
                    <div className="px-3 py-2 text-xs font-medium text-gray-500">
                      {t("help.search.modal.goTo")}
                    </div>
                    <div className="space-y-0.5">
                      {unifiedSearch.sectionResults.map((result, index) => (
                        <div key={result.section.id} data-index={index}>
                          <SectionResultItem
                            section={result.section}
                            isSelected={selectedIndex === index}
                            onClick={() => navigateToSection(result.section.path)}
                            onMouseEnter={() => setSelectedIndex(index)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {/* Article results */}
                {unifiedSearch.articleResults.length > 0 && (
                  <div>
                    <div className="px-3 py-2 text-xs font-medium text-gray-500">
                      {t("help.search.modal.helpArticles")}
                    </div>
                    <div className="space-y-0.5">
                      {unifiedSearch.articleResults.map((result, index) => {
                        const adjustedIndex = unifiedSearch.sectionResults.length + index
                        return (
                          <div key={result.article.id} data-index={adjustedIndex}>
                            <SearchResultItem
                              article={result.article}
                              isSelected={selectedIndex === adjustedIndex}
                              onClick={() => navigateToArticle(result.article.path, query)}
                              onMouseEnter={() => setSelectedIndex(adjustedIndex)}
                            />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* Dashboard mode: no results */}
          {isDashboard &&
            !unifiedSearch.isSearching &&
            hasQuery &&
            unifiedSearch.allResults.length === 0 && (
              <div className="py-12 text-center">
                <svg
                  className="mx-auto h-12 w-12 text-gray-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="mt-3 text-sm font-medium text-gray-900">
                  {t("help.search.modal.noResults", { query })}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {t("help.search.modal.noResultsSuggestion")}
                </p>
              </div>
            )}

          {/* Dashboard mode: empty state */}
          {isDashboard && !unifiedSearch.isSearching && !hasQuery && (
            <div className="space-y-4">
              {/* Quick navigation sections */}
              {unifiedSearch.quickNavigationSections.length > 0 && (
                <div>
                  <div className="px-3 py-2 text-xs font-medium text-gray-500">
                    {t("help.search.modal.quickNavigation")}
                  </div>
                  <div className="space-y-0.5">
                    {unifiedSearch.quickNavigationSections.map((section, index) => (
                      <div key={section.id} data-index={index}>
                        <CompactSectionItem
                          section={section}
                          isSelected={selectedIndex === index}
                          onClick={() => navigateToSection(section.path)}
                          onMouseEnter={() => setSelectedIndex(index)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {/* Popular articles */}
              {unifiedSearch.popularArticles.length > 0 && (
                <div>
                  <div className="px-3 py-2 text-xs font-medium text-gray-500">
                    {t("help.search.modal.popularArticles")}
                  </div>
                  <div className="space-y-0.5">
                    {unifiedSearch.popularArticles.map((article, index) => {
                      const adjustedIndex = unifiedSearch.quickNavigationSections.length + index
                      return (
                        <div key={article.id} data-index={adjustedIndex}>
                          <CompactResultItem
                            article={article}
                            isSelected={selectedIndex === adjustedIndex}
                            onClick={() => navigateToArticle(article.path)}
                            onMouseEnter={() => setSelectedIndex(adjustedIndex)}
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Non-dashboard mode: search results */}
          {!isDashboard && !isSearching && hasQuery && hasResults && (
            <div>
              <div className="px-3 py-2 text-xs font-medium text-gray-500">
                {t("help.search.modal.resultsCount", { count: results.length })}
              </div>
              <div className="space-y-0.5">
                {results.map((result, index) => (
                  <div key={result.article.id} data-index={index}>
                    <SearchResultItem
                      article={result.article}
                      isSelected={selectedIndex === index}
                      onClick={() => navigateToArticle(result.article.path, query)}
                      onMouseEnter={() => setSelectedIndex(index)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Non-dashboard mode: no results */}
          {!isDashboard && !isSearching && hasQuery && !hasResults && (
            <div className="py-12 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="mt-3 text-sm font-medium text-gray-900">
                {t("help.search.modal.noResults", { query })}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {t("help.search.modal.noResultsSuggestion")}
              </p>
            </div>
          )}

          {/* Non-dashboard mode: empty state (recent + popular) */}
          {!isDashboard && !isSearching && !hasQuery && (
            <div className="space-y-4">
              {/* Recent searches */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-xs font-medium text-gray-500">
                      {t("help.search.modal.recentSearches")}
                    </span>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-xs text-gray-400 hover:text-gray-600"
                    >
                      {t("help.search.modal.clearRecent")}
                    </button>
                  </div>
                  <div className="space-y-0.5">
                    {recentSearches.slice(0, 3).map((recentQuery, index) => (
                      <button
                        key={recentQuery}
                        type="button"
                        data-index={index}
                        onClick={() => setQuery(recentQuery)}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition-colors",
                          selectedIndex === index ? "bg-[#80018a]/10" : "hover:bg-gray-50"
                        )}
                      >
                        <svg
                          className={cn(
                            "h-4 w-4 flex-shrink-0",
                            selectedIndex === index ? "text-[#80018a]" : "text-gray-400"
                          )}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span
                          className={cn(
                            "text-sm",
                            selectedIndex === index ? "font-medium text-[#80018a]" : "text-gray-700"
                          )}
                        >
                          {recentQuery}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular articles */}
              <div>
                <div className="px-3 py-2 text-xs font-medium text-gray-500">
                  {t("help.search.modal.popularArticles")}
                </div>
                <div className="space-y-0.5">
                  {popularArticles.map((article, index) => {
                    const adjustedIndex = recentSearches.slice(0, 3).length + index
                    return (
                      <div key={article.id} data-index={adjustedIndex}>
                        <CompactResultItem
                          article={article}
                          isSelected={selectedIndex === adjustedIndex}
                          onClick={() => navigateToArticle(article.path)}
                          onMouseEnter={() => setSelectedIndex(adjustedIndex)}
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer with keyboard hints */}
        <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-4 py-2.5">
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-gray-200 bg-white px-1.5 py-0.5 font-mono text-[10px]">
                ↑
              </kbd>
              <kbd className="rounded border border-gray-200 bg-white px-1.5 py-0.5 font-mono text-[10px]">
                ↓
              </kbd>
              <span className="ml-1">{t("help.search.keyboard.navigate")}</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-gray-200 bg-white px-1.5 py-0.5 font-mono text-[10px]">
                ↵
              </kbd>
              <span className="ml-1">{t("help.search.keyboard.select")}</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-gray-200 bg-white px-1.5 py-0.5 font-mono text-[10px]">
                esc
              </kbd>
              <span className="ml-1">{t("help.search.keyboard.close")}</span>
            </span>
          </div>
          <div className="text-xs text-gray-400">
            {t("help.search.modal.tip", { shortcut: `${shortcutKey}K` })}
          </div>
        </div>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}
