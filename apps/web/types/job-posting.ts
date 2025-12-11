import type {
  CreateJobPostingLocationDto,
  CustomFieldDto,
  CustomFieldType,
  FixedFieldConfig,
  JobPostingLocationDto,
  JobPostingStatus,
} from "@crocova/types"

// Fixed field keys for ordering
export type FixedFieldKey = "name" | "email" | "cv" | "phone"

// Preview layout options
export type PreviewLayout = "classic" | "modern"

// =============================================================================
// Job Page Props - Shared interface for real pages and preview
// =============================================================================

export interface JobPageProps {
  // Job info
  readonly title: string
  readonly description: string
  readonly departmentName?: string
  readonly locations?: JobPostingLocationDto[]

  // Organization info
  readonly organizationName?: string
  readonly organizationLogo?: string | null

  // Form fields
  readonly fixedFields: {
    name: FixedFieldConfig
    email: FixedFieldConfig
    cv: FixedFieldConfig
    phone: FixedFieldConfig
  }
  readonly fixedFieldsOrder: FixedFieldKey[]
  readonly customFields: CustomFieldFormState[]

  // AI Fast Review mode
  readonly fastTrack: boolean

  // Mode: preview (disabled interactions) vs live (functional form)
  readonly mode: "preview" | "live"

  // Optional: for live mode form submission
  readonly onSubmit?: (data: Record<string, string>) => void

  // Optional: callback when CV file is selected
  readonly onFileSelect?: (file: File | null) => void
}

// Form state for creating/editing job postings
export interface JobPostingFormState {
  title: string
  description: string
  internalNotes: string
  status: JobPostingStatus
  departmentId: string | null
  departmentName?: string // For display only (from API)
  locations: CreateJobPostingLocationDto[]
  fixedFields: {
    name: FixedFieldConfig
    email: FixedFieldConfig
    cv: FixedFieldConfig
    phone: FixedFieldConfig
  }
  fixedFieldsOrder: FixedFieldKey[]
  customFields: CustomFieldFormState[]
  previewLayout: PreviewLayout
  fastTrack: boolean
}

// Custom field form state (includes temporary ID for drag & drop)
export interface CustomFieldFormState {
  id: string
  type: CustomFieldType
  label: string
  placeholder: string
  required: boolean
  options: CustomFieldOptionFormState[]
}

export interface CustomFieldOptionFormState {
  id: string
  label: string
  value: string
}

// Validation errors
export interface JobPostingFormErrors {
  title?: string
  description?: string
  department?: string
  locations?: string
  customFields?: Record<string, CustomFieldErrors>
}

export interface CustomFieldErrors {
  label?: string
  options?: string
}

// Filter/sort state for job posting list
export interface JobPostingListFilters {
  status: JobPostingStatus | "ALL"
  search: string
}

// Initial form state
export const initialJobPostingFormState: JobPostingFormState = {
  title: "",
  description: "",
  internalNotes: "",
  status: "DRAFT" as JobPostingStatus,
  departmentId: null,
  departmentName: undefined,
  locations: [],
  fixedFields: {
    name: { enabled: true, required: true },
    email: { enabled: true, required: true },
    cv: { enabled: true, required: true },
    phone: { enabled: false, required: false },
  },
  fixedFieldsOrder: ["name", "email", "cv", "phone"],
  customFields: [],
  previewLayout: "classic",
  fastTrack: false,
}

// Helper to convert CustomFieldDto to CustomFieldFormState
export function toCustomFieldFormState(field: CustomFieldDto): CustomFieldFormState {
  return {
    id: field.id,
    type: field.type,
    label: field.label,
    placeholder: field.placeholder || "",
    required: field.required,
    options: (field.options || []).map((opt) => ({
      id: opt.id,
      label: opt.label,
      value: opt.value,
    })),
  }
}

// Helper to convert CustomFieldFormState to CustomFieldInputDto (for API create/update)
export function toCustomFieldDto(field: CustomFieldFormState, order: number) {
  return {
    id: field.id,
    type: field.type,
    label: field.label,
    placeholder: field.placeholder || undefined,
    required: field.required,
    order,
    options:
      field.options.length > 0
        ? field.options.map((opt, idx) => ({
            id: opt.id,
            label: opt.label,
            value: opt.value,
            order: idx,
          }))
        : undefined,
  }
}
