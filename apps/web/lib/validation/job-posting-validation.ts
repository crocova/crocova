import type {
  CustomFieldFormState,
  JobPostingFormErrors,
  JobPostingFormState,
} from "@/types/job-posting"

// Basic error fields that expect string values (excludes customFields which is Record type)
type BasicErrorField = "title" | "description" | "department" | "locations"

// Validation rule type for basic form fields
interface ValidationRule {
  field: BasicErrorField
  validate: (state: JobPostingFormState) => boolean
  translationKey: string
}

// Validation rules as data - replaces 4 separate if-blocks
const VALIDATION_RULES: ValidationRule[] = [
  {
    field: "title",
    validate: (state) => Boolean(state.title.trim()),
    translationKey: "jobPostings.form.validation.titleRequired",
  },
  {
    field: "description",
    validate: (state) => Boolean(state.description.trim()) && state.description !== "<p></p>",
    translationKey: "jobPostings.form.validation.descriptionRequired",
  },
  {
    field: "department",
    validate: (state) => Boolean(state.departmentId),
    translationKey: "jobPostings.form.validation.departmentRequired",
  },
  {
    field: "locations",
    validate: (state) => state.locations.length > 0,
    translationKey: "jobPostings.form.validation.locationRequired",
  },
]

// Validate custom fields - extracted to reduce complexity
function validateCustomFields(
  customFields: CustomFieldFormState[],
  t: (key: string) => string
): Record<string, { label?: string; options?: string }> {
  const customFieldErrors: Record<string, { label?: string; options?: string }> = {}

  for (const field of customFields) {
    const fieldErrors: { label?: string; options?: string } = {}

    if (!field.label.trim()) {
      fieldErrors.label = t("jobPostings.form.validation.fieldLabelRequired")
    }

    const needsOptions = field.type === "RADIO" || field.type === "DROPDOWN"
    const hasNoValidOptions = field.options.every((opt) => !opt.label.trim())

    if (needsOptions && hasNoValidOptions) {
      fieldErrors.options = t("jobPostings.form.validation.optionsRequired")
    }

    if (Object.keys(fieldErrors).length > 0) {
      customFieldErrors[field.id] = fieldErrors
    }
  }

  return customFieldErrors
}

// Scroll to first error field - extracted to reduce complexity
function scrollToFirstError(fieldName: string): void {
  setTimeout(() => {
    const element = document.querySelector(`[data-field="${fieldName}"]`)
    element?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, 100)
}

export interface ValidationResult {
  errors: JobPostingFormErrors
  firstErrorField: string | null
  isValid: boolean
}

/**
 * Validates job posting form state
 * Returns validation result without side effects (pure function)
 */
export function validateJobPostingForm(
  formState: JobPostingFormState,
  customFields: CustomFieldFormState[],
  t: (key: string) => string
): ValidationResult {
  const errors: JobPostingFormErrors = {}
  let firstErrorField: string | null = null

  // Validate basic fields using rules
  for (const rule of VALIDATION_RULES) {
    if (!rule.validate(formState)) {
      errors[rule.field] = t(rule.translationKey)
      if (!firstErrorField) firstErrorField = rule.field
    }
  }

  // Validate custom fields
  const customFieldErrors = validateCustomFields(customFields, t)
  if (Object.keys(customFieldErrors).length > 0) {
    errors.customFields = customFieldErrors
  }

  return {
    errors,
    firstErrorField,
    isValid: Object.keys(errors).length === 0,
  }
}

/**
 * Handles validation errors - shows notification and scrolls to first error
 */
export function handleValidationErrors(
  result: ValidationResult,
  setErrors: (errors: JobPostingFormErrors) => void,
  notify: { error: (message: string) => void },
  t: (key: string) => string
): boolean {
  setErrors(result.errors)

  if (!result.isValid) {
    notify.error(t("jobPostings.form.validation.requiredFieldsMissing"))
    if (result.firstErrorField) {
      scrollToFirstError(result.firstErrorField)
    }
  }

  return result.isValid
}
