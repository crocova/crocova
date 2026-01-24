import { ReactNode } from "react"

// Icons for navigation sections
export const sectionIcons: Record<string, ReactNode> = {
  getStarted: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 10V3L4 14h7v7l9-11h-7z"
      />
    </svg>
  ),
  smartScheduler: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  ),
  gettingStarted: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
      />
    </svg>
  ),
  interviewTemplates: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
      />
    </svg>
  ),
  interviewerPools: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
      />
    </svg>
  ),
  availability: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  booking: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
      />
    </svg>
  ),
  reminders: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    </svg>
  ),
  troubleshooting: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  jobs: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  ),
  journeys: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
      />
    </svg>
  ),
  admin: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  ),
  analytics: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  ),
}

// Navigation structure using translation keys
export const navigationConfig = [
  {
    titleKey: "help.common.navigation.sections.getStarted",
    iconKey: "getStarted",
    items: [
      { titleKey: "help.common.navigation.items.welcome", path: "/help" },
      {
        titleKey: "help.common.navigation.items.quickStart",
        path: "/help/introduction/quick-start",
      },
      { titleKey: "help.common.navigation.items.glossary", path: "/help/introduction/glossary" },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.smartScheduler",
    iconKey: "smartScheduler",
    items: [{ titleKey: "help.common.navigation.items.overview", path: "/help/scheduler" }],
  },
  {
    titleKey: "help.common.navigation.sections.gettingStarted",
    iconKey: "gettingStarted",
    items: [
      {
        titleKey: "help.common.navigation.items.yourFirstInterview",
        path: "/help/scheduler/getting-started/your-first-interview",
      },
      {
        titleKey: "help.common.navigation.items.schedulingBasics",
        path: "/help/scheduler/getting-started/scheduling-basics",
      },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.interviewTemplates",
    iconKey: "interviewTemplates",
    items: [
      {
        titleKey: "help.common.navigation.items.creatingTemplates",
        path: "/help/scheduler/interview-templates/creating-templates",
      },
      {
        titleKey: "help.common.navigation.items.templateSettings",
        path: "/help/scheduler/interview-templates/template-settings",
      },
      {
        titleKey: "help.common.navigation.items.variablesGuide",
        path: "/help/scheduler/interview-templates/variables-guide",
      },
      {
        titleKey: "help.common.navigation.items.bestPractices",
        path: "/help/scheduler/interview-templates/best-practices",
      },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.interviewerPools",
    iconKey: "interviewerPools",
    items: [
      {
        titleKey: "help.common.navigation.items.creatingPools",
        path: "/help/scheduler/interviewer-pools/creating-pools",
      },
      {
        titleKey: "help.common.navigation.items.addingMembers",
        path: "/help/scheduler/interviewer-pools/adding-members",
      },
      {
        titleKey: "help.common.navigation.items.selectionModes",
        path: "/help/scheduler/interviewer-pools/selection-modes",
      },
      {
        titleKey: "help.common.navigation.items.workloadManagement",
        path: "/help/scheduler/interviewer-pools/workload-management",
      },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.availability",
    iconKey: "availability",
    items: [
      {
        titleKey: "help.common.navigation.items.settingAvailability",
        path: "/help/scheduler/availability/setting-availability",
      },
      {
        titleKey: "help.common.navigation.items.blockedTime",
        path: "/help/scheduler/availability/blocked-time",
      },
      {
        titleKey: "help.common.navigation.items.timezoneGuide",
        path: "/help/scheduler/availability/timezone-guide",
      },
      {
        titleKey: "help.common.navigation.items.calendarSync",
        path: "/help/scheduler/availability/calendar-sync",
      },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.booking",
    iconKey: "booking",
    items: [
      {
        titleKey: "help.common.navigation.items.selfScheduling",
        path: "/help/scheduler/booking/self-scheduling",
      },
      {
        titleKey: "help.common.navigation.items.candidateExperience",
        path: "/help/scheduler/booking/candidate-experience",
      },
      {
        titleKey: "help.common.navigation.items.rescheduling",
        path: "/help/scheduler/booking/rescheduling",
      },
      {
        titleKey: "help.common.navigation.items.cancellations",
        path: "/help/scheduler/booking/cancellations",
      },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.reminders",
    iconKey: "reminders",
    items: [
      {
        titleKey: "help.common.navigation.items.settingUpReminders",
        path: "/help/scheduler/reminders/setting-up-reminders",
      },
      {
        titleKey: "help.common.navigation.items.customizingNotifications",
        path: "/help/scheduler/reminders/customizing-notifications",
      },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.troubleshooting",
    iconKey: "troubleshooting",
    items: [
      {
        titleKey: "help.common.navigation.items.commonIssues",
        path: "/help/scheduler/troubleshooting/common-issues",
      },
      { titleKey: "help.common.navigation.items.faq", path: "/help/scheduler/troubleshooting/faq" },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.jobs",
    iconKey: "jobs",
    items: [
      {
        titleKey: "help.common.navigation.items.creatingJobs",
        path: "/help/jobs/creating-jobs",
      },
      {
        titleKey: "help.common.navigation.items.questionGroups",
        path: "/help/jobs/question-groups",
      },
      {
        titleKey: "help.common.navigation.items.careerPage",
        path: "/help/jobs/career-page",
      },
      {
        titleKey: "help.common.navigation.items.managingApplications",
        path: "/help/jobs/managing-applications",
      },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.journeys",
    iconKey: "journeys",
    items: [
      {
        titleKey: "help.common.navigation.items.journeyOverview",
        path: "/help/journeys/overview",
      },
      {
        titleKey: "help.common.navigation.items.creatingJourneys",
        path: "/help/journeys/creating-journeys",
      },
      {
        titleKey: "help.common.navigation.items.journeySteps",
        path: "/help/journeys/journey-steps",
      },
      {
        titleKey: "help.common.navigation.items.journeyNotifications",
        path: "/help/journeys/notifications",
      },
      {
        titleKey: "help.common.navigation.items.managingExecutions",
        path: "/help/journeys/managing-executions",
      },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.admin",
    iconKey: "admin",
    items: [
      {
        titleKey: "help.common.navigation.items.organizationSettings",
        path: "/help/admin/organization-settings",
      },
      {
        titleKey: "help.common.navigation.items.teamManagement",
        path: "/help/admin/team-management",
      },
      {
        titleKey: "help.common.navigation.items.memberManagement",
        path: "/help/admin/member-management",
      },
      {
        titleKey: "help.common.navigation.items.integrations",
        path: "/help/admin/integrations",
      },
    ],
  },
  {
    titleKey: "help.common.navigation.sections.analytics",
    iconKey: "analytics",
    items: [
      {
        titleKey: "help.common.navigation.items.dashboardOverview",
        path: "/help/analytics/dashboard",
      },
      {
        titleKey: "help.common.navigation.items.reports",
        path: "/help/analytics/reports",
      },
    ],
  },
]
