// Maps dashboard routes to relevant help article paths
// This enables contextual help in the dashboard

export interface ContextualHelpLink {
  path: string
  titleKey: string // Translation key for the title
}

// Route patterns to help articles mapping
// Supports both exact matches and prefix patterns
const routeToHelpMapping: Record<string, ContextualHelpLink[]> = {
  // Interview Templates
  "/dashboard/interviews/templates": [
    {
      path: "/help/scheduler/interview-templates/creating-templates",
      titleKey: "help.common.navigation.items.creatingTemplates",
    },
    {
      path: "/help/scheduler/interview-templates/template-settings",
      titleKey: "help.common.navigation.items.templateSettings",
    },
    {
      path: "/help/scheduler/interview-templates/variables-guide",
      titleKey: "help.common.navigation.items.variablesGuide",
    },
    {
      path: "/help/scheduler/interview-templates/best-practices",
      titleKey: "help.common.navigation.items.bestPractices",
    },
  ],

  // Interviewer Pools
  "/dashboard/interviewers": [
    {
      path: "/help/scheduler/interviewer-pools/creating-pools",
      titleKey: "help.common.navigation.items.creatingPools",
    },
    {
      path: "/help/scheduler/interviewer-pools/adding-members",
      titleKey: "help.common.navigation.items.addingMembers",
    },
    {
      path: "/help/scheduler/interviewer-pools/selection-modes",
      titleKey: "help.common.navigation.items.selectionModes",
    },
    {
      path: "/help/scheduler/interviewer-pools/workload-management",
      titleKey: "help.common.navigation.items.workloadManagement",
    },
  ],

  // Availability
  "/dashboard/availability": [
    {
      path: "/help/scheduler/availability/setting-availability",
      titleKey: "help.common.navigation.items.settingAvailability",
    },
    {
      path: "/help/scheduler/availability/blocked-time",
      titleKey: "help.common.navigation.items.blockedTime",
    },
    {
      path: "/help/scheduler/availability/calendar-sync",
      titleKey: "help.common.navigation.items.calendarSync",
    },
  ],

  // Jobs
  "/dashboard/job-postings": [
    { path: "/help/jobs/creating-jobs", titleKey: "help.common.navigation.items.creatingJobs" },
    { path: "/help/jobs/question-groups", titleKey: "help.common.navigation.items.questionGroups" },
    { path: "/help/jobs/career-page", titleKey: "help.common.navigation.items.careerPage" },
    {
      path: "/help/jobs/managing-applications",
      titleKey: "help.common.navigation.items.managingApplications",
    },
  ],

  // Journeys
  "/dashboard/journeys": [
    { path: "/help/journeys/overview", titleKey: "help.common.navigation.items.journeyOverview" },
    {
      path: "/help/journeys/creating-journeys",
      titleKey: "help.common.navigation.items.creatingJourneys",
    },
    { path: "/help/journeys/journey-steps", titleKey: "help.common.navigation.items.journeySteps" },
  ],

  // Candidates / Applications
  "/dashboard/candidates": [
    {
      path: "/help/jobs/managing-applications",
      titleKey: "help.common.navigation.items.managingApplications",
    },
    {
      path: "/help/scheduler/booking/candidate-experience",
      titleKey: "help.common.navigation.items.candidateExperience",
    },
  ],

  // Interviews / Scheduling
  "/dashboard/interviews": [
    {
      path: "/help/scheduler/getting-started/your-first-interview",
      titleKey: "help.common.navigation.items.yourFirstInterview",
    },
    {
      path: "/help/scheduler/booking/self-scheduling",
      titleKey: "help.common.navigation.items.selfScheduling",
    },
    {
      path: "/help/scheduler/booking/rescheduling",
      titleKey: "help.common.navigation.items.rescheduling",
    },
  ],

  // Settings
  "/dashboard/settings": [
    {
      path: "/help/admin/organization-settings",
      titleKey: "help.common.navigation.items.organizationSettings",
    },
    {
      path: "/help/admin/team-management",
      titleKey: "help.common.navigation.items.teamManagement",
    },
    { path: "/help/admin/integrations", titleKey: "help.common.navigation.items.integrations" },
  ],

  // Team / Members
  "/dashboard/team": [
    {
      path: "/help/admin/team-management",
      titleKey: "help.common.navigation.items.teamManagement",
    },
    {
      path: "/help/admin/member-management",
      titleKey: "help.common.navigation.items.memberManagement",
    },
  ],

  // Analytics
  "/dashboard/analytics": [
    {
      path: "/help/analytics/dashboard",
      titleKey: "help.common.navigation.items.dashboardOverview",
    },
    { path: "/help/analytics/reports", titleKey: "help.common.navigation.items.reports" },
  ],

  // Reminders / Notifications
  "/dashboard/notifications": [
    {
      path: "/help/scheduler/reminders/setting-up-reminders",
      titleKey: "help.common.navigation.items.settingUpReminders",
    },
    {
      path: "/help/scheduler/reminders/customizing-notifications",
      titleKey: "help.common.navigation.items.customizingNotifications",
    },
  ],

  // Default dashboard
  "/dashboard": [
    { path: "/help/introduction/quick-start", titleKey: "help.common.navigation.items.quickStart" },
    { path: "/help", titleKey: "help.common.navigation.items.welcome" },
  ],
}

/**
 * Get contextual help links for a given route
 * Supports both exact matches and prefix matching
 */
export function getContextualHelpForRoute(pathname: string): ContextualHelpLink[] {
  // Remove locale prefix if present (e.g., /en/dashboard -> /dashboard)
  const normalizedPath = pathname.replace(/^\/[a-z]{2}(-[A-Z]{2})?/, "")

  // Try exact match first
  if (routeToHelpMapping[normalizedPath]) {
    return routeToHelpMapping[normalizedPath]
  }

  // Try prefix matching for nested routes
  const matchingPrefixes = Object.keys(routeToHelpMapping)
    .filter((route) => normalizedPath.startsWith(route) && route !== "/dashboard")
    .sort((a, b) => b.length - a.length) // Longest match first

  if (matchingPrefixes.length > 0) {
    return routeToHelpMapping[matchingPrefixes[0]]
  }

  // Fallback to dashboard default
  return routeToHelpMapping["/dashboard"] ?? []
}

/**
 * Check if the current route is within the dashboard
 */
export function isDashboardRoute(pathname: string): boolean {
  const normalizedPath = pathname.replace(/^\/[a-z]{2}(-[A-Z]{2})?/, "")
  return normalizedPath.startsWith("/dashboard")
}
