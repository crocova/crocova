import { Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  CanDeleteResult,
  ITemplateReferenceProvider,
  TemplateReference,
} from "../interfaces/template-reference-provider.interface"

/**
 * Central registry for template reference providers
 *
 * Follows the same pattern as StepExecutorRegistry - modules register their
 * providers to enable checking template usage across the application.
 *
 * Usage:
 * 1. Create a provider implementing ITemplateReferenceProvider
 * 2. Register it in your module's onModuleInit()
 * 3. The registry will query all providers when checking canDelete()
 */
@Injectable()
export class TemplateReferenceRegistry {
  private readonly providers: ITemplateReferenceProvider[] = []

  constructor(
    @Inject(getLoggerToken(TemplateReferenceRegistry.name))
    private readonly logger: CrocovaLogger
  ) {}

  /**
   * Register a template reference provider
   * Call this in your module's onModuleInit()
   */
  registerProvider(provider: ITemplateReferenceProvider): void {
    this.providers.push(provider)
    this.logger.log("Registered template reference provider", {
      providerName: provider.name,
      totalProviders: this.providers.length,
    })
  }

  /**
   * Check if a template can be safely deleted
   * Queries all registered providers for references
   */
  async canDelete(templateId: string, organizationId: string): Promise<CanDeleteResult> {
    const allReferences: TemplateReference[] = []

    // Query all providers in parallel for efficiency
    const results = await Promise.all(
      this.providers.map(async (provider) => {
        try {
          return await provider.findReferences(templateId, organizationId)
        } catch (error) {
          this.logger.error("Failed to query template reference provider", {
            providerName: provider.name,
            templateId,
            error: error instanceof Error ? error.message : String(error),
          })
          // Return empty array on error - don't block deletion due to provider errors
          // but log the error for investigation
          return []
        }
      })
    )

    // Aggregate all references
    for (const refs of results) {
      allReferences.push(...refs)
    }

    const canDelete = allReferences.length === 0
    const locationWord = allReferences.length === 1 ? "location" : "locations"
    const summary = canDelete
      ? "Template not in use"
      : `Referenced in ${allReferences.length} ${locationWord}`

    if (!canDelete) {
      this.logger.log("Template cannot be deleted - in use", {
        templateId,
        referenceCount: allReferences.length,
        references: allReferences.map((r) => ({ type: r.type, displayName: r.displayName })),
      })
    }

    return {
      canDelete,
      references: allReferences,
      summary,
    }
  }

  /**
   * Get count of registered providers (for testing/debugging)
   */
  getProviderCount(): number {
    return this.providers.length
  }
}
