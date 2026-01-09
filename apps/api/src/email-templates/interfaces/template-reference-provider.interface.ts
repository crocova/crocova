/**
 * Represents a reference to an email template from another entity
 */
export interface TemplateReference {
  /** Type of entity referencing the template */
  type: string // "JourneyStepNotification" | "JourneyStepConfig" | etc.
  /** ID of the referencing entity */
  id: string
  /** Human-readable description of where the template is used */
  displayName: string
  /** Additional context about the reference location */
  context: {
    journeyId?: string
    journeyName?: string
    stepId?: string
    stepName?: string
    [key: string]: unknown
  }
}

/**
 * Interface for modules that can reference email templates
 * Implement this interface to register template usage from your module
 */
export interface ITemplateReferenceProvider {
  /** Provider name for logging/debugging */
  readonly name: string

  /**
   * Find all references to a template within this provider's domain
   * @param templateId - The email template ID to search for
   * @param organizationId - The organization context
   * @returns Array of references found
   */
  findReferences(templateId: string, organizationId: string): Promise<TemplateReference[]>
}

/**
 * Result of checking if a template can be deleted
 */
export interface CanDeleteResult {
  /** Whether the template can be safely deleted */
  canDelete: boolean
  /** All references found across all providers */
  references: TemplateReference[]
  /** Human-readable summary of the result */
  summary: string
}
