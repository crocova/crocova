import type { StatusConfig } from "./types"

// Pre-defined status configurations for Job Posting
export const JOB_POSTING_STATUS_CONFIG: Record<"PUBLISHED" | "DRAFT" | "CLOSED", StatusConfig> = {
  PUBLISHED: {
    label: "Published",
    bgClass: "bg-green-50",
    textClass: "text-green-700",
    dotClass: "bg-green-500",
  },
  DRAFT: {
    label: "Draft",
    bgClass: "bg-yellow-50",
    textClass: "text-yellow-700",
    dotClass: "bg-yellow-500",
  },
  CLOSED: {
    label: "Closed",
    bgClass: "bg-gray-100",
    textClass: "text-gray-600",
    dotClass: "bg-gray-400",
  },
}

// Pre-defined status configurations for Journey
export const JOURNEY_STATUS_CONFIG: Record<
  "ACTIVE" | "DRAFT" | "PAUSED" | "ARCHIVED",
  StatusConfig
> = {
  ACTIVE: {
    label: "Active",
    bgClass: "bg-green-100",
    textClass: "text-green-700",
    dotClass: "bg-green-500",
  },
  DRAFT: {
    label: "Draft",
    bgClass: "bg-amber-100",
    textClass: "text-amber-700",
    dotClass: "bg-amber-500",
  },
  PAUSED: {
    label: "Paused",
    bgClass: "bg-gray-100",
    textClass: "text-gray-700",
    dotClass: "bg-gray-400",
  },
  ARCHIVED: {
    label: "Archived",
    bgClass: "bg-red-100",
    textClass: "text-red-700",
    dotClass: "bg-red-500",
  },
}

// Pre-defined status configurations for Email Template
export const EMAIL_TEMPLATE_STATUS_CONFIG: Record<
  "PUBLISHED" | "DRAFT" | "ARCHIVED",
  StatusConfig
> = {
  PUBLISHED: {
    label: "Published",
    bgClass: "bg-green-50",
    textClass: "text-green-700",
    dotClass: "bg-green-500",
  },
  DRAFT: {
    label: "Draft",
    bgClass: "bg-yellow-50",
    textClass: "text-yellow-700",
    dotClass: "bg-yellow-500",
  },
  ARCHIVED: {
    label: "Archived",
    bgClass: "bg-gray-100",
    textClass: "text-gray-600",
    dotClass: "bg-gray-400",
  },
}

// Helper to get status config with translated label
export function getStatusConfig<T extends string>(
  status: T,
  configs: Record<T, StatusConfig>,
  translatedLabel: string
): StatusConfig {
  const config = configs[status]
  return {
    ...config,
    label: translatedLabel,
  }
}
