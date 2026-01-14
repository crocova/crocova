import type {
  CreateJobPostingLocationDto,
  CustomFieldDto,
  CustomFieldType,
  ExpandedCustomFieldDto,
  FixedFieldConfig,
  JobPostingLocationDto,
  JobPostingStatus,
  QuestionGroupReferenceDto,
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
  readonly questionGroupReferences?: QuestionGroupReferenceFormState[]

  // For preview: unified sortable items (custom fields + references in order)
  // When provided, components should render items in this order instead of separate arrays
  readonly sortableItems?: SortableFormItem[]

  // AI Fast Review mode
  readonly fastTrack: boolean

  // Mode: preview (disabled interactions) vs live (functional form)
  readonly mode: "preview" | "live"

  // Optional: for live mode form submission
  readonly onSubmit?: (data: Record<string, string>) => void

  // Optional: callback when CV file is selected
  readonly onFileSelect?: (file: File | null) => void

  // Optional: URL to careers page for back navigation
  readonly careersUrl?: string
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
  customFields: CustomFieldFormState[] // Inline one-off questions
  questionGroupReferences: QuestionGroupReferenceFormState[] // Referenced question groups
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
  order: number
  options: CustomFieldOptionFormState[]
}

export interface CustomFieldOptionFormState {
  id: string
  label: string
  value: string
}

// Question item for preview (subset of full question data)
export interface QuestionItemPreview {
  id: string
  type: string
  label: string
  placeholder?: string
  required: boolean
  options?: Array<{ id: string; label: string; value: string }>
}

// Question group reference form state (for referenced question groups)
export interface QuestionGroupReferenceFormState {
  id: string // Reference ID
  questionGroupId: string
  questionGroupName: string
  questionGroupDescription?: string | null
  questionCount: number
  order: number
  // Questions for preview purposes (optional, only used in form builder preview)
  questions?: QuestionItemPreview[]
}

// =============================================================================
// Sortable Form Items - Unified drag-and-drop for custom fields + references
// =============================================================================

// Discriminated union for unified sortable list
export type SortableFormItem =
  | { itemType: "customField"; id: string; order: number; data: CustomFieldFormState }
  | {
      itemType: "questionGroupRef"
      id: string
      order: number
      data: QuestionGroupReferenceFormState
    }

// Type guards
export function isCustomFieldItem(
  item: SortableFormItem
): item is Extract<SortableFormItem, { itemType: "customField" }> {
  return item.itemType === "customField"
}

export function isQuestionGroupRefItem(
  item: SortableFormItem
): item is Extract<SortableFormItem, { itemType: "questionGroupRef" }> {
  return item.itemType === "questionGroupRef"
}

// Convert separate arrays to unified sortable items
export function toSortableItems(
  customFields: CustomFieldFormState[],
  references: QuestionGroupReferenceFormState[]
): SortableFormItem[] {
  const customFieldItems: SortableFormItem[] = customFields.map((field) => ({
    itemType: "customField" as const,
    id: field.id,
    order: field.order,
    data: field,
  }))

  const referenceItems: SortableFormItem[] = references.map((ref) => ({
    itemType: "questionGroupRef" as const,
    id: ref.id,
    order: ref.order,
    data: ref,
  }))

  // Merge and sort by order
  return [...customFieldItems, ...referenceItems].sort((a, b) => a.order - b.order)
}

// Re-export the expanded custom field type for convenience
export type { ExpandedCustomFieldDto, QuestionGroupReferenceDto }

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
  questionGroupReferences: [],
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
    order: field.order,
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

// Helper to convert QuestionGroupReferenceDto to QuestionGroupReferenceFormState
export function toQuestionGroupReferenceFormState(
  ref: QuestionGroupReferenceDto
): QuestionGroupReferenceFormState {
  return {
    id: ref.id,
    questionGroupId: ref.questionGroupId,
    questionGroupName: ref.questionGroupName,
    questionGroupDescription: ref.questionGroupDescription,
    questionCount: ref.questionCount,
    order: ref.order,
    // Map questions for preview (if available from API)
    questions: ref.questions?.map((q) => ({
      id: q.id,
      type: q.type,
      label: q.label,
      placeholder: q.placeholder ?? undefined,
      required: q.required,
      options: q.options?.map((opt) => ({
        id: opt.id,
        label: opt.label,
        value: opt.value,
      })),
    })),
  }
}

// Helper to convert QuestionGroupReferenceFormState to API input format
export function toQuestionGroupReferenceInputDto(ref: QuestionGroupReferenceFormState) {
  return {
    questionGroupId: ref.questionGroupId,
    order: ref.order,
  }
}
