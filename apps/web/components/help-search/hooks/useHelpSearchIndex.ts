"use client"

import { useMemo } from "react"

import Fuse, { IFuseOptions } from "fuse.js"

import { useLocale } from "@/lib/i18n"
import enHelpAdmin from "@/locales/en/help/admin.json"
import enHelpAnalytics from "@/locales/en/help/analytics.json"
import enHelpAvailability from "@/locales/en/help/availability.json"
import enHelpBooking from "@/locales/en/help/booking.json"
import enHelpCommon from "@/locales/en/help/common.json"
import enHelpGettingStarted from "@/locales/en/help/getting-started.json"
import enHelpIntroduction from "@/locales/en/help/introduction.json"
import enHelpJobs from "@/locales/en/help/jobs.json"
import enHelpJourneys from "@/locales/en/help/journeys.json"
import enHelpPools from "@/locales/en/help/pools.json"
import enHelpReminders from "@/locales/en/help/reminders.json"
import enHelpScheduler from "@/locales/en/help/scheduler.json"
import enHelpTemplates from "@/locales/en/help/templates.json"
import enHelpTroubleshooting from "@/locales/en/help/troubleshooting.json"
import esHelpCommon from "@/locales/es/help/common.json"
import esHelpIntroduction from "@/locales/es/help/introduction.json"
import ptBRHelpCommon from "@/locales/pt-BR/help/common.json"
import ptBRHelpIntroduction from "@/locales/pt-BR/help/introduction.json"

import { buildSearchIndex, SearchableArticle } from "../utils/buildSearchIndex"

// Build messages objects for each locale
const enMessages = {
  help: {
    common: enHelpCommon,
    introduction: enHelpIntroduction,
    scheduler: enHelpScheduler,
    gettingStarted: enHelpGettingStarted,
    templates: enHelpTemplates,
    pools: enHelpPools,
    availability: enHelpAvailability,
    booking: enHelpBooking,
    reminders: enHelpReminders,
    troubleshooting: enHelpTroubleshooting,
    jobs: enHelpJobs,
    journeys: enHelpJourneys,
    admin: enHelpAdmin,
    analytics: enHelpAnalytics,
  },
}

const esMessages = {
  help: {
    common: esHelpCommon,
    introduction: esHelpIntroduction,
    scheduler: enHelpScheduler,
    gettingStarted: enHelpGettingStarted,
    templates: enHelpTemplates,
    pools: enHelpPools,
    availability: enHelpAvailability,
    booking: enHelpBooking,
    reminders: enHelpReminders,
    troubleshooting: enHelpTroubleshooting,
    jobs: enHelpJobs,
    journeys: enHelpJourneys,
    admin: enHelpAdmin,
    analytics: enHelpAnalytics,
  },
}

const ptBRMessages = {
  help: {
    common: ptBRHelpCommon,
    introduction: ptBRHelpIntroduction,
    scheduler: enHelpScheduler,
    gettingStarted: enHelpGettingStarted,
    templates: enHelpTemplates,
    pools: enHelpPools,
    availability: enHelpAvailability,
    booking: enHelpBooking,
    reminders: enHelpReminders,
    troubleshooting: enHelpTroubleshooting,
    jobs: enHelpJobs,
    journeys: enHelpJourneys,
    admin: enHelpAdmin,
    analytics: enHelpAnalytics,
  },
}

const messagesByLocale = {
  en: enMessages,
  es: esMessages,
  "pt-BR": ptBRMessages,
} as const

// Fuse.js options for fuzzy search
const fuseOptions: IFuseOptions<SearchableArticle> = {
  keys: [
    { name: "title", weight: 0.4 },
    { name: "description", weight: 0.3 },
    { name: "section", weight: 0.1 },
    { name: "content", weight: 0.2 },
  ],
  threshold: 0.4, // Lower = more strict, Higher = more fuzzy
  includeScore: true,
  includeMatches: true,
  minMatchCharLength: 2,
  ignoreLocation: true, // Search entire content, not just beginning
}

export interface UseHelpSearchIndexReturn {
  fuse: Fuse<SearchableArticle>
  articles: SearchableArticle[]
  getArticleByPath: (path: string) => SearchableArticle | undefined
}

/**
 * Hook to build and cache the Fuse.js search index
 * Builds the index from translation JSON files based on current locale
 */
export function useHelpSearchIndex(): UseHelpSearchIndexReturn {
  const locale = useLocale()

  const { fuse, articles } = useMemo(() => {
    const messages = messagesByLocale[locale] ?? messagesByLocale.en
    const articles = buildSearchIndex(messages)
    const fuse = new Fuse(articles, fuseOptions)
    return { fuse, articles }
  }, [locale])

  const getArticleByPath = useMemo(() => {
    const pathMap = new Map<string, SearchableArticle>()
    for (const article of articles) {
      pathMap.set(article.path, article)
    }
    return (path: string) => pathMap.get(path)
  }, [articles])

  return { fuse, articles, getArticleByPath }
}
