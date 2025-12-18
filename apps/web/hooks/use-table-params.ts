"use client"

import { useCallback, useEffect, useMemo, useRef } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

export type SortOrder = "asc" | "desc"

export interface TableParams {
  readonly page: number
  readonly limit: number
  readonly sortBy?: string
  readonly sortOrder?: SortOrder
  readonly search?: string
  readonly [key: string]: string | number | undefined
}

export interface TableParamsConfig {
  /** Default page number (default: 1) */
  readonly defaultPage?: number
  /** Default items per page (default: 20) */
  readonly defaultLimit?: number
  /** Default sort field */
  readonly defaultSortBy?: string
  /** Default sort order (default: "desc") */
  readonly defaultSortOrder?: SortOrder
  /** Additional default filter values */
  readonly defaults?: Record<string, string | number | undefined>
}

export interface UseTableParamsReturn {
  /** Current table params from URL */
  readonly params: TableParams
  /** Set a single param value */
  readonly setParam: (key: string, value: string | number | undefined) => void
  /** Set multiple params at once */
  readonly setParams: (params: Partial<TableParams>) => void
  /** Reset all params to defaults */
  readonly resetParams: () => void
  /** Toggle sort order for a column */
  readonly toggleSort: (column: string) => void
  /** Check if any filters are active (non-default values) */
  readonly hasActiveFilters: boolean
}

/**
 * Hook to sync table state (pagination, sorting, filters) with URL search params.
 *
 * Benefits:
 * - Bookmarkable/shareable URLs
 * - Browser back/forward navigation works
 * - Server-side rendering compatible
 * - Type-safe with automatic coercion
 * - Stable references to prevent infinite re-renders
 *
 * @example
 * ```tsx
 * const { params, setParam, toggleSort } = useTableParams({
 *   defaultLimit: 20,
 *   defaultSortBy: "createdAt",
 *   defaultSortOrder: "desc",
 *   defaults: { status: "ACTIVE" }
 * })
 *
 * // Use params in API call
 * const { data } = useQuery({
 *   queryKey: ["items", params],
 *   queryFn: () => fetchItems(params)
 * })
 *
 * // Update params
 * <DataTable
 *   onPageChange={(page) => setParam("page", page)}
 *   onSort={(column) => toggleSort(column)}
 * />
 * ```
 */
export function useTableParams(config: TableParamsConfig = {}): UseTableParamsReturn {
  const {
    defaultPage = 1,
    defaultLimit = 20,
    defaultSortBy,
    defaultSortOrder = "desc",
    defaults = {},
  } = config

  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Stabilize defaults object - prevent re-renders from inline object literals
  // Uses JSON.stringify for deep comparison instead of reference comparison
  const defaultsKey = JSON.stringify(defaults)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally using defaultsKey for stable comparison
  const stableDefaults = useMemo(() => defaults, [defaultsKey])

  // Use string representation for stable comparison (URLSearchParams is unstable)
  const searchParamsString = searchParams.toString()

  // Parse params from URL
  const params = useMemo((): TableParams => {
    const page = parseInt(searchParams.get("page") ?? "", 10) || defaultPage
    const limit = parseInt(searchParams.get("limit") ?? "", 10) || defaultLimit
    const sortBy = searchParams.get("sortBy") ?? defaultSortBy
    const sortOrder = (searchParams.get("sortOrder") as SortOrder) ?? defaultSortOrder
    const search = searchParams.get("search") ?? undefined

    // Parse additional filters from defaults
    const additionalParams: Record<string, string | number | undefined> = {}
    for (const key of Object.keys(stableDefaults)) {
      const value = searchParams.get(key)
      if (value !== null) {
        // Try to parse as number if the default is a number
        if (typeof stableDefaults[key] === "number") {
          additionalParams[key] = parseInt(value, 10) || stableDefaults[key]
        } else {
          additionalParams[key] = value
        }
      } else {
        additionalParams[key] = stableDefaults[key]
      }
    }

    return {
      page,
      limit,
      sortBy,
      sortOrder: sortBy ? sortOrder : undefined,
      search,
      ...additionalParams,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- searchParamsString provides stable comparison while searchParams is used for reading
  }, [
    searchParamsString,
    defaultPage,
    defaultLimit,
    defaultSortBy,
    defaultSortOrder,
    stableDefaults,
  ])

  // Build URL with updated params
  const buildUrl = useCallback(
    (updates: Partial<TableParams>): string => {
      const newParams = new URLSearchParams(searchParamsString)

      // Merge current params with updates
      const merged = { ...params, ...updates }

      // Update URL params - always include all values for transparency and bookmarkability
      for (const [key, value] of Object.entries(merged)) {
        if (value === undefined || value === null || value === "") {
          newParams.delete(key)
        } else {
          newParams.set(key, String(value))
        }
      }

      const queryString = newParams.toString()
      return queryString ? `${pathname}?${queryString}` : pathname
    },
    [searchParamsString, params, pathname]
  )

  // Track initialization to prevent re-running mount logic
  const hasInitialized = useRef(false)

  // Sync default params to URL on mount if URL is empty
  useEffect(() => {
    if (hasInitialized.current) return
    hasInitialized.current = true

    const hasAnyParams = searchParamsString.length > 0
    if (!hasAnyParams) {
      // Build URL with current (default) params and replace
      const url = buildUrl({})
      router.replace(url, { scroll: false })
    }
  }, [searchParamsString, buildUrl, router])

  // Set a single param
  const setParam = useCallback(
    (key: string, value: string | number | undefined) => {
      const url = buildUrl({ [key]: value })
      router.push(url, { scroll: false })
    },
    [buildUrl, router]
  )

  // Set multiple params
  const setParams = useCallback(
    (updates: Partial<TableParams>) => {
      const url = buildUrl(updates)
      router.push(url, { scroll: false })
    },
    [buildUrl, router]
  )

  // Reset all params to defaults
  const resetParams = useCallback(() => {
    router.push(pathname, { scroll: false })
  }, [pathname, router])

  // Toggle sort for a column
  const toggleSort = useCallback(
    (column: string) => {
      const newSortOrder = params.sortBy === column && params.sortOrder === "asc" ? "desc" : "asc"

      setParams({
        sortBy: column,
        sortOrder: newSortOrder,
        page: 1, // Reset to first page when sorting changes
      })
    },
    [params.sortBy, params.sortOrder, setParams]
  )

  // Check if any non-default filters are active
  const hasActiveFilters = useMemo(() => {
    if (params.search) return true
    if (params.page !== defaultPage) return true
    if (params.limit !== defaultLimit) return true
    if (params.sortBy !== defaultSortBy) return true
    if (params.sortOrder !== defaultSortOrder) return true

    for (const [key, defaultValue] of Object.entries(stableDefaults)) {
      if (params[key] !== defaultValue) return true
    }

    return false
  }, [params, defaultPage, defaultLimit, defaultSortBy, defaultSortOrder, stableDefaults])

  // Memoize return value to prevent unnecessary re-renders in consumers
  return useMemo(
    () => ({
      params,
      setParam,
      setParams,
      resetParams,
      toggleSort,
      hasActiveFilters,
    }),
    [params, setParam, setParams, resetParams, toggleSort, hasActiveFilters]
  )
}
