"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { SearchableArticle } from "../utils/buildSearchIndex"
import { useHelpSearchIndex } from "./useHelpSearchIndex"

export interface SearchResult {
  article: SearchableArticle
  score: number
  matches?: ReadonlyArray<{
    key?: string
    indices: ReadonlyArray<[number, number]>
    value?: string
  }>
}

export interface UseHelpSearchReturn {
  query: string
  setQuery: (query: string) => void
  results: SearchResult[]
  isSearching: boolean
  clearSearch: () => void
  articles: SearchableArticle[]
  getArticleByPath: (path: string) => SearchableArticle | undefined
}

const DEBOUNCE_MS = 150
const RECENT_SEARCHES_KEY = "crocova-help-recent-searches"
const MAX_RECENT_SEARCHES = 5

/**
 * Hook for searching help articles with debouncing
 */
export function useHelpSearch(): UseHelpSearchReturn {
  const { fuse, articles, getArticleByPath } = useHelpSearchIndex()
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)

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

  // Search results
  const results = useMemo((): SearchResult[] => {
    if (!debouncedQuery.trim()) return []

    const searchResults = fuse.search(debouncedQuery)
    return searchResults.map((result) => ({
      article: result.item,
      score: result.score ?? 0,
      matches: result.matches,
    }))
  }, [fuse, debouncedQuery])

  const clearSearch = useCallback(() => {
    setQuery("")
    setDebouncedQuery("")
  }, [])

  return {
    query,
    setQuery,
    results,
    isSearching,
    clearSearch,
    articles,
    getArticleByPath,
  }
}

/**
 * Hook to manage recent searches in localStorage
 */
export function useRecentSearches() {
  const [recentSearches, setRecentSearches] = useState<string[]>([])

  // Load recent searches from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY)
      if (stored) {
        setRecentSearches(JSON.parse(stored))
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [])

  const addRecentSearch = useCallback((searchQuery: string) => {
    const trimmed = searchQuery.trim()
    if (!trimmed) return

    setRecentSearches((prev) => {
      // Remove duplicate if exists
      const filtered = prev.filter((s) => s.toLowerCase() !== trimmed.toLowerCase())
      // Add to front and limit
      const updated = [trimmed, ...filtered].slice(0, MAX_RECENT_SEARCHES)

      // Save to localStorage
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated))
      } catch {
        // Ignore localStorage errors
      }

      return updated
    })
  }, [])

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([])
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY)
    } catch {
      // Ignore localStorage errors
    }
  }, [])

  return { recentSearches, addRecentSearch, clearRecentSearches }
}
