import { Readable } from "stream"

import Anthropic from "@anthropic-ai/sdk"
import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PDFParse } from "pdf-parse"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { DocumentsService } from "../../../documents/services/documents.service"
import { JourneyExecutionsRepository } from "../../repositories/journey-executions.repository"
import { DEFAULT_CRITERIA, getTemplateById } from "../../templates/cv-analysis-templates"
import {
  ConfigValidationResult,
  StepErrorCode,
  StepExecutionContext,
  StepExecutionResult,
} from "../interfaces"
import { BaseStepExecutor } from "./base-step-executor"

/**
 * Individual criterion configuration with weight
 */
export interface CriterionConfig {
  /** Unique identifier for the criterion */
  id: string
  /** Display name (e.g., "Technical Skills") */
  name: string
  /** Optional description/tooltip for what to evaluate */
  description?: string
  /** Weight as percentage (0-100), all weights should sum to 100 */
  weight: number
  /** Optional keywords to look for in the CV */
  keywords?: string[]
  /** If true, failing this criterion (score < 50) fails the candidate regardless of total */
  isRequired: boolean
}

/**
 * Configuration for ANALYZE_CV step
 */
export interface AnalyzeCVStepConfig {
  /** Minimum score threshold (0-100) to pass */
  scoreThreshold?: number
  /** Scoring mode: 'weighted' calculates weighted average, 'average' treats all equally */
  scoringMode?: "weighted" | "average"
  /** Criteria with individual weights to evaluate */
  criteria?: CriterionConfig[]
  /** ID of a preset template being used */
  templateId?: string
  /** Whether to include the AI prompt in results for transparency */
  showPromptInResults?: boolean
  /** Language for analysis output */
  language?: string
  // Legacy support - simple string array (converted to CriterionConfig internally)
  /** @deprecated Use criteria with CriterionConfig instead */
  legacyCriteria?: string[]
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
  /** Weight used for this criterion */
  weight: number
  /** Weighted contribution to final score (0 if required criterion not met) */
  weightedScore: number
  /** AI explanation for this score */
  explanation: string
  /** Keywords found in CV that matched this criterion */
  matchedKeywords?: string[]
  /** Whether this is a required criterion */
  isRequired: boolean
  /** Whether the requirement was met (true for non-required, or score >= 50 for required) */
  requirementMet: boolean
  /** Explanation of why requirement was not met (only present if requirementMet is false) */
  unmetReason?: string
}

/**
 * Standardized tags for strengths
 */
export type StrengthTag =
  | "SKILL_MATCH"
  | "SKILL_EXCEED"
  | "EXPERIENCE_DEPTH"
  | "EXPERIENCE_BREADTH"
  | "LEADERSHIP"
  | "CULTURE_FIT"
  | "GROWTH_POTENTIAL"
  | "DOMAIN_EXPERTISE"
  | "ACHIEVEMENT"
  | "EDUCATION"
  | "CERTIFICATION"

/**
 * Standardized tags for concerns
 */
export type ConcernTag =
  | "SKILL_GAP"
  | "EXPERIENCE_GAP"
  | "EXPERIENCE_MISMATCH"
  | "CAREER_TRAJECTORY"
  | "TENURE_PATTERN"
  | "OVERQUALIFIED"
  | "UNDERQUALIFIED"
  | "LOCATION_CONCERN"
  | "SALARY_EXPECTATION"
  | "RECENCY_GAP"
  | "MISSING_INFO"

/**
 * Valid strength tags for validation
 */
const VALID_STRENGTH_TAGS: StrengthTag[] = [
  "SKILL_MATCH",
  "SKILL_EXCEED",
  "EXPERIENCE_DEPTH",
  "EXPERIENCE_BREADTH",
  "LEADERSHIP",
  "CULTURE_FIT",
  "GROWTH_POTENTIAL",
  "DOMAIN_EXPERTISE",
  "ACHIEVEMENT",
  "EDUCATION",
  "CERTIFICATION",
]

/**
 * Valid concern tags for validation
 */
const VALID_CONCERN_TAGS: ConcernTag[] = [
  "SKILL_GAP",
  "EXPERIENCE_GAP",
  "EXPERIENCE_MISMATCH",
  "CAREER_TRAJECTORY",
  "TENURE_PATTERN",
  "OVERQUALIFIED",
  "UNDERQUALIFIED",
  "LOCATION_CONCERN",
  "SALARY_EXPECTATION",
  "RECENCY_GAP",
  "MISSING_INFO",
]

/**
 * Structured strength identified in CV
 */
export interface IdentifiedStrength {
  /** Standardized tags for categorization */
  tags: StrengthTag[]
  /** Category (e.g., "Technical Skills", "Leadership") */
  category: string
  /** Description of the strength */
  description: string
  /** Why this matters for the specific job */
  relevanceToJob?: string
}

/**
 * Structured concern identified in CV
 */
export interface IdentifiedConcern {
  /** Standardized tags for categorization */
  tags: ConcernTag[]
  /** Category (e.g., "Experience Gap", "Missing Skills") */
  category: string
  /** Description of the concern */
  description: string
  /** Severity level */
  severity: "low" | "medium" | "high"
  /** Potential mitigation strategy */
  mitigation?: string
}

/**
 * Output from ANALYZE_CV step
 */
export interface AnalyzeCVStepOutput {
  /** Overall match score (0-100) */
  score: number
  /** Did the candidate pass the threshold? */
  passed: boolean
  /** The threshold that was used */
  threshold: number
  /** Scoring mode used */
  scoringMode: "weighted" | "average"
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
}

/**
 * ANALYZE_CV Step Executor
 * Analyzes a candidate's CV/resume against job requirements using Anthropic Claude
 */
/**
 * Job posting context for AI analysis
 */
interface JobPostingContext {
  title: string
  description: string
  departmentName?: string
  locations?: string[]
}

@Injectable()
export class AnalyzeCVExecutor extends BaseStepExecutor {
  protected readonly stepTypeName = "ANALYZE_CV"
  private readonly anthropic: Anthropic | null = null

  constructor(
    @Inject(getLoggerToken(AnalyzeCVExecutor.name))
    protected readonly logger: CrocovaLogger,
    private readonly configService: ConfigService,
    private readonly documentsService: DocumentsService,
    private readonly journeyExecutionsRepository: JourneyExecutionsRepository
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
    const scoringMode = config.scoringMode ?? "weighted"
    const threshold = config.scoreThreshold ?? 70

    this.logger.log("Analyzing CV with AI", {
      executionId: context.executionId,
      applicationId: context.application.id,
      jobPostingId: context.application.jobPostingId,
      jobTitle: jobPosting?.title,
      scoreThreshold: threshold,
      scoringMode,
      criteriaCount: criteria.length,
      hasAnthropicClient: !!this.anthropic,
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

      // Calculate weighted score
      const { score, criteriaScores, hasRequiredFailure } = this.calculateWeightedScore(
        analysisResult.criteriaScores,
        criteria,
        scoringMode
      )

      // Determine if candidate passed (check required criteria and threshold)
      const passed = !hasRequiredFailure && score >= threshold

      const output: AnalyzeCVStepOutput = {
        score,
        passed,
        threshold,
        scoringMode,
        criteriaScores,
        summary: analysisResult.summary,
        strengths: analysisResult.strengths,
        concerns: analysisResult.concerns,
        promptUsed: config.showPromptInResults ? promptUsed : undefined,
        modelUsed: "claude-haiku-4-5-20251001",
        analyzedAt: new Date().toISOString(),
        durationMs: Date.now() - startTime,
      }

      this.logger.log("CV analysis completed", {
        executionId: context.executionId,
        score: output.score,
        passed,
        threshold,
        hasRequiredFailure,
        durationMs: output.durationMs,
      })

      // Return failure if candidate did not pass (score below threshold or required criteria failed)
      if (!output.passed) {
        return {
          success: false,
          output: output as unknown as Record<string, unknown>, // Preserve analysis data for frontend display
          error: {
            code: StepErrorCode.VALIDATION_ERROR,
            message: `CV analysis did not pass: score ${output.score}% below threshold ${output.threshold}%`,
            retryable: false,
          },
        }
      }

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
   * Handles templates, legacy string arrays, and missing criteria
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

    // Handle legacy string array format
    if (config.legacyCriteria && config.legacyCriteria.length > 0) {
      const weight = Math.floor(100 / config.legacyCriteria.length)
      return config.legacyCriteria.map((name, index) => ({
        id: name.toLowerCase().replace(/\s+/g, "_"),
        name,
        weight: index === 0 ? weight + (100 % config.legacyCriteria!.length) : weight,
        isRequired: false,
      }))
    }

    // Default criteria from templates
    return DEFAULT_CRITERIA
  }

  /**
   * Calculate weighted score from criteria scores
   */
  private calculateWeightedScore(
    rawScores: Record<string, { score: number; explanation: string }>,
    criteria: CriterionConfig[],
    scoringMode: "weighted" | "average"
  ): { score: number; criteriaScores: CriterionScore[]; hasRequiredFailure: boolean } {
    let totalWeightedScore = 0
    let totalWeight = 0
    let hasRequiredFailure = false
    const criteriaScores: CriterionScore[] = []

    for (const criterion of criteria) {
      const rawResult = rawScores[criterion.id] || { score: 0, explanation: "No data available" }
      const rawScore = Math.max(0, Math.min(100, rawResult.score))

      // Check if requirement is met (non-required always pass, required need score >= 50)
      const requirementMet = !criterion.isRequired || rawScore >= 50

      // Track if any required criteria failed
      if (!requirementMet) {
        hasRequiredFailure = true
      }

      // For failed required criteria, weighted contribution is 0
      const effectiveScore = requirementMet ? rawScore : 0
      const weightedScore =
        scoringMode === "weighted"
          ? (effectiveScore * criterion.weight) / 100
          : effectiveScore / criteria.length

      totalWeightedScore += weightedScore
      totalWeight += criterion.weight

      // Build unmet reason for failed required criteria
      const unmetReason = !requirementMet
        ? `This is a required criterion. The applicant scored ${rawScore}/100 which is below the minimum threshold of 50. Because this requirement was not met, the score counts as 0.`
        : undefined

      criteriaScores.push({
        criterionId: criterion.id,
        criterionName: criterion.name,
        score: rawScore,
        weight: criterion.weight,
        weightedScore: Math.round(weightedScore * 10) / 10,
        explanation: rawResult.explanation,
        matchedKeywords: criterion.keywords?.filter((kw) =>
          rawResult.explanation.toLowerCase().includes(kw.toLowerCase())
        ),
        isRequired: criterion.isRequired,
        requirementMet,
        unmetReason,
      })
    }

    // Calculate final score
    const finalScore =
      scoringMode === "weighted" && totalWeight > 0
        ? Math.round((totalWeightedScore / totalWeight) * 100)
        : Math.round(totalWeightedScore)

    return {
      score: Math.max(0, Math.min(100, finalScore)),
      criteriaScores,
      hasRequiredFailure,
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
    criteria: CriterionConfig[],
    config: AnalyzeCVStepConfig,
    context: StepExecutionContext,
    jobPosting: JobPostingContext | null
  ): Promise<{
    analysisResult: {
      criteriaScores: Record<string, { score: number; explanation: string }>
      summary: string
      strengths: IdentifiedStrength[]
      concerns: IdentifiedConcern[]
    }
    promptUsed: string
  }> {
    // Check for cancellation before long operation
    if (context.abortSignal?.aborted) {
      throw new Error("Analysis cancelled")
    }

    // If no Anthropic client, use stub implementation
    if (!this.anthropic) {
      const stubResult = await this.performStubAnalysis(criteria, context)
      return { analysisResult: stubResult, promptUsed: "[STUB MODE - No AI prompt used]" }
    }

    // Build the enhanced analysis prompt with job context
    const prompt = this.buildAnalysisPrompt(resumeContent, criteria, jobPosting)

    this.logger.debug("Calling Anthropic API for CV analysis", {
      executionId: context.executionId,
      criteriaCount: criteria.length,
    })

    // Call Anthropic API with extended thinking for better reasoning
    const response = await this.anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 8192,
      thinking: {
        type: "enabled",
        budget_tokens: 4000,
      },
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

    try {
      // Try to extract JSON from the response (in case there's extra text)
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        throw new Error("No JSON object found in response")
      }
      const parsed = JSON.parse(jsonMatch[0])

      // Transform to our internal format
      const analysisResult = this.transformAIResponse(parsed, criteria)

      return { analysisResult, promptUsed: prompt }
    } catch (parseError) {
      this.logger.error("Failed to parse Anthropic response as JSON", {
        response: jsonText,
        error: parseError instanceof Error ? parseError.message : String(parseError),
      })
      throw new Error("Failed to parse AI analysis response")
    }
  }

  /**
   * Build the enhanced analysis prompt with job context and per-criterion scoring
   */
  private buildAnalysisPrompt(
    resumeContent: string,
    criteria: CriterionConfig[],
    jobPosting: JobPostingContext | null
  ): string {
    const criteriaList = criteria
      .map((c) => {
        let desc = `- "${c.id}": ${c.name} (weight: ${c.weight}%)`
        if (c.description) desc += `\n  Evaluate: ${c.description}`
        if (c.keywords?.length) desc += `\n  Look for: ${c.keywords.join(", ")}`
        if (c.isRequired) desc += `\n  ⚠️ REQUIRED - score < 50 = automatic rejection`
        return desc
      })
      .join("\n\n")

    const criteriaScoresFormat = criteria
      .map((c) => `    "${c.id}": { "score": <0-100>, "explanation": "<cite specific evidence>" }`)
      .join(",\n")

    // Build job context section if available
    const jobContext = jobPosting
      ? `
## JOB POSITION CONTEXT
**Title:** ${jobPosting.title}
${jobPosting.departmentName ? `**Department:** ${jobPosting.departmentName}` : ""}
${jobPosting.locations?.length ? `**Location(s):** ${jobPosting.locations.join(", ")}` : ""}

**Job Description:**
${jobPosting.description}

---
`
      : ""

    return `You are an expert talent acquisition specialist conducting a thorough candidate evaluation. Your task is to analyze how well this candidate's background matches the specific job requirements.

${jobContext}
## EVALUATION CRITERIA
The hiring team has defined these criteria to evaluate candidates. Score each criterion based on evidence from the resume AND how well it aligns with the job requirements above.

${criteriaList}

---

## CANDIDATE RESUME/CV
\`\`\`
${resumeContent}
\`\`\`

---

## ANALYSIS INSTRUCTIONS

### Scoring Guidelines
- **90-100**: Exceptional match - exceeds job requirements with strong evidence
- **75-89**: Strong match - meets or slightly exceeds requirements
- **60-74**: Adequate match - meets minimum requirements
- **40-59**: Partial match - some relevant experience but gaps exist
- **20-39**: Weak match - significant gaps for this specific role
- **0-19**: Poor match - lacks fundamental requirements

### Critical Rules
1. **Evidence-based scoring**: Every score must cite specific text from the resume
2. **Job-context scoring**: Compare candidate against THIS job's specific requirements, not general standards
3. **No assumptions**: If information is missing, note it and score conservatively
4. **Required criteria**: If marked REQUIRED and score < 50, candidate should be flagged

### Strengths & Concerns
- **Strengths**: Identify 2-4 standout qualifications that make this candidate compelling FOR THIS ROLE
- **Concerns**: Identify 1-3 gaps or risks specific to THIS ROLE's requirements (not generic weaknesses)

Respond ONLY with valid JSON in this exact format:
{
  "criteriaScores": {
${criteriaScoresFormat}
  },
  "summary": "<2-3 sentences: overall fit assessment for THIS specific role>",
  "strengths": [
    {
      "tags": ["<tag1>", "<tag2>"],
      "category": "<area of strength>",
      "description": "<specific strength with evidence>",
      "relevanceToJob": "<why this matters for THIS role>"
    }
  ],
  "concerns": [
    {
      "tags": ["<tag1>", "<tag2>"],
      "category": "<area of concern>",
      "description": "<specific concern>",
      "severity": "low|medium|high",
      "mitigation": "<optional: how this might be addressed>"
    }
  ]
}

### Available Tags for Strengths
- SKILL_MATCH: Has skills explicitly required in job description
- SKILL_EXCEED: Has advanced skills beyond job requirements
- EXPERIENCE_DEPTH: Extensive relevant experience
- EXPERIENCE_BREADTH: Diverse applicable experience
- LEADERSHIP: Management/leadership capabilities
- CULTURE_FIT: Values/approach alignment indicators
- GROWTH_POTENTIAL: High learning ability/adaptability
- DOMAIN_EXPERTISE: Deep knowledge in relevant domain
- ACHIEVEMENT: Quantifiable accomplishments
- EDUCATION: Strong educational background
- CERTIFICATION: Relevant certifications/credentials

### Available Tags for Concerns
- SKILL_GAP: Missing explicitly required skill
- EXPERIENCE_GAP: Insufficient relevant experience
- EXPERIENCE_MISMATCH: Experience in different domain/context
- CAREER_TRAJECTORY: Non-linear or concerning career path
- TENURE_PATTERN: Frequent job changes or very short stints
- OVERQUALIFIED: May be too senior for this role
- UNDERQUALIFIED: May be too junior for this role
- LOCATION_CONCERN: Geographic/relocation considerations
- SALARY_EXPECTATION: Potential compensation mismatch indicators
- RECENCY_GAP: Skills/experience not recent
- MISSING_INFO: Critical information not provided

Be rigorous but fair. Ground every assessment in evidence.`
  }

  /**
   * Validate and filter strength tags to only allowed values
   */
  private validateStrengthTags(tags: unknown[]): StrengthTag[] {
    if (!Array.isArray(tags)) return []
    return tags.filter(
      (t): t is StrengthTag =>
        typeof t === "string" && VALID_STRENGTH_TAGS.includes(t as StrengthTag)
    )
  }

  /**
   * Validate and filter concern tags to only allowed values
   */
  private validateConcernTags(tags: unknown[]): ConcernTag[] {
    if (!Array.isArray(tags)) return []
    return tags.filter(
      (t): t is ConcernTag => typeof t === "string" && VALID_CONCERN_TAGS.includes(t as ConcernTag)
    )
  }

  /**
   * Normalize severity to allowed values
   */
  private normalizeSeverity(severity?: string): "low" | "medium" | "high" {
    if (["low", "medium", "high"].includes(severity || "")) {
      return severity as "low" | "medium" | "high"
    }
    return "medium"
  }

  /**
   * Transform raw AI response to internal format
   */
  private transformAIResponse(
    parsed: Record<string, unknown>,
    criteria: CriterionConfig[]
  ): {
    criteriaScores: Record<string, { score: number; explanation: string }>
    summary: string
    strengths: IdentifiedStrength[]
    concerns: IdentifiedConcern[]
  } {
    // Transform criteria scores
    const rawCriteriaScores = (parsed.criteriaScores || {}) as Record<
      string,
      { score?: number; explanation?: string } | number
    >
    const criteriaScores: Record<string, { score: number; explanation: string }> = {}

    for (const criterion of criteria) {
      const raw = rawCriteriaScores[criterion.id]
      if (typeof raw === "number") {
        // Legacy format: just a number
        criteriaScores[criterion.id] = {
          score: Math.max(0, Math.min(100, Math.round(raw))),
          explanation: "No explanation provided",
        }
      } else if (raw && typeof raw === "object") {
        criteriaScores[criterion.id] = {
          score: Math.max(0, Math.min(100, Math.round(raw.score || 0))),
          explanation: raw.explanation || "No explanation provided",
        }
      } else {
        criteriaScores[criterion.id] = {
          score: 0,
          explanation: "Criterion not evaluated",
        }
      }
    }

    // Transform strengths with tags
    const rawStrengths = (parsed.strengths || []) as Array<
      | string
      | {
          tags?: unknown[]
          category?: string
          description?: string
          relevanceToJob?: string
        }
    >
    const strengths: IdentifiedStrength[] = rawStrengths.map((s) => {
      if (typeof s === "string") {
        return { tags: [], category: "General", description: s }
      }
      return {
        tags: this.validateStrengthTags(s.tags || []),
        category: s.category || "General",
        description: s.description || String(s),
        relevanceToJob: s.relevanceToJob,
      }
    })

    // Transform concerns with tags
    const rawConcerns = (parsed.concerns || []) as Array<
      | string
      | {
          tags?: unknown[]
          category?: string
          description?: string
          severity?: string
          mitigation?: string
        }
    >
    const concerns: IdentifiedConcern[] = rawConcerns.map((c) => {
      if (typeof c === "string") {
        return { tags: [], category: "General", description: c, severity: "medium" as const }
      }
      return {
        tags: this.validateConcernTags(c.tags || []),
        category: c.category || "General",
        description: c.description || String(c),
        severity: this.normalizeSeverity(c.severity),
        mitigation: c.mitigation,
      }
    })

    return {
      criteriaScores,
      summary: String(parsed.summary || "No summary provided"),
      strengths,
      concerns,
    }
  }

  /**
   * Stub implementation for development/testing when ANTHROPIC_API_KEY not set
   */
  private async performStubAnalysis(
    criteria: CriterionConfig[],
    context: StepExecutionContext
  ): Promise<{
    criteriaScores: Record<string, { score: number; explanation: string }>
    summary: string
    strengths: IdentifiedStrength[]
    concerns: IdentifiedConcern[]
  }> {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 100))

    const criteriaScores: Record<string, { score: number; explanation: string }> = {}

    for (const criterion of criteria) {
      const score = Math.floor(60 + Math.random() * 40)
      criteriaScores[criterion.id] = {
        score,
        explanation: `[STUB] Auto-generated score for ${criterion.name}. Set ANTHROPIC_API_KEY for real analysis.`,
      }
    }

    const scores = Object.values(criteriaScores).map((c) => c.score)
    const averageScore = Math.floor(scores.reduce((a, b) => a + b, 0) / scores.length)

    return {
      criteriaScores,
      summary:
        `[STUB] Candidate ${context.application.applicantId} analyzed against ${criteria.length} criteria. ` +
        `Average score: ${averageScore}/100. Set ANTHROPIC_API_KEY for real AI analysis.`,
      strengths:
        averageScore > 75
          ? [
              {
                tags: ["SKILL_MATCH", "EXPERIENCE_DEPTH"] as StrengthTag[],
                category: "Technical Skills",
                description: "Strong technical background (stub)",
                relevanceToJob: "Demonstrates relevant skills for this role (stub)",
              },
              {
                tags: ["EXPERIENCE_BREADTH"] as StrengthTag[],
                category: "Experience",
                description: "Relevant experience (stub)",
              },
            ]
          : [],
      concerns:
        averageScore < 60
          ? [
              {
                tags: ["EXPERIENCE_GAP"] as ConcernTag[],
                category: "Experience",
                description: "Limited experience in required areas (stub)",
                severity: "medium" as const,
                mitigation: "Could be addressed through training (stub)",
              },
            ]
          : [],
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

    // scoringMode must be 'weighted' or 'average'
    if (config.scoringMode !== undefined) {
      if (!["weighted", "average"].includes(config.scoringMode as string)) {
        errors.push("scoringMode must be 'weighted' or 'average'")
      }
    }

    // criteria must be an array of CriterionConfig objects
    if (config.criteria !== undefined) {
      if (!Array.isArray(config.criteria)) {
        errors.push("criteria must be an array")
      } else {
        let totalWeight = 0
        for (let i = 0; i < config.criteria.length; i++) {
          const criterion = config.criteria[i] as Record<string, unknown>
          if (typeof criterion !== "object" || criterion === null) {
            errors.push(`criteria[${i}] must be an object`)
            continue
          }

          // Validate required fields
          if (typeof criterion.id !== "string" || !criterion.id) {
            errors.push(`criteria[${i}].id must be a non-empty string`)
          }
          if (typeof criterion.name !== "string" || !criterion.name) {
            errors.push(`criteria[${i}].name must be a non-empty string`)
          }
          if (
            typeof criterion.weight !== "number" ||
            criterion.weight < 0 ||
            criterion.weight > 100
          ) {
            errors.push(`criteria[${i}].weight must be a number between 0 and 100`)
          } else {
            totalWeight += criterion.weight as number
          }
          if (typeof criterion.isRequired !== "boolean") {
            errors.push(`criteria[${i}].isRequired must be a boolean`)
          }
        }

        // Validate total weight (should be 100, with 5% tolerance)
        if (config.criteria.length > 0 && (totalWeight < 95 || totalWeight > 105)) {
          errors.push(`Criteria weights must sum to approximately 100 (current: ${totalWeight})`)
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
