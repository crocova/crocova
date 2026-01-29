import { ReactNode } from "react"

import {
  BarChartIcon,
  BellIcon,
  BriefcaseIcon,
  GlobeIcon,
  InterviewersIcon,
  InvitationsIcon,
  JourneyIcon,
  LayersIcon,
  MailIcon,
  MembersIcon,
  OrganizationIcon,
  TeamsIcon,
  UsersIcon,
} from "@/components/ui-v3/atoms/icons"

export interface DashboardSection {
  id: string
  path: string
  titleKey: string
  icon: ReactNode
  keywords: string[]
  category: "main" | "jobs" | "interviews" | "admin" | "user"
}

// Static configuration for all dashboard sections
// The icon sizes are intentionally small (xs) for the search results
export const dashboardSectionsConfig: DashboardSection[] = [
  // Main sections
  {
    id: "journeys",
    path: "/dashboard/journeys",
    titleKey: "navigation.journeys",
    icon: <JourneyIcon size="xs" />,
    keywords: ["journeys", "pipeline", "workflow", "automation", "hiring flow", "process"],
    category: "main",
  },
  // Jobs sections
  {
    id: "career-page",
    path: "/dashboard/career-page",
    titleKey: "navigation.careerPage",
    icon: <GlobeIcon size="xs" />,
    keywords: ["career", "careers", "page", "website", "public", "jobs page", "portal"],
    category: "jobs",
  },
  {
    id: "job-postings",
    path: "/dashboard/job-postings",
    titleKey: "navigation.jobPostings",
    icon: <BriefcaseIcon size="xs" />,
    keywords: ["job", "jobs", "postings", "positions", "openings", "listings", "vacancies"],
    category: "jobs",
  },
  {
    id: "job-questions",
    path: "/dashboard/job-questions",
    titleKey: "navigation.jobQuestions",
    icon: <LayersIcon size="xs" />,
    keywords: ["questions", "groups", "application", "form", "fields", "custom questions"],
    category: "jobs",
  },
  // Email
  {
    id: "email-templates",
    path: "/dashboard/email-templates",
    titleKey: "navigation.emailTemplates",
    icon: <MailIcon size="xs" />,
    keywords: ["email", "templates", "mail", "message", "notification", "communication"],
    category: "main",
  },
  // Interviews sections
  {
    id: "interviewer-pools",
    path: "/dashboard/interviewers",
    titleKey: "navigation.interviewerPool",
    icon: <InterviewersIcon size="xs" />,
    keywords: ["interviewers", "pool", "panel", "team", "people", "availability"],
    category: "interviews",
  },
  {
    id: "interview-templates",
    path: "/dashboard/interviews/templates",
    titleKey: "navigation.interviewTemplates",
    icon: <LayersIcon size="xs" />,
    keywords: ["interview", "templates", "format", "configuration", "meeting", "schedule"],
    category: "interviews",
  },
  {
    id: "reminders",
    path: "/dashboard/interviews/reminders",
    titleKey: "navigation.reminders",
    icon: <BellIcon size="xs" />,
    keywords: ["reminders", "notifications", "alerts", "reminder", "before interview"],
    category: "interviews",
  },
  // Analytics
  {
    id: "analytics",
    path: "/dashboard/analytics",
    titleKey: "navigation.analytics",
    icon: <BarChartIcon size="xs" />,
    keywords: ["analytics", "reports", "metrics", "dashboard", "data", "statistics", "insights"],
    category: "main",
  },
  // Admin sections
  {
    id: "teams",
    path: "/dashboard/teams",
    titleKey: "navigation.teams",
    icon: <TeamsIcon size="xs" />,
    keywords: ["teams", "groups", "departments", "organize", "structure"],
    category: "admin",
  },
  {
    id: "members",
    path: "/dashboard/members",
    titleKey: "navigation.members",
    icon: <MembersIcon size="xs" />,
    keywords: ["members", "users", "people", "colleagues", "team members", "staff"],
    category: "admin",
  },
  {
    id: "invitations",
    path: "/dashboard/invitations",
    titleKey: "navigation.invitations",
    icon: <InvitationsIcon size="xs" />,
    keywords: ["invitations", "invite", "pending", "new members", "add users"],
    category: "admin",
  },
  {
    id: "settings",
    path: "/dashboard/settings",
    titleKey: "navigation.organization",
    icon: <OrganizationIcon size="xs" />,
    keywords: ["settings", "organization", "company", "preferences", "configuration"],
    category: "admin",
  },
  // User section
  {
    id: "account",
    path: "/dashboard/account",
    titleKey: "navigation.account",
    icon: <UsersIcon size="xs" />,
    keywords: ["account", "profile", "my account", "personal", "user settings"],
    category: "user",
  },
]
