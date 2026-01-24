"use client"

import { ReactNode } from "react"

import { SearchResult } from "@/components/help-search/hooks/useHelpSearch"
import { CompactResultItem, SearchResultItem } from "@/components/help-search/SearchResultItem"
import { useTranslations } from "@/lib/i18n"

import { SearchableDashboardSection, SectionSearchResult } from "./hooks/useDashboardSections"
import { UnifiedResult } from "./hooks/useUnifiedSearch"
import { CompactSectionItem, SectionResultItem } from "./SectionResultItem"

interface UnifiedSearchDropdownProps {
  readonly query: string
  readonly isSearching: boolean
  readonly sectionResults: SectionSearchResult[]
  readonly articleResults: SearchResult[]
  readonly quickNavigationSections: SearchableDashboardSection[]
  readonly popularArticles: SearchResult["article"][]
  readonly allResults: UnifiedResult[]
  readonly selectedIndex: number
  readonly onSelectSection: (section: SearchableDashboardSection) => void
  readonly onSelectArticle: (article: SearchResult["article"]) => void
  readonly onMouseEnterResult: (index: number) => void
}

export function UnifiedSearchDropdown({
  query,
  isSearching,
  sectionResults,
  articleResults,
  quickNavigationSections,
  popularArticles,
  allResults,
  selectedIndex,
  onSelectSection,
  onSelectArticle,
  onMouseEnterResult,
}: UnifiedSearchDropdownProps) {
  const t = useTranslations()

  const hasQuery = query.trim().length > 0
  const hasResults = allResults.length > 0

  // Empty state (no query)
  if (!hasQuery) {
    return (
      <div className="py-2">
        {/* Quick Navigation */}
        <SectionHeader>{t("unifiedSearch.quickNavigation")}</SectionHeader>
        <div className="px-2">
          {quickNavigationSections.map((section, index) => (
            <CompactSectionItem
              key={section.id}
              section={section}
              isSelected={selectedIndex === index}
              onClick={() => onSelectSection(section)}
              onMouseEnter={() => onMouseEnterResult(index)}
            />
          ))}
        </div>

        {popularArticles.length > 0 && (
          <>
            <Divider />
            <SectionHeader>{t("unifiedSearch.popularArticles")}</SectionHeader>
            <div className="px-2">
              {popularArticles.map((article, index) => {
                const absoluteIndex = quickNavigationSections.length + index
                return (
                  <CompactResultItem
                    key={article.id}
                    article={article}
                    isSelected={selectedIndex === absoluteIndex}
                    onClick={() => onSelectArticle(article)}
                    onMouseEnter={() => onMouseEnterResult(absoluteIndex)}
                  />
                )
              })}
            </div>
          </>
        )}

        <KeyboardHints />
      </div>
    )
  }

  // No results
  if (!hasResults && !isSearching) {
    return (
      <div className="px-4 py-8 text-center">
        <p className="text-sm text-gray-500">{t("unifiedSearch.noResults", { query })}</p>
        <p className="mt-1 text-xs text-gray-400">{t("unifiedSearch.noResultsSuggestion")}</p>
      </div>
    )
  }

  // Loading state
  if (isSearching && !hasResults) {
    return (
      <div className="px-4 py-8 text-center">
        <div className="mx-auto h-5 w-5 animate-spin border-2 border-[#80018a] border-t-transparent" />
      </div>
    )
  }

  // Search results
  const sectionEndIndex = sectionResults.length

  return (
    <div className="py-2">
      {/* Section Results */}
      {sectionResults.length > 0 && (
        <>
          <SectionHeader>{t("unifiedSearch.goTo")}</SectionHeader>
          <div className="px-2">
            {sectionResults.map(({ section }, index) => (
              <SectionResultItem
                key={section.id}
                section={section}
                isSelected={selectedIndex === index}
                onClick={() => onSelectSection(section)}
                onMouseEnter={() => onMouseEnterResult(index)}
              />
            ))}
          </div>
        </>
      )}

      {/* Article Results */}
      {articleResults.length > 0 && (
        <>
          {sectionResults.length > 0 && <Divider />}
          <SectionHeader>{t("unifiedSearch.helpArticles")}</SectionHeader>
          <div className="px-2">
            {articleResults.map(({ article }, index) => {
              const absoluteIndex = sectionEndIndex + index
              return (
                <SearchResultItem
                  key={article.id}
                  article={article}
                  isSelected={selectedIndex === absoluteIndex}
                  onClick={() => onSelectArticle(article)}
                  onMouseEnter={() => onMouseEnterResult(absoluteIndex)}
                />
              )
            })}
          </div>
        </>
      )}

      <KeyboardHints />
    </div>
  )
}

function SectionHeader({ children }: { readonly children: ReactNode }) {
  return (
    <div className="px-4 pt-2 pb-1.5">
      <span className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">
        {children}
      </span>
    </div>
  )
}

function Divider() {
  return <div className="my-2 border-t border-gray-100" />
}

function KeyboardHints() {
  const t = useTranslations()

  return (
    <div className="mt-2 flex items-center justify-center gap-4 border-t border-gray-100 px-4 py-2">
      <span className="flex items-center gap-1.5 text-xs text-gray-400">
        <kbd className="bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">↑↓</kbd>
        {t("unifiedSearch.navigate")}
      </span>
      <span className="flex items-center gap-1.5 text-xs text-gray-400">
        <kbd className="bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">↵</kbd>
        {t("unifiedSearch.select")}
      </span>
      <span className="flex items-center gap-1.5 text-xs text-gray-400">
        <kbd className="bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">esc</kbd>
        {t("unifiedSearch.close")}
      </span>
    </div>
  )
}
