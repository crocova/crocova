/**
 * Job Posting Template Types
 *
 * Defines the structure for pre-built job posting templates
 * that help users get started with creating job postings.
 */

/**
 * Categories for organizing job posting templates
 */
export type JobPostingTemplateCategory = "tech" | "business" | "support" | "general"

/**
 * Individual template definition
 */
export interface JobPostingTemplate {
  /** Unique identifier for the template */
  id: string
  /** Category this template belongs to */
  category: JobPostingTemplateCategory
  /** Display name of the template */
  name: string
  /** Brief description shown on template card */
  description: string
  /** Icon component name from icons library */
  icon: string
  /** Section names shown as preview tags on card */
  previewSections: string[]
  /** Pre-filled content for the job posting */
  content: {
    /** Rich text HTML description with placeholder structure */
    description: string
  }
}

/**
 * Template category metadata for UI grouping
 */
export interface TemplateCategory {
  id: JobPostingTemplateCategory | "all"
  name: string
  description: string
}

/**
 * User preference for template picker (localStorage)
 */
export interface TemplatePickerPreference {
  /** Whether to skip showing the template picker */
  skipTemplatePicker: boolean
  /** Last used template ID for quick access */
  lastUsedTemplateId: string | null
}
