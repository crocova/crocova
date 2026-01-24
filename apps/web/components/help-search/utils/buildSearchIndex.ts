import { navigationConfig } from "@/components/help/navigation-config"

export interface SearchableArticle {
  id: string
  path: string
  title: string
  description: string
  section: string
  sectionIcon: string
  content: string
  breadcrumb: string[]
}

interface TranslationMessages {
  help: {
    common: {
      navigation: {
        sections: Record<string, string>
        items: Record<string, string>
      }
    }
    introduction?: Record<string, unknown>
    scheduler?: Record<string, unknown>
    gettingStarted?: Record<string, unknown>
    templates?: Record<string, unknown>
    pools?: Record<string, unknown>
    availability?: Record<string, unknown>
    booking?: Record<string, unknown>
    reminders?: Record<string, unknown>
    troubleshooting?: Record<string, unknown>
    jobs?: Record<string, unknown>
    journeys?: Record<string, unknown>
    admin?: Record<string, unknown>
    analytics?: Record<string, unknown>
    search?: Record<string, unknown>
  }
}

// Map navigation paths to translation keys
const pathToTranslationKey: Record<string, { namespace: string; key: string }> = {
  "/help": { namespace: "introduction", key: "welcome" },
  "/help/introduction/quick-start": { namespace: "introduction", key: "quickStart" },
  "/help/introduction/glossary": { namespace: "introduction", key: "glossary" },
  "/help/scheduler": { namespace: "scheduler", key: "overview" },
  "/help/scheduler/getting-started/your-first-interview": {
    namespace: "gettingStarted",
    key: "yourFirstInterview",
  },
  "/help/scheduler/getting-started/scheduling-basics": {
    namespace: "gettingStarted",
    key: "schedulingBasics",
  },
  "/help/scheduler/interview-templates/creating-templates": {
    namespace: "templates",
    key: "creatingTemplates",
  },
  "/help/scheduler/interview-templates/template-settings": {
    namespace: "templates",
    key: "templateSettings",
  },
  "/help/scheduler/interview-templates/variables-guide": {
    namespace: "templates",
    key: "variablesGuide",
  },
  "/help/scheduler/interview-templates/best-practices": {
    namespace: "templates",
    key: "bestPractices",
  },
  "/help/scheduler/interviewer-pools/creating-pools": { namespace: "pools", key: "creatingPools" },
  "/help/scheduler/interviewer-pools/adding-members": { namespace: "pools", key: "addingMembers" },
  "/help/scheduler/interviewer-pools/selection-modes": {
    namespace: "pools",
    key: "selectionModes",
  },
  "/help/scheduler/interviewer-pools/workload-management": {
    namespace: "pools",
    key: "workloadManagement",
  },
  "/help/scheduler/availability/setting-availability": {
    namespace: "availability",
    key: "settingAvailability",
  },
  "/help/scheduler/availability/blocked-time": { namespace: "availability", key: "blockedTime" },
  "/help/scheduler/availability/timezone-guide": {
    namespace: "availability",
    key: "timezoneGuide",
  },
  "/help/scheduler/availability/calendar-sync": { namespace: "availability", key: "calendarSync" },
  "/help/scheduler/booking/self-scheduling": { namespace: "booking", key: "selfScheduling" },
  "/help/scheduler/booking/candidate-experience": {
    namespace: "booking",
    key: "candidateExperience",
  },
  "/help/scheduler/booking/rescheduling": { namespace: "booking", key: "rescheduling" },
  "/help/scheduler/booking/cancellations": { namespace: "booking", key: "cancellations" },
  "/help/scheduler/reminders/setting-up-reminders": {
    namespace: "reminders",
    key: "settingUpReminders",
  },
  "/help/scheduler/reminders/customizing-notifications": {
    namespace: "reminders",
    key: "customizingNotifications",
  },
  "/help/scheduler/troubleshooting/common-issues": {
    namespace: "troubleshooting",
    key: "commonIssues",
  },
  "/help/scheduler/troubleshooting/faq": { namespace: "troubleshooting", key: "faq" },
  "/help/jobs/creating-jobs": { namespace: "jobs", key: "creatingJobs" },
  "/help/jobs/question-groups": { namespace: "jobs", key: "questionGroups" },
  "/help/jobs/career-page": { namespace: "jobs", key: "careerPage" },
  "/help/jobs/managing-applications": { namespace: "jobs", key: "managingApplications" },
  "/help/journeys/overview": { namespace: "journeys", key: "overview" },
  "/help/journeys/creating-journeys": { namespace: "journeys", key: "creatingJourneys" },
  "/help/journeys/journey-steps": { namespace: "journeys", key: "journeySteps" },
  "/help/journeys/notifications": { namespace: "journeys", key: "notifications" },
  "/help/journeys/managing-executions": { namespace: "journeys", key: "managingExecutions" },
  "/help/admin/organization-settings": { namespace: "admin", key: "organizationSettings" },
  "/help/admin/team-management": { namespace: "admin", key: "teamManagement" },
  "/help/admin/member-management": { namespace: "admin", key: "memberManagement" },
  "/help/admin/integrations": { namespace: "admin", key: "integrations" },
  "/help/analytics/dashboard": { namespace: "analytics", key: "dashboard" },
  "/help/analytics/reports": { namespace: "analytics", key: "reports" },
}

// Extract all text content from a nested object
function extractTextContent(obj: unknown, texts: string[] = []): string[] {
  if (typeof obj === "string") {
    texts.push(obj)
  } else if (Array.isArray(obj)) {
    for (const item of obj) {
      extractTextContent(item, texts)
    }
  } else if (obj && typeof obj === "object") {
    for (const value of Object.values(obj)) {
      extractTextContent(value, texts)
    }
  }
  return texts
}

// Get title and description from translation data
function getArticleMetadata(
  data: Record<string, unknown> | undefined,
  t: (key: string) => string,
  itemTitleKey: string
): { title: string; description: string; content: string } {
  if (!data) {
    return { title: t(itemTitleKey), description: "", content: "" }
  }

  // Try to get meta title/description first
  const meta = data.meta as { title?: string; description?: string } | undefined
  const title = meta?.title ?? (data.title as string | undefined) ?? t(itemTitleKey)
  const description = meta?.description ?? (data.lead as string | undefined) ?? ""

  // Extract all text for full-text search
  const allTexts = extractTextContent(data)
  const content = allTexts.join(" ").slice(0, 5000) // Limit content size

  return { title, description, content }
}

// Build the search index from translation messages
export function buildSearchIndex(messages: TranslationMessages): SearchableArticle[] {
  const articles: SearchableArticle[] = []

  // Helper to get translations
  const t = (key: string): string => {
    const keys = key.split(".")
    let value: unknown = messages
    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = (value as Record<string, unknown>)[k]
      } else {
        return key
      }
    }
    return typeof value === "string" ? value : key
  }

  // Iterate through navigation config to build articles
  for (const section of navigationConfig) {
    const sectionTitle = t(section.titleKey)
    const sectionIcon = section.iconKey

    for (const item of section.items) {
      const mapping = pathToTranslationKey[item.path]
      if (!mapping) continue

      const namespace = mapping.namespace as keyof typeof messages.help
      const data = messages.help[namespace]
      const articleData =
        data && typeof data === "object"
          ? (data as Record<string, unknown>)[mapping.key]
          : undefined

      const { title, description, content } = getArticleMetadata(
        articleData as Record<string, unknown> | undefined,
        t,
        item.titleKey
      )

      // Create breadcrumb
      const breadcrumb = [sectionTitle]
      if (item.path !== "/help" && item.path !== "/help/scheduler") {
        breadcrumb.push(title)
      }

      articles.push({
        id: `${mapping.namespace}-${mapping.key}`,
        path: item.path,
        title,
        description,
        section: sectionTitle,
        sectionIcon,
        content,
        breadcrumb,
      })
    }
  }

  return articles
}

// Popular articles for empty state (these are paths)
export const popularArticlePaths = [
  "/help/introduction/quick-start",
  "/help/scheduler/interview-templates/creating-templates",
  "/help/scheduler/availability/setting-availability",
  "/help/scheduler/troubleshooting/faq",
]
