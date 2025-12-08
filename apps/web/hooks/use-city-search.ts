import { useEffect, useState } from "react"

import type { CityDto } from "@crocova/types"

import { apiClient } from "@/lib/api/client"

import { useDebounce } from "./use-debounce"

interface UseCitySearchOptions {
  /** Country ID to filter cities (required for searching) */
  countryId: string | null
  /** Minimum characters before searching (default: 2) */
  minQueryLength?: number
  /** Debounce delay in ms (default: 300) */
  debounceMs?: number
}

interface UseCitySearchReturn {
  /** Current search query */
  query: string
  /** Update the search query */
  setQuery: (query: string) => void
  /** Search results */
  cities: CityDto[]
  /** Loading state */
  isLoading: boolean
  /** Error state */
  error: Error | null
}

/**
 * Hook for searching cities with debouncing.
 * Uses the searchCities API endpoint which returns max 50 results.
 */
export function useCitySearch({
  countryId,
  minQueryLength = 2,
  debounceMs = 300,
}: UseCitySearchOptions): UseCitySearchReturn {
  const [query, setQuery] = useState("")
  const [cities, setCities] = useState<CityDto[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const debouncedQuery = useDebounce(query, debounceMs)

  // Reset state when country changes
  useEffect(() => {
    setCities([])
    setQuery("")
    setError(null)
  }, [countryId])

  // Search cities when debounced query changes
  useEffect(() => {
    // Don't search if no country selected or query too short
    if (!countryId || debouncedQuery.length < minQueryLength) {
      setCities([])
      return
    }

    let cancelled = false

    async function searchCities() {
      setIsLoading(true)
      setError(null)

      try {
        const results = await apiClient.searchCities(debouncedQuery, countryId ?? undefined)
        if (!cancelled) {
          setCities(results)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error("Failed to search cities"))
          setCities([])
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    searchCities()

    return () => {
      cancelled = true
    }
  }, [debouncedQuery, countryId, minQueryLength])

  return {
    query,
    setQuery,
    cities,
    isLoading,
    error,
  }
}
