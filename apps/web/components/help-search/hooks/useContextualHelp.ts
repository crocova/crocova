"use client"

import { useMemo } from "react"
import { usePathname } from "next/navigation"

import { useTranslations } from "@/lib/i18n"

import {
  ContextualHelpLink,
  getContextualHelpForRoute,
  isDashboardRoute,
} from "../utils/routeToHelpMapping"

export interface ContextualHelpArticle {
  path: string
  title: string
}

export interface UseContextualHelpReturn {
  articles: ContextualHelpArticle[]
  isInDashboard: boolean
  hasContextualHelp: boolean
}

/**
 * Hook to get contextual help articles based on the current route
 */
export function useContextualHelp(): UseContextualHelpReturn {
  const pathname = usePathname()
  const t = useTranslations()

  const { articles, isInDashboard } = useMemo(() => {
    const isInDashboard = isDashboardRoute(pathname)
    const helpLinks: ContextualHelpLink[] = isInDashboard ? getContextualHelpForRoute(pathname) : []

    const articles: ContextualHelpArticle[] = helpLinks.map((link) => ({
      path: link.path,
      title: t(link.titleKey),
    }))

    return { articles, isInDashboard }
  }, [pathname, t])

  return {
    articles,
    isInDashboard,
    hasContextualHelp: articles.length > 0,
  }
}
