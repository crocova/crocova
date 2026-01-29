import { Readable } from "stream"

import { Inject, Injectable } from "@nestjs/common"
import { PDFParse } from "pdf-parse"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { DocumentsService } from "../../../documents/services/documents.service"
import {
  buildCVAnalysisPrompt,
  CVAnalysisResponseSchema,
  LlmService,
  type CriterionConfig,
  type CVAnalysisResponse,
  type IdentifiedConcern,
  type IdentifiedStrength,
  type JobPostingContext,
} from "../../../llm"
import { JourneyExecutionsRepository } from "../../repositories/journey-executions.repository"
import { DEFAULT_CRITERIA, getTemplateById } from "../../templates/cv-analysis-templates"
import {
  ConfigValidationResult,
  StepErrorCode,
  StepExecutionContext,
  StepExecutionResult,
} from "../interfaces"
import { BaseStepExecutor } from "./base-step-executor"

// Re-export types for backward compatibility
export type { CriterionConfig, IdentifiedConcern, IdentifiedStrength } from "../../../llm"

/**
 * Configuration for ANALYZE_CV step
 */
export interface AnalyzeCVStepConfig {
  /** Criteria with individual weights to evaluate */
  criteria?: CriterionConfig[]
  /** ID of a preset template being used */
  templateId?: string
  /** Whether to include the AI prompt in results for transparency */
  showPromptInResults?: boolean
  /** Language for analysis output */
  language?: string
}

/**
 * Individual criterion score with explanation
 */
export interface CriterionScore {
  /** Criterion ID */
  criterionId: string
  /** Criterion display name */
  criterionName: string
  /** Raw score (0-100) */
  score: number
  /** AI explanation for this score */
  explanation: string
  /** Keywords found in CV that matched this criterion */
  matchedKeywords?: string[]
  /** Whether this is a required criterion (visual indicator) */
  isRequired: boolean
  /** Whether the requirement was met (informational - true for non-required, or score >= 50 for required) */
  requirementMet: boolean
}

/**
 * Output from ANALYZE_CV step
 */
export interface AnalyzeCVStepOutput {
  /** Detailed breakdown by criteria with explanations */
  criteriaScores: CriterionScore[]
  /** AI-generated summary */
  summary: string
  /** Structured strengths identified */
  strengths: IdentifiedStrength[]
  /** Structured concerns with severity */
  concerns: IdentifiedConcern[]
  /** The AI prompt used (if showPromptInResults was enabled) */
  promptUsed?: string
  /** AI model used for analysis */
  modelUsed: string
  /** Analysis timestamp */
  analyzedAt: string
  /** Processing duration in milliseconds */
  durationMs?: number
  /** Flag indicating this step requires human review (always true for CV analysis) */
  requiresHumanReview: boolean
}

/**
 * ANALYZE_CV Step Executor
 * Analyzes a candidate's CV/resume against job requirements using Anthropic Claude
 */
@Injectable()
export class AnalyzeCVExecutor extends BaseStepExecutor {
  protected readonly stepTypeName = "ANALYZE_CV"

  /** Initialize the executor with logger, LLM service, documents service, and executions repository */
  constructor(
    @Inject(getLoggerToken(AnalyzeCVExecutor.name))
    protected readonly logger: CrocovaLogger,
    private readonly llmService: LlmService,
    private readonly documentsService: DocumentsService,
    private readonly journeyExecutionsRepository: JourneyExecutionsRepository
  ) {
    super()
  }

  /**
   * Fetch job posting details for context in CV analysis
   */
  private async getJobPosting(applicationId: string): Promise<JobPostingContext | null> {
    try {
      return await this.journeyExecutionsRepository.getJobPostingContextForAnalysis(applicationId)
    } catch (error) {
      this.logger.warn("Failed to fetch job posting for CV analysis context", {
        applicationId,
        error: error instanceof Error ? error.message : String(error),
      })
      return null
    }
  }

  /**
   * Execute CV analysis using Anthropic Claude
   */
  protected async executeInternal(context: StepExecutionContext): Promise<StepExecutionResult> {
    const config = context.step.config as AnalyzeCVStepConfig
    const startTime = Date.now()

    // Get resume content - either from URL or formResponses
    const resumeContent = await this.getResumeContent(context)

    if (!resumeContent) {
      return this.failure(
        StepErrorCode.VALIDATION_ERROR,
        "Application does not have a resume or CV content available",
        false,
        { applicationId: context.application.id }
      )
    }

    // Fetch job posting context for better analysis
    const jobPosting = await this.getJobPosting(context.application.id)

    // Normalize criteria configuration
    const criteria = this.normalizeCriteria(config)

    this.logger.log("Analyzing CV with AI", {
      executionId: context.executionId,
      applicationId: context.application.id,
      jobPostingId: context.application.jobPostingId,
      jobTitle: jobPosting?.title,
      criteriaCount: criteria.length,
      llmConfigured: this.llmService.isConfigured(),
    })

    try {
      // Check for cancellation before long operation
      if (context.abortSignal?.aborted) {
        return this.failure(StepErrorCode.CANCELLED, "Analysis cancelled", false)
      }

      // Perform AI analysis with job context
      const { analysisResult, promptUsed } = await this.performAnalysis(
        resumeContent,
        criteria,
        config,
        context,
        jobPosting
      )

      // Transform criteria scores (informational only - no pass/fail determination)
      // Cast criteriaScores to the expected type - runtime validation is handled by Zod
      const criteriaScores = this.transformCriteriaScores(
        analysisResult.criteriaScores as Record<string, { score: number; explanation: string }>,
        criteria
      )

      // Build output - all CV analysis requires human review
      // Cast strengths/concerns to expected types - runtime validation ensures correctness
      const output: AnalyzeCVStepOutput = {
        criteriaScores,
        summary: analysisResult.summary,
        strengths: analysisResult.strengths as IdentifiedStrength[],
        concerns: analysisResult.concerns as IdentifiedConcern[],
        promptUsed: config.showPromptInResults ? promptUsed : undefined,
        modelUsed: "claude-haiku-4-5-20251001",
        analyzedAt: new Date().toISOString(),
        durationMs: Date.now() - startTime,
        requiresHumanReview: true,
      }

      this.logger.log("CV analysis completed - awaiting human review", {
        executionId: context.executionId,
        criteriaCount: criteriaScores.length,
        durationMs: output.durationMs,
      })

      // Always return success with requiresHumanReview flag
      // Step will be marked as WAITING for human decision
      return this.success(output as unknown as Record<string, unknown>)
    } catch (error) {
      this.logger.error("CV analysis failed", {
        executionId: context.executionId,
        error: error instanceof Error ? error.message : String(error),
      })

      // External service errors are retryable
      return this.failure(
        StepErrorCode.EXTERNAL_SERVICE_ERROR,
        `CV analysis failed: ${error instanceof Error ? error.message : String(error)}`,
        true,
        {}
      )
    }
  }

  /**
   * Normalize criteria configuration to CriterionConfig[]
   * Handles templates and missing criteria
   */
  private normalizeCriteria(config: AnalyzeCVStepConfig): CriterionConfig[] {
    // If proper criteria config provided, use it
    if (config.criteria && config.criteria.length > 0 && typeof config.criteria[0] === "object") {
      return config.criteria
    }

    // If template specified, use template criteria
    if (config.templateId) {
      const template = getTemplateById(config.templateId)
      if (template) {
        return template.criteria
      }
    }

    // Default criteria from templates
    return DEFAULT_CRITERIA
  }

  /**
   * Transform raw AI scores to CriterionScore format (informational only)
   */
  private transformCriteriaScores(
    rawScores: Record<string, { score: number; explanation: string }>,
    criteria: CriterionConfig[]
  ): CriterionScore[] {
    const criteriaScores: CriterionScore[] = []

    for (const criterion of criteria) {
      const rawResult = rawScores[criterion.id] || { score: 0, explanation: "No data available" }
      const rawScore = Math.max(0, Math.min(100, rawResult.score))

      // Check if requirement is met (informational - non-required always pass, required need score >= 50)
      const requirementMet = !criterion.isRequired || rawScore >= 50

      criteriaScores.push({
        criterionId: criterion.id,
        criterionName: criterion.name,
        score: rawScore,
        explanation: rawResult.explanation,
        matchedKeywords: criterion.keywords?.filter((kw) =>
          rawResult.explanation.toLowerCase().includes(kw.toLowerCase())
        ),
        isRequired: criterion.isRequired,
        requirementMet,
      })
    }

    return criteriaScores
  }

  /**
   * Get resume content from application
   * Supports: formResponses.resume, formResponses.cv, resumeUrl (with PDF parsing)
   */
  private async getResumeContent(context: StepExecutionContext): Promise<string | null> {
    const formResponses = context.application.formResponses as Record<string, unknown>

    // Priority 1: Check formResponses for CV/resume text
    if (formResponses?.resume && typeof formResponses.resume === "string") {
      return formResponses.resume
    }
    if (formResponses?.cv && typeof formResponses.cv === "string") {
      return formResponses.cv
    }
    if (formResponses?.coverLetter && typeof formResponses.coverLetter === "string") {
      // Fallback to cover letter if no resume
      return formResponses.coverLetter
    }

    // Priority 2: Download and parse file from S3
    if (context.application.resumeUrl) {
      return this.downloadAndParseResume(context.application.resumeUrl)
    }

    return null
  }

  /**
   * Download resume file from S3 and parse it to text
   */
  private async downloadAndParseResume(s3Key: string): Promise<string | null> {
    try {
      // Stream file from S3 using DocumentsService
      const { stream, contentType } = await this.documentsService.streamFile(s3Key)

      // Convert stream to buffer
      const chunks: Buffer[] = []
      for await (const chunk of stream as Readable) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array))
      }
      const buffer = Buffer.concat(chunks)

      this.logger.debug("Downloaded resume file", { s3Key, contentType, size: buffer.length })

      // Parse based on content type or file extension
      const isPdf = contentType === "application/pdf" || s3Key.toLowerCase().endsWith(".pdf")

      if (isPdf) {
        const parser = new PDFParse({ data: buffer })
        const result = await parser.getText()
        await parser.destroy() // Clean up resources
        this.logger.debug("Parsed PDF resume", { s3Key, textLength: result.text.length })
        return result.text
      }

      // For text files, return as-is
      return buffer.toString("utf-8")
    } catch (error) {
      this.logger.error("Failed to download/parse resume", {
        error: error instanceof Error ? error.message : String(error),
        s3Key,
      })
      return null
    }
  }

  /**
   * Perform CV analysis using LLM service with structured output
   */
  private async performAnalysis(
    resumeContent: string,
    criteria: CriterionConfig[],
    _config: AnalyzeCVStepConfig,
    context: StepExecutionContext,
    jobPosting: JobPostingContext | null
  ): Promise<{
    analysisResult: CVAnalysisResponse
    promptUsed: string
  }> {
    // Check for cancellation before long operation
    if (context.abortSignal?.aborted) {
      throw new Error("Analysis cancelled")
    }

    // Ensure LLM is configured
    if (!this.llmService.isConfigured()) {
      throw new Error("LLM service not configured. Set ANTHROPIC_API_KEY.")
    }

    // Build the analysis prompt directly
    const prompt = buildCVAnalysisPrompt({
      resumeContent,
      criteria,
      jobPosting: jobPosting ?? undefined,
    })

    this.logger.debug("Calling LLM service for CV analysis with structured output", {
      executionId: context.executionId,
      criteriaCount: criteria.length,
    })

    // Use structured output model with extended thinking for type-safe responses
    const structuredModel = this.llmService.getStructuredModel(CVAnalysisResponseSchema, 4000)
    const analysisResult = await structuredModel.invoke(prompt)

    return { analysisResult, promptUsed: prompt }
  }

  /**
   * Validate a single criterion config and return errors
   */
  private validateCriterion(criterion: unknown, index: number): string[] {
    const errors: string[] = []
    if (typeof criterion !== "object" || criterion === null) {
      errors.push(`criteria[${index}] must be an object`)
      return errors
    }

    const crit = criterion as Record<string, unknown>
    if (typeof crit.id !== "string" || !crit.id) {
      errors.push(`criteria[${index}].id must be a non-empty string`)
    }
    if (typeof crit.name !== "string" || !crit.name) {
      errors.push(`criteria[${index}].name must be a non-empty string`)
    }
    if (typeof crit.isRequired !== "boolean") {
      errors.push(`criteria[${index}].isRequired must be a boolean`)
    }
    return errors
  }

  /**
   * Validate ANALYZE_CV step configuration
   */
  validateConfig(config: Record<string, unknown>): ConfigValidationResult {
    const errors: string[] = []

    // criteria must be an array of CriterionConfig objects
    if (config.criteria !== undefined) {
      if (!Array.isArray(config.criteria)) {
        errors.push("criteria must be an array")
      } else {
        for (let i = 0; i < config.criteria.length; i++) {
          errors.push(...this.validateCriterion(config.criteria[i], i))
        }
      }
    }

    // showPromptInResults must be a boolean
    if (
      config.showPromptInResults !== undefined &&
      typeof config.showPromptInResults !== "boolean"
    ) {
      errors.push("showPromptInResults must be a boolean")
    }

    // language must be a string
    if (config.language !== undefined && typeof config.language !== "string") {
      errors.push("language must be a string")
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    }
  }

  /**
   * Default timeout for CV analysis
   * CV analysis can take time with large resumes
   */
  getDefaultTimeout(): number {
    return 60 // 60 seconds
  }

  /**
   * Description of this step type
   */
  getDescription(): string {
    return "Analyzes candidate CV/resume against job requirements using AI"
  }
}
