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
 * Individual criterion configuration
 */
export interface CriterionConfig {
  /** Unique identifier for the criterion */
  id: string
  /** Display name (e.g., "Technical Skills") */
  name: string
  /** Optional description/tooltip for what to evaluate */
  description?: string
  /** Optional keywords to look for in the CV */
  keywords?: string[]
  /** If true, failing this criterion (score < 50) fails the candidate regardless of total */
  isRequired: boolean
}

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

    this.logger.log("Analyzing CV with AI", {
      executionId: context.executionId,
      applicationId: context.application.id,
      jobPostingId: context.application.jobPostingId,
      jobTitle: jobPosting?.title,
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

      // Transform criteria scores (informational only - no pass/fail determination)
      const criteriaScores = this.transformCriteriaScores(analysisResult.criteriaScores, criteria)

      // Build output - all CV analysis requires human review
      const output: AnalyzeCVStepOutput = {
        criteriaScores,
        summary: analysisResult.summary,
        strengths: analysisResult.strengths,
        concerns: analysisResult.concerns,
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
   * Perform CV analysis using Anthropic Claude
   * Falls back to stub implementation if API key not configured
   */
  private async performAnalysis(
    resumeContent: string,
    criteria: CriterionConfig[],
    _config: AnalyzeCVStepConfig,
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
        let desc = `- "${c.id}": ${c.name}`
        if (c.description) desc += `\n  Evaluate: ${c.description}`
        if (c.keywords?.length)
          desc += `\n  Related concepts (for context, NOT literal matching): ${c.keywords.join(", ")}`
        if (c.isRequired) desc += `\n  ⚠️ REQUIRED - score < 50 = automatic rejection`
        return desc
      })
      .join("\n\n")

    const criteriaScoresFormat = criteria
      .map((c) => `    "${c.id}": { "score": <0-100>, "explanation": "<cite specific evidence>" }`)
      .join(",\n")

    // Build job context section if available
    let jobContext = ""
    if (jobPosting) {
      const jobContextLines: string[] = [`**Title:** ${jobPosting.title}`]
      if (jobPosting.departmentName) {
        jobContextLines.push(`**Department:** ${jobPosting.departmentName}`)
      }
      if (jobPosting.locations?.length) {
        jobContextLines.push(`**Location(s):** ${jobPosting.locations.join(", ")}`)
      }
      jobContext = `
## JOB POSITION CONTEXT
${jobContextLines.join("\n")}

**Job Description:**
${jobPosting.description}

---
`
    }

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
- **90-100**: Exceptional - demonstrates deep expertise with concrete achievements; can infer mastery
- **75-89**: Strong - clear evidence of competency; transferable skills that apply directly
- **60-74**: Adequate - foundational experience that could grow into the role
- **40-59**: Partial - some relevant background but would need significant development
- **20-39**: Weak - minimal relevant experience; mostly unrelated background
- **0-19**: Poor - no discernible relevant experience or capabilities

**IMPORTANT**: Score based on INFERRED CAPABILITY, not keyword presence. A senior engineer's CV may not list "git" but clearly uses version control.

### Critical Rules
1. **Evidence-based scoring**: Every score must cite specific text from the resume
2. **Job-context scoring**: Compare candidate against THIS job's specific requirements, not general standards
3. **No assumptions**: If information is missing, note it and score conservatively
4. **Required criteria**: If marked REQUIRED and score < 50, candidate should be flagged
5. **Avoid false positives**: Do NOT inflate scores just because keywords appear. Evaluate:
   - Depth of experience (years, projects, achievements)
   - Context of usage (professional vs. academic vs. hobby)
   - Recency and relevance to THIS role
   - Demonstrated results, not just technology lists

### Deduction & Inference Guidelines
1. **Infer from context**: If someone worked as "Site Reliability Engineer at Google for 5 years", infer they have strong Linux, cloud infrastructure, and monitoring skills even if not explicitly stated
2. **Recognize equivalents**: "AWS experience" is relevant for "cloud infrastructure"; "React" experience indicates "frontend development" capability
3. **Value transferable skills**: A backend engineer can likely learn a new framework; focus on foundational capabilities
4. **Beware buzzword stuffing**: A CV listing 50 technologies with no depth evidence should score LOWER than one with fewer but demonstrated expertise
5. **Quality over quantity**: Deep experience in 3 relevant areas beats shallow mentions of 10
6. **Context matters**: "Python" on a data scientist CV means different depth than "Python" on a marketing CV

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
      { score?: number; explanation?: string }
    >
    const criteriaScores: Record<string, { score: number; explanation: string }> = {}

    for (const criterion of criteria) {
      const raw = rawCriteriaScores[criterion.id]
      if (raw && typeof raw === "object") {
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
    const rawStrengths = (parsed.strengths || []) as Array<{
      tags?: unknown[]
      category?: string
      description?: string
      relevanceToJob?: string
    }>
    const strengths: IdentifiedStrength[] = rawStrengths.map((s) => ({
      tags: this.validateStrengthTags(s.tags || []),
      category: s.category || "General",
      description: s.description || "",
      relevanceToJob: s.relevanceToJob,
    }))

    // Transform concerns with tags
    const rawConcerns = (parsed.concerns || []) as Array<{
      tags?: unknown[]
      category?: string
      description?: string
      severity?: string
      mitigation?: string
    }>
    const concerns: IdentifiedConcern[] = rawConcerns.map((c) => ({
      tags: this.validateConcernTags(c.tags || []),
      category: c.category || "General",
      description: c.description || "",
      severity: this.normalizeSeverity(c.severity),
      mitigation: c.mitigation,
    }))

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
