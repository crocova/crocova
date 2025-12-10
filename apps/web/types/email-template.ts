// Email Template Types - Frontend Only
// Note: These types will be shared with backend in future integration

// ==============================================
// Enums
// ==============================================

export enum TemplateCategory {
  WELCOME = "WELCOME",
  FOLLOW_UP = "FOLLOW_UP",
  REMINDER = "REMINDER",
  CONFIRMATION = "CONFIRMATION",
  REJECTION = "REJECTION",
  INTERVIEW_INVITATION = "INTERVIEW_INVITATION",
  CUSTOM = "CUSTOM",
}

export enum TemplateStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  ARCHIVED = "ARCHIVED",
}

export enum VariableCategory {
  APPLICANT = "APPLICANT",
  JOURNEY = "JOURNEY",
  ORGANIZATION = "ORGANIZATION",
  SYSTEM = "SYSTEM",
}

// ==============================================
// DTOs (matching backend structure)
// ==============================================

export interface EmailTemplateDto {
  id: string
  organizationId: string
  name: string
  subject: string
  body: string
  category: TemplateCategory | string
  status: TemplateStatus | string
  description?: string | null
  variables: string[]
  createdById: string
  updatedById?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface EmailTemplateWithDetailsDto extends EmailTemplateDto {
  createdBy?: {
    id: string
    name: string | null
    email: string
    image?: string | null
  }
  updatedBy?: {
    id: string
    name: string | null
    email: string
    image?: string | null
  } | null
  usageCount?: number
  lastSentAt?: Date | null
}

// ==============================================
// Variables System
// ==============================================

export interface EmailVariable {
  key: string
  syntax: string
  label: string
  category: VariableCategory
  description?: string
  example: string
}

export const EMAIL_VARIABLES: EmailVariable[] = [
  // Applicant variables
  {
    key: "applicantName",
    syntax: "{{applicantName}}",
    label: "Applicant Name",
    category: VariableCategory.APPLICANT,
    description: "The full name of the applicant",
    example: "John Doe",
  },
  {
    key: "applicantEmail",
    syntax: "{{applicantEmail}}",
    label: "Applicant Email",
    category: VariableCategory.APPLICANT,
    description: "The email address of the applicant",
    example: "john@example.com",
  },
  // Journey variables
  {
    key: "journeyTitle",
    syntax: "{{journeyTitle}}",
    label: "Journey Title",
    category: VariableCategory.JOURNEY,
    description: "The title/name of the job position",
    example: "Senior Software Engineer",
  },
  {
    key: "journeyDepartment",
    syntax: "{{journeyDepartment}}",
    label: "Journey Department",
    category: VariableCategory.JOURNEY,
    description: "The department for this position",
    example: "Engineering",
  },
  {
    key: "journeyLocation",
    syntax: "{{journeyLocation}}",
    label: "Journey Location",
    category: VariableCategory.JOURNEY,
    description: "The location for this position",
    example: "Remote (US)",
  },
  // Organization variables
  {
    key: "organizationName",
    syntax: "{{organizationName}}",
    label: "Organization Name",
    category: VariableCategory.ORGANIZATION,
    description: "Your organization's name",
    example: "Acme Corp",
  },
  // System variables
  {
    key: "currentDate",
    syntax: "{{currentDate}}",
    label: "Current Date",
    category: VariableCategory.SYSTEM,
    description: "Today's date (formatted)",
    example: new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  },
]

// ==============================================
// Form State Types
// ==============================================

export interface EmailTemplateFormState {
  name: string
  subject: string
  body: string
  category: TemplateCategory
  status: TemplateStatus
  description: string
}

export interface EmailTemplateFormErrors {
  name?: string
  subject?: string
  body?: string
  category?: string
  status?: string
  description?: string
}

export interface TemplatePreviewData {
  applicantName?: string
  applicantEmail?: string
  journeyTitle?: string
  journeyDepartment?: string
  journeyLocation?: string
  organizationName?: string
  currentDate?: string
}

// ==============================================
// Initial States & Constants
// ==============================================

export const initialEmailTemplateFormState: EmailTemplateFormState = {
  name: "",
  subject: "",
  body: "",
  category: TemplateCategory.CUSTOM,
  status: TemplateStatus.DRAFT,
  description: "",
}

export const initialTemplatePreviewData: TemplatePreviewData = {
  applicantName: "John Doe",
  applicantEmail: "john@example.com",
  journeyTitle: "Senior Software Engineer",
  journeyDepartment: "Engineering",
  journeyLocation: "Remote (US)",
  organizationName: "Acme Corp",
  currentDate: new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }),
}

// ==============================================
// Helper Functions
// ==============================================

/**
 * Replace variables in a template string with actual values
 * Handles both plain {{variable}} syntax and <span data-variable="...">{{variable}}</span> from TipTap
 */
export function replaceVariables(template: string, data: TemplatePreviewData): string {
  let result = template

  EMAIL_VARIABLES.forEach((variable) => {
    const value =
      data[variable.key as keyof TemplatePreviewData] || variable.example || `[${variable.label}]`

    // First: Replace <span data-variable="key">{{key}}</span> with just the value
    // This removes the chip wrapper entirely for clean preview
    const spanRegex = new RegExp(
      `<span[^>]*data-variable="${variable.key}"[^>]*>\\{\\{${variable.key}\\}\\}</span>`,
      "g"
    )
    result = result.replace(spanRegex, value)

    // Second: Replace any remaining plain {{variable}} syntax
    const plainRegex = new RegExp(variable.syntax.replace(/[{}]/g, "\\$&"), "g")
    result = result.replace(plainRegex, value)
  })

  return result
}

/**
 * Get variables grouped by category
 */
export function getVariablesByCategory(): Record<VariableCategory, EmailVariable[]> {
  return EMAIL_VARIABLES.reduce(
    (acc, variable) => {
      if (!acc[variable.category]) {
        acc[variable.category] = []
      }
      acc[variable.category].push(variable)
      return acc
    },
    {} as Record<VariableCategory, EmailVariable[]>
  )
}
