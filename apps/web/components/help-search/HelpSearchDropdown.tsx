"use client"

import { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { SearchResult, useRecentSearches } from "./hooks/useHelpSearch"
import { CompactResultItem, SearchResultItem } from "./SearchResultItem"
import { popularArticlePaths, SearchableArticle } from "./utils/buildSearchIndex"

interface HelpSearchDropdownProps {
  readonly query: string
  readonly setQuery: (query: string) => void
  readonly results: SearchResult[]
  readonly isSearching: boolean
  readonly selectedIndex: number
  readonly setSelectedIndex: (index: number) => void
  readonly getArticleByPath: (path: string) => SearchableArticle | undefined
  readonly onClose: () => void
  readonly listRef: React.RefObject<HTMLDivElement | null>
}

export function HelpSearchDropdown({
  query,
  setQuery,
  results,
  isSearching,
  selectedIndex,
  setSelectedIndex,
  getArticleByPath,
  onClose,
  listRef,
}: HelpSearchDropdownProps) {
  const { recentSearches, addRecentSearch, clearRecentSearches } = useRecentSearches()
  const router = useRouter()
  const { locale } = useParams()
  const t = useTranslations()

  // Detect OS for shortcut display
  const isMac = typeof navigator !== "undefined" && navigator.platform.toUpperCase().includes("MAC")
  const shortcutKey = isMac ? "⌘" : "Ctrl"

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
  const navigationItems = useMemo(
    () =>
      hasQuery && hasResults
        ? results.map((r) => ({ type: "result" as const, article: r.article }))
        : [
            ...recentSearches.slice(0, 3).map((q) => ({ type: "recent" as const, query: q })),
            ...popularArticles.map((a) => ({ type: "popular" as const, article: a })),
          ],
    [hasQuery, hasResults, results, recentSearches, popularArticles]
  )

  const navigateToArticle = (path: string, searchQuery?: string) => {
    if (searchQuery) {
      addRecentSearch(searchQuery)
    }
    onClose()
    router.push(`/${locale}${path}`)
  }

  // Handle item selection
  const handleSelectItem = (index: number) => {
    const selected = navigationItems[index]
    if (selected) {
      if (selected.type === "recent") {
        setQuery(selected.query)
      } else {
        navigateToArticle(selected.article.path, query || undefined)
      }
    }
  }

  return (
    <div
      className={cn(
        "absolute top-full left-0 z-50 mt-1.5 w-full max-w-[500px] min-w-[320px]",
        "animate-in fade-in slide-in-from-top-2 duration-150",
        "overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl"
      )}
    >
      {/* Results Area */}
      <div ref={listRef} className="max-h-[400px] overflow-y-auto p-2">
        {/* Loading state */}
        {isSearching && (
          <div className="flex items-center justify-center py-6">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#80018a] border-t-transparent" />
          </div>
        )}

        {/* Search results */}
        {!isSearching && hasQuery && hasResults && (
          <div>
            <div className="px-3 py-1.5 text-xs font-medium text-gray-500">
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

        {/* No results */}
        {!isSearching && hasQuery && !hasResults && (
          <div className="py-8 text-center">
            <svg
              className="mx-auto h-10 w-10 text-gray-300"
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
            <p className="mt-2 text-sm font-medium text-gray-900">
              {t("help.search.modal.noResults", { query })}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {t("help.search.modal.noResultsSuggestion")}
            </p>
          </div>
        )}

        {/* Empty state: recent + popular */}
        {!isSearching && !hasQuery && (
          <div className="space-y-3">
            {/* Recent searches */}
            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between px-3 py-1.5">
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
                      onClick={() => handleSelectItem(index)}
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
              <div className="px-3 py-1.5 text-xs font-medium text-gray-500">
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
      <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-3 py-2">
        <div className="flex items-center gap-3 text-[10px] text-gray-500">
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-gray-200 bg-white px-1 py-0.5 font-mono">↑</kbd>
            <kbd className="rounded border border-gray-200 bg-white px-1 py-0.5 font-mono">↓</kbd>
            <span className="ml-0.5">{t("help.search.keyboard.navigate")}</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-gray-200 bg-white px-1 py-0.5 font-mono">↵</kbd>
            <span className="ml-0.5">{t("help.search.keyboard.select")}</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-gray-200 bg-white px-1 py-0.5 font-mono">esc</kbd>
            <span className="ml-0.5">{t("help.search.keyboard.close")}</span>
          </span>
        </div>
        <div className="text-[10px] text-gray-400">{shortcutKey}K</div>
      </div>
    </div>
  )
}

// Export navigation items builder for use in the parent component
export function buildNavigationItems(
  query: string,
  results: SearchResult[],
  recentSearches: string[],
  popularArticles: SearchableArticle[]
) {
  const hasQuery = query.trim().length > 0
  const hasResults = results.length > 0

  return hasQuery && hasResults
    ? results.map((r) => ({ type: "result" as const, article: r.article }))
    : [
        ...recentSearches.slice(0, 3).map((q) => ({ type: "recent" as const, query: q })),
        ...popularArticles.map((a) => ({ type: "popular" as const, article: a })),
      ]
}
