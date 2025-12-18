"use client"

import { useCallback, useMemo, useState } from "react"

export type TableDensity = "compact" | "comfortable" | "spacious"

export interface TableSettings {
  itemsPerPage: number
  visibleColumns: string[]
  density: TableDensity
}

const DEFAULT_SETTINGS: TableSettings = {
  itemsPerPage: 20,
  visibleColumns: [], // Empty means "show all"
  density: "comfortable",
}

function getStorageKey(tableId: string): string {
  return `table-settings-${tableId}`
}

/**
 * Hook to manage table settings with localStorage persistence
 * Persists items per page, visible columns, and density per table
 *
 * Uses synchronous initialization to prevent flash/flicker on load
 */
export function useTableSettings(tableId: string) {
  // Initialize synchronously from localStorage to prevent flash (SSR-safe)
  const [settings, setSettings] = useState<TableSettings>(() => {
    if (typeof window === "undefined") return DEFAULT_SETTINGS
    try {
      const stored = localStorage.getItem(getStorageKey(tableId))
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<TableSettings>
        return { ...DEFAULT_SETTINGS, ...parsed }
      }
    } catch {
      // Ignore localStorage errors
    }
    return DEFAULT_SETTINGS
  })

  // Already loaded synchronously on client, true immediately
  const isLoaded = typeof window !== "undefined"

  // Persist settings to localStorage
  const persistSettings = useCallback(
    (newSettings: TableSettings) => {
      try {
        localStorage.setItem(getStorageKey(tableId), JSON.stringify(newSettings))
      } catch (e) {
        console.error(`Failed to save table settings for ${tableId}:`, e)
      }
    },
    [tableId]
  )

  // Update items per page
  const setItemsPerPage = useCallback(
    (count: number) => {
      setSettings((prev) => {
        const next = { ...prev, itemsPerPage: count }
        persistSettings(next)
        return next
      })
    },
    [persistSettings]
  )

  // Update visible columns
  const setVisibleColumns = useCallback(
    (columns: string[]) => {
      setSettings((prev) => {
        const next = { ...prev, visibleColumns: columns }
        persistSettings(next)
        return next
      })
    },
    [persistSettings]
  )

  // Update density
  const setDensity = useCallback(
    (density: TableDensity) => {
      setSettings((prev) => {
        const next = { ...prev, density }
        persistSettings(next)
        return next
      })
    },
    [persistSettings]
  )

  // Reset to defaults
  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    try {
      localStorage.removeItem(getStorageKey(tableId))
    } catch (e) {
      console.error(`Failed to reset table settings for ${tableId}:`, e)
    }
  }, [tableId])

  // Memoize return value to prevent unnecessary re-renders
  return useMemo(
    () => ({
      settings,
      isLoaded,
      setItemsPerPage,
      setVisibleColumns,
      setDensity,
      resetSettings,
    }),
    [settings, isLoaded, setItemsPerPage, setVisibleColumns, setDensity, resetSettings]
  )
}
