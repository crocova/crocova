/**
 * Email Template Picker Types
 *
 * Defines the structure for pre-built email templates
 * that help users get started with creating email templates.
 */

import type { TemplateCategory, TemplateStatus } from "./email-template"

/**
 * Categories for organizing email templates in the picker
 */
export type EmailTemplatePickerCategory =
  | "welcome"
  | "confirmation"
  | "interview"
  | "follow_up"
  | "reminder"
  | "rejection"

/**
 * Individual template definition for the picker
 */
export interface EmailTemplatePickerTemplate {
  /** Unique identifier for the template */
  id: string
  /** Category this template belongs to */
  category: EmailTemplatePickerCategory
  /** Display name of the template */
  name: string
  /** Brief description shown on template card */
  description: string
  /** Icon component name from icons library */
  icon: string
  /** Preview text shown on card (subject line) */
  previewSubject: string
  /** Pre-filled content for the email template */
  content: {
    /** Template name */
    name: string
    /** Email subject line with variables */
    subject: string
    /** Rich text HTML body with variables */
    body: string
    /** Category to assign to created template */
    category: TemplateCategory
    /** Status to assign to created template */
    status: TemplateStatus
    /** Description of the template */
    description: string
  }
}

/**
 * User preference for email template picker (localStorage)
 */
export interface EmailTemplatePickerPreference {
  /** Whether to skip showing the template picker */
  skipTemplatePicker: boolean
  /** Last used template ID for quick access */
  lastUsedTemplateId: string | null
}
