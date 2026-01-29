"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { SearchResult, useHelpSearch } from "@/components/help-search/hooks/useHelpSearch"
import { popularArticlePaths } from "@/components/help-search/utils/buildSearchIndex"

import {
  SearchableDashboardSection,
  SectionSearchResult,
  useDashboardSections,
} from "./useDashboardSections"

// Match the debounce timing in useHelpSearch to avoid double-debouncing
const DEBOUNCE_MS = 150

// Unified result type for keyboard navigation
export type UnifiedResult =
  | { type: "section"; data: SearchableDashboardSection }
  | { type: "article"; data: SearchResult["article"] }

export interface UseUnifiedSearchReturn {
  query: string
  setQuery: (query: string) => void
  isSearching: boolean
  clearSearch: () => void
  // Grouped results
  sectionResults: SectionSearchResult[]
  articleResults: SearchResult[]
  // Quick navigation sections (for empty state)
  quickNavigationSections: SearchableDashboardSection[]
  // Popular articles (for empty state)
  popularArticles: SearchResult["article"][]
  // Flat list for keyboard navigation
  allResults: UnifiedResult[]
}

const MAX_SECTIONS = 3
const MAX_ARTICLES = 7
const QUICK_NAV_COUNT = 5
const POPULAR_ARTICLES_COUNT = 4

/**
 * Unified search hook that combines dashboard sections and help articles
 */
export function useUnifiedSearch(): UseUnifiedSearchReturn {
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)

  // Dashboard sections search
  const { sections, searchSections } = useDashboardSections()

  // Help articles search
  const {
    results: helpResults,
    setQuery: setHelpQuery,
    isSearching: isHelpSearching,
    getArticleByPath,
  } = useHelpSearch()

  // Sync raw query with help search - let useHelpSearch handle its own debouncing
  useEffect(() => {
    setHelpQuery(query)
  }, [query, setHelpQuery])

  // Debounce the query
  useEffect(() => {
    if (query === "") {
      setDebouncedQuery("")
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
      setIsSearching(false)
    }, DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [query])

  // Search sections when query changes
  const sectionResults = useMemo((): SectionSearchResult[] => {
    if (!debouncedQuery.trim()) return []
    return searchSections(debouncedQuery).slice(0, MAX_SECTIONS)
  }, [debouncedQuery, searchSections])

  // Filter and limit help results
  const articleResults = useMemo((): SearchResult[] => {
    if (!debouncedQuery.trim()) return []
    return helpResults.slice(0, MAX_ARTICLES)
  }, [debouncedQuery, helpResults])

  // Quick navigation sections (first N sections for empty state)
  const quickNavigationSections = useMemo((): SearchableDashboardSection[] => {
    // Prioritize commonly used sections
    const priorityIds = [
      "journeys",
      "job-postings",
      "email-templates",
      "interview-templates",
      "analytics",
    ]
    const prioritized = priorityIds
      .map((id) => sections.find((s) => s.id === id))
      .filter((s): s is SearchableDashboardSection => s !== undefined)
    return prioritized.slice(0, QUICK_NAV_COUNT)
  }, [sections])

  // Popular articles for empty state
  const popularArticles = useMemo(() => {
    return popularArticlePaths
      .map((path) => getArticleByPath(path))
      .filter((a): a is SearchResult["article"] => a !== undefined)
      .slice(0, POPULAR_ARTICLES_COUNT)
  }, [getArticleByPath])

  // Flat list for keyboard navigation
  const allResults = useMemo((): UnifiedResult[] => {
    const results: UnifiedResult[] = []

    // Add sections first
    for (const { section } of sectionResults) {
      results.push({ type: "section", data: section })
    }

    // Then add articles
    for (const { article } of articleResults) {
      results.push({ type: "article", data: article })
    }

    return results
  }, [sectionResults, articleResults])

  const clearSearch = useCallback(() => {
    setQuery("")
    setDebouncedQuery("")
  }, [])

  return {
    query,
    setQuery,
    isSearching: isSearching || isHelpSearching,
    clearSearch,
    sectionResults,
    articleResults,
    quickNavigationSections,
    popularArticles,
    allResults,
  }
}
