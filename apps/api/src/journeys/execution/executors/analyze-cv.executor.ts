import { Readable } from "stream"

import Anthropic from "@anthropic-ai/sdk"
import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PDFParse } from "pdf-parse"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { DocumentsService } from "../../../documents/services/documents.service"
import {
  ConfigValidationResult,
  StepErrorCode,
  StepExecutionContext,
  StepExecutionResult,
} from "../interfaces"
import { BaseStepExecutor } from "./base-step-executor"

/**
 * Configuration for ANALYZE_CV step
 */
export interface AnalyzeCVStepConfig {
  /** Minimum score threshold (0-100) to pass */
  scoreThreshold?: number
  /** Criteria to evaluate (e.g., ["experience", "skills", "education"]) */
  criteria?: string[]
  /** Custom prompt for AI analysis */
  customPrompt?: string
  /** Language for analysis output */
  language?: string
}

/**
 * Output from ANALYZE_CV step
 */
export interface AnalyzeCVStepOutput {
  /** Overall match score (0-100) */
  score: number
  /** Did the candidate pass the threshold? */
  passed: boolean
  /** Breakdown by criteria */
  criteriaScores?: Record<string, number>
  /** AI-generated summary */
  summary: string
  /** Key strengths identified */
  strengths?: string[]
  /** Areas of concern */
  concerns?: string[]
  /** Analysis timestamp */
  analyzedAt: string
}

/**
 * ANALYZE_CV Step Executor
 * Analyzes a candidate's CV/resume against job requirements using Anthropic Claude
 */
@Injectable()
export class AnalyzeCVExecutor extends BaseStepExecutor {
  protected readonly stepTypeName = "ANALYZE_CV"
  private readonly anthropic: Anthropic | null = null

  constructor(
    @Inject(getLoggerToken(AnalyzeCVExecutor.name))
    protected readonly logger: CrocovaLogger,
    private readonly configService: ConfigService,
    private readonly documentsService: DocumentsService
  ) {
    super()
    const apiKey = this.configService.get<string>("ANTHROPIC_API_KEY")
    if (apiKey) {
      this.anthropic = new Anthropic({ apiKey })
    } else {
      this.logger.warn(
        "ANTHROPIC_API_KEY not configured - CV analysis will use stub implementation"
      )
    }
  }

  /**
   * Execute CV analysis using Anthropic Claude
   */
  protected async executeInternal(context: StepExecutionContext): Promise<StepExecutionResult> {
    const config = context.step.config as AnalyzeCVStepConfig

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

    this.logger.log("Analyzing CV with AI", {
      executionId: context.executionId,
      applicationId: context.application.id,
      scoreThreshold: config.scoreThreshold,
      hasAnthropicClient: !!this.anthropic,
    })

    try {
      // Check for cancellation before long operation
      if (context.abortSignal?.aborted) {
        return this.failure(StepErrorCode.CANCELLED, "Analysis cancelled", false)
      }

      // Perform AI analysis
      const analysisResult = await this.performAnalysis(resumeContent, config, context)

      // Determine if candidate passed
      const threshold = config.scoreThreshold ?? 70
      const passed = analysisResult.score >= threshold

      const output: AnalyzeCVStepOutput = {
        score: analysisResult.score,
        passed,
        criteriaScores: analysisResult.criteriaScores,
        summary: analysisResult.summary,
        strengths: analysisResult.strengths,
        concerns: analysisResult.concerns,
        analyzedAt: new Date().toISOString(),
      }

      this.logger.log("CV analysis completed", {
        executionId: context.executionId,
        score: output.score,
        passed,
        threshold,
      })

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
   * Perform CV analysis using Anthropic Claude
   * Falls back to stub implementation if API key not configured
   */
  private async performAnalysis(
    resumeContent: string,
    config: AnalyzeCVStepConfig,
    context: StepExecutionContext
  ): Promise<{
    score: number
    criteriaScores?: Record<string, number>
    summary: string
    strengths?: string[]
    concerns?: string[]
  }> {
    // Check for cancellation before long operation
    if (context.abortSignal?.aborted) {
      throw new Error("Analysis cancelled")
    }

    // If no Anthropic client, use stub implementation
    if (!this.anthropic) {
      return this.performStubAnalysis(config, context)
    }

    const criteria = config.criteria || ["experience", "skills", "education"]
    const customPrompt = config.customPrompt || ""

    // Build the analysis prompt
    const prompt = `You are an expert HR analyst evaluating candidate resumes. Analyze the following resume/CV and provide a structured evaluation.

${customPrompt ? `Additional instructions: ${customPrompt}\n` : ""}
Evaluate the candidate against these criteria: ${criteria.join(", ")}

Resume/CV Content:
---
${resumeContent}
---

Provide your analysis in the following JSON format (respond ONLY with valid JSON, no other text):
{
  "score": <overall score 0-100>,
  "criteriaScores": {
    ${criteria.map((c) => `"${c}": <score 0-100>`).join(",\n    ")}
  },
  "summary": "<2-3 sentence summary of the candidate>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "concerns": ["<concern 1>", "<concern 2>", ...]
}

Be objective and thorough in your evaluation. If information is missing for a criterion, score it lower but note the missing information in concerns.`

    this.logger.debug("Calling Anthropic API for CV analysis", {
      executionId: context.executionId,
      criteriaCount: criteria.length,
    })

    // Call Anthropic API
    const response = await this.anthropic.messages.create({
      model: "claude-3-5-haiku-20241022",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    })

    // Extract text content from response
    const textBlock = response.content.find((block) => block.type === "text")
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text response from Anthropic API")
    }

    // Parse JSON response
    const jsonText = textBlock.text.trim()
    let analysisResult: {
      score: number
      criteriaScores?: Record<string, number>
      summary: string
      strengths?: string[]
      concerns?: string[]
    }

    try {
      // Try to extract JSON from the response (in case there's extra text)
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error("No JSON object found in response")
      }
      analysisResult = JSON.parse(jsonMatch[0])
    } catch (parseError) {
      this.logger.error("Failed to parse Anthropic response as JSON", {
        response: jsonText,
        error: parseError instanceof Error ? parseError.message : String(parseError),
      })
      throw new Error("Failed to parse AI analysis response")
    }

    // Validate and clamp score
    analysisResult.score = Math.max(0, Math.min(100, Math.round(analysisResult.score || 0)))

    return analysisResult
  }

  /**
   * Stub implementation for development/testing when ANTHROPIC_API_KEY not set
   */
  private async performStubAnalysis(
    config: AnalyzeCVStepConfig,
    context: StepExecutionContext
  ): Promise<{
    score: number
    criteriaScores?: Record<string, number>
    summary: string
    strengths?: string[]
    concerns?: string[]
  }> {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 100))

    const criteria = config.criteria || ["experience", "skills", "education"]
    const criteriaScores: Record<string, number> = {}

    for (const criterion of criteria) {
      criteriaScores[criterion] = Math.floor(60 + Math.random() * 40)
    }

    const scores = Object.values(criteriaScores)
    const averageScore = Math.floor(scores.reduce((a, b) => a + b, 0) / scores.length)

    return {
      score: averageScore,
      criteriaScores,
      summary:
        `[STUB] Candidate ${context.application.applicantId} analyzed against ${criteria.length} criteria. ` +
        `Score: ${averageScore}/100. (Set ANTHROPIC_API_KEY for real AI analysis)`,
      strengths:
        averageScore > 75 ? ["Strong technical background", "Relevant experience"] : undefined,
      concerns: averageScore < 60 ? ["Limited experience in required areas"] : undefined,
    }
  }

  /**
   * Validate ANALYZE_CV step configuration
   */
  validateConfig(config: Record<string, unknown>): ConfigValidationResult {
    const errors: string[] = []

    // scoreThreshold must be a number between 0 and 100
    if (config.scoreThreshold !== undefined) {
      const threshold = config.scoreThreshold as number
      if (typeof threshold !== "number" || threshold < 0 || threshold > 100) {
        errors.push("scoreThreshold must be a number between 0 and 100")
      }
    }

    // criteria must be an array of strings
    if (config.criteria !== undefined) {
      if (!Array.isArray(config.criteria)) {
        errors.push("criteria must be an array of strings")
      } else if (!config.criteria.every((c: unknown) => typeof c === "string")) {
        errors.push("all criteria items must be strings")
      }
    }

    // customPrompt must be a string
    if (config.customPrompt !== undefined && typeof config.customPrompt !== "string") {
      errors.push("customPrompt must be a string")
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
