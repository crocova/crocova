"use client"

import { useMemo } from "react"

import Fuse, { IFuseOptions } from "fuse.js"

import { useTranslations } from "@/lib/i18n"

import { DashboardSection, dashboardSectionsConfig } from "../utils/dashboardSectionsConfig"

export interface SearchableDashboardSection extends DashboardSection {
  title: string
  searchableText: string
}

// Fuse.js options for fuzzy search on dashboard sections
const fuseOptions: IFuseOptions<SearchableDashboardSection> = {
  keys: [
    { name: "title", weight: 0.5 },
    { name: "searchableText", weight: 0.3 },
    { name: "keywords", weight: 0.2 },
  ],
  threshold: 0.3,
  includeScore: true,
  minMatchCharLength: 1,
  ignoreLocation: true,
}

export interface SectionSearchResult {
  section: SearchableDashboardSection
  score: number
}

export interface UseDashboardSectionsReturn {
  sections: SearchableDashboardSection[]
  searchSections: (query: string) => SectionSearchResult[]
}

/**
 * Hook to build and search dashboard sections with Fuse.js
 */
export function useDashboardSections(): UseDashboardSectionsReturn {
  const t = useTranslations()

  const { sections, fuse } = useMemo(() => {
    // Build searchable sections with translated titles
    const sections: SearchableDashboardSection[] = dashboardSectionsConfig.map((section) => {
      const title = t(section.titleKey)
      return {
        ...section,
        title,
        // Combine title and keywords for better search
        searchableText: [title, ...section.keywords].join(" "),
      }
    })

    const fuse = new Fuse(sections, fuseOptions)
    return { sections, fuse }
  }, [t])

  const searchSections = useMemo(() => {
    return (query: string): SectionSearchResult[] => {
      if (!query.trim()) return []

      const results = fuse.search(query)
      return results.map((result) => ({
        section: result.item,
        score: result.score ?? 0,
      }))
    }
  }, [fuse])

  return { sections, searchSections }
}
