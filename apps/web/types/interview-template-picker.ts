// =============================================================================
// INTERVIEW TEMPLATE PICKER TYPES
// Types for the interview template starter templates picker
// =============================================================================

import type { InterviewTemplateFormState } from "./interview-template"

/**
 * Categories for interview template starters
 */
export type InterviewTemplatePickerCategory =
  | "technical"
  | "behavioral"
  | "screening"
  | "panel"
  | "final"
  | "general"

/**
 * A starter template for interview templates
 */
export interface InterviewTemplatePickerTemplate {
  /** Unique identifier for the template */
  id: string
  /** Category for filtering */
  category: InterviewTemplatePickerCategory
  /** Display name */
  name: string
  /** Brief description */
  description: string
  /** Icon component name (e.g., "CodeIcon", "UsersIcon") */
  icon: string
  /** Preview badges shown on card (e.g., ["60 min", "Video Call", "1 interviewer"]) */
  previewBadges: string[]
  /** Pre-filled form values */
  content: Partial<InterviewTemplateFormState>
}

/**
 * User preferences for the template picker
 */
export interface InterviewTemplatePickerPreference {
  /** Whether to skip showing the picker */
  skipTemplatePicker: boolean
  /** ID of the last used template */
  lastUsedTemplateId: string | null
}

/**
 * All available category IDs including "all"
 */
export const INTERVIEW_TEMPLATE_PICKER_CATEGORIES = [
  "all",
  "technical",
  "behavioral",
  "screening",
  "panel",
  "final",
  "general",
] as const

export type InterviewTemplatePickerCategoryWithAll =
  (typeof INTERVIEW_TEMPLATE_PICKER_CATEGORIES)[number]
