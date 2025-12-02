"use client"

import { useCallback, useEffect, useState } from "react"

const STORAGE_KEY = "sidebar-sections-state"

interface UseSidebarSectionsReturn {
  expandedSections: Set<string>
  toggleSection: (id: string) => void
  expandSection: (id: string) => void
  collapseSection: (id: string) => void
  isExpanded: (id: string) => boolean
  expandAll: (ids: string[]) => void
  collapseAll: () => void
}

export function useSidebarSections(defaultExpanded: string[] = []): UseSidebarSectionsReturn {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    () => new Set(defaultExpanded)
  )
  const [isHydrated, setIsHydrated] = useState(false)

  // Load from localStorage after hydration
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Record<string, boolean>
        const expandedIds = Object.keys(parsed).filter((k) => parsed[k])
        setExpandedSections(new Set(expandedIds))
      } catch (e) {
        console.error("Failed to parse sidebar sections state:", e)
      }
    }
    setIsHydrated(true)
  }, [])

  // Persist to localStorage
  useEffect(() => {
    if (!isHydrated) return

    const state: Record<string, boolean> = {}
    expandedSections.forEach((id) => {
      state[id] = true
    })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [expandedSections, isHydrated])

  const toggleSection = useCallback((id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  const expandSection = useCallback((id: string) => {
    setExpandedSections((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }, [])

  const collapseSection = useCallback((id: string) => {
    setExpandedSections((prev) => {
      if (!prev.has(id)) return prev
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  const isExpanded = useCallback(
    (id: string) => {
      return expandedSections.has(id)
    },
    [expandedSections]
  )

  const expandAll = useCallback((ids: string[]) => {
    setExpandedSections(new Set(ids))
  }, [])

  const collapseAll = useCallback(() => {
    setExpandedSections(new Set())
  }, [])

  return {
    expandedSections,
    toggleSection,
    expandSection,
    collapseSection,
    isExpanded,
    expandAll,
    collapseAll,
  }
}
