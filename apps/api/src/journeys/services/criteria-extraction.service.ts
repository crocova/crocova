import { Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  buildCriteriaExtractionPrompt,
  CriteriaExtractionResponseSchema,
  LlmService,
  type CriterionConfig,
} from "../../llm"

/**
 * Service for extracting CV analysis criteria from job descriptions using AI
 */
@Injectable()
export class CriteriaExtractionService {
  /** Initialize the service with logger and LLM service for AI-powered criteria extraction */
  constructor(
    @Inject(getLoggerToken(CriteriaExtractionService.name))
    private readonly logger: CrocovaLogger,
    private readonly llmService: LlmService
  ) {}

  /**
   * Extract CV evaluation criteria from a job description using AI
   * Uses structured output for type-safe, validated responses
   */
  async extractCriteriaFromJobDescription(jobDescription: string): Promise<CriterionConfig[]> {
    if (!this.llmService.isConfigured()) {
      this.logger.warn("LLM service not configured, returning default criteria")
      return this.getDefaultCriteria()
    }

    // Build prompt directly
    const prompt = buildCriteriaExtractionPrompt({ jobDescription })

    try {
      this.logger.log("Extracting criteria from job description with structured output")
      const startTime = Date.now()

      // Use structured output model with thinking for type-safe responses
      const structuredModel = this.llmService.getStructuredModel(
        CriteriaExtractionResponseSchema,
        2000
      )
      const extractedCriteria = await structuredModel.invoke(prompt)

      const durationMs = Date.now() - startTime
      this.logger.log(`Criteria extraction completed in ${durationMs}ms`, {
        criteriaCount: extractedCriteria.length,
      })

      // Transform to CriterionConfig format (normalize keywords to lowercase)
      const criteria: CriterionConfig[] = extractedCriteria.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        keywords: item.keywords.map((k) => k.toLowerCase()),
        isRequired: item.isRequired,
      }))

      return criteria
    } catch (error) {
      this.logger.error("Error extracting criteria from job description", {
        error: error instanceof Error ? error.message : String(error),
      })
      return this.getDefaultCriteria()
    }
  }

  /**
   * Return default criteria when AI extraction fails
   */
  private getDefaultCriteria(): CriterionConfig[] {
    return [
      {
        id: "experience",
        name: "Experience",
        description: "Relevant work experience and years in similar roles",
        isRequired: false,
      },
      {
        id: "skills",
        name: "Skills",
        description: "Technical and soft skills relevant to the position",
        isRequired: false,
      },
      {
        id: "education",
        name: "Education",
        description: "Educational background and certifications",
        isRequired: false,
      },
    ]
  }
}
