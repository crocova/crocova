import Anthropic from "@anthropic-ai/sdk"
import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import type { CriterionConfig } from "../execution/executors/analyze-cv.executor"

/**
 * Service for extracting CV analysis criteria from job descriptions using AI
 */
@Injectable()
export class CriteriaExtractionService {
  private readonly anthropic: Anthropic | null = null

  constructor(
    @Inject(getLoggerToken(CriteriaExtractionService.name))
    private readonly logger: CrocovaLogger,
    private readonly configService: ConfigService
  ) {
    const apiKey = this.configService.get<string>("ANTHROPIC_API_KEY")
    if (apiKey) {
      this.anthropic = new Anthropic({ apiKey })
    } else {
      this.logger.warn("ANTHROPIC_API_KEY not configured - criteria extraction will not work")
    }
  }

  /**
   * Extract CV evaluation criteria from a job description using AI
   */
  async extractCriteriaFromJobDescription(jobDescription: string): Promise<CriterionConfig[]> {
    if (!this.anthropic) {
      this.logger.warn("Anthropic client not available, returning default criteria")
      return this.getDefaultCriteria()
    }

    const prompt = this.buildExtractionPrompt(jobDescription)

    try {
      this.logger.log("Extracting criteria from job description")
      const startTime = Date.now()

      const response = await this.anthropic.messages.create({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 4000,
        thinking: {
          type: "enabled",
          budget_tokens: 2000,
        },
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      })

      const durationMs = Date.now() - startTime
      this.logger.log(`Criteria extraction completed in ${durationMs}ms`)

      // Extract and parse the response
      const textContent = response.content.find((block) => block.type === "text")
      if (!textContent || textContent.type !== "text") {
        this.logger.error("No text content in AI response")
        return this.getDefaultCriteria()
      }

      const criteria = this.parseAIResponse(textContent.text)
      return criteria
    } catch (error) {
      this.logger.error("Error extracting criteria from job description", {
        error: error instanceof Error ? error.message : String(error),
      })
      return this.getDefaultCriteria()
    }
  }

  /**
   * Build the prompt for criteria extraction
   */
  private buildExtractionPrompt(jobDescription: string): string {
    return `Analyze this job description and extract 4-6 evaluation criteria for screening candidate CVs/resumes.

For each criterion, provide:
- id: A unique kebab-case identifier (e.g., "technical-skills", "leadership-experience")
- name: A short display name (2-4 words)
- description: What to evaluate for this criterion (1 sentence)
- weight: Suggested importance as percentage (0-100, all weights should sum to 100)
- keywords: Array of 3-7 keywords to look for in CVs (lowercase, specific to this role)
- isRequired: Whether this is a must-have (true/false, max 2 required criteria)

Return ONLY a valid JSON array with no additional text or explanation.

Example format:
[
  {
    "id": "technical-skills",
    "name": "Technical Skills",
    "description": "Proficiency in required programming languages and frameworks",
    "weight": 35,
    "keywords": ["python", "javascript", "react", "node.js", "aws"],
    "isRequired": true
  }
]

JOB DESCRIPTION:
${jobDescription}

Return the JSON array now:`
  }

  /**
   * Parse the AI response into CriterionConfig array
   */
  private parseAIResponse(text: string): CriterionConfig[] {
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\[[\s\S]*\]/)
      if (!jsonMatch) {
        this.logger.warn("Could not find JSON array in AI response")
        return this.getDefaultCriteria()
      }

      const parsed = JSON.parse(jsonMatch[0])

      if (!Array.isArray(parsed)) {
        this.logger.warn("Parsed response is not an array")
        return this.getDefaultCriteria()
      }

      // Validate and transform each criterion
      const criteria: CriterionConfig[] = parsed.map((item: Record<string, unknown>, index) => ({
        id: String(item.id || `criterion-${index}`),
        name: String(item.name || `Criterion ${index + 1}`),
        description: item.description ? String(item.description) : undefined,
        weight: typeof item.weight === "number" ? Math.round(item.weight) : 0,
        keywords: Array.isArray(item.keywords)
          ? item.keywords.map((k: unknown) => String(k).toLowerCase())
          : undefined,
        isRequired: Boolean(item.isRequired),
      }))

      // Ensure weights sum to 100
      const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0)
      if (totalWeight !== 100 && criteria.length > 0) {
        if (totalWeight === 0) {
          // If all weights are 0, distribute equally
          const equalWeight = Math.floor(100 / criteria.length)
          criteria.forEach((c, i) => {
            c.weight =
              i === criteria.length - 1 ? 100 - equalWeight * (criteria.length - 1) : equalWeight
          })
        } else {
          // Normalize weights to sum to 100
          const factor = 100 / totalWeight
          let remainingWeight = 100
          criteria.forEach((c, i) => {
            if (i === criteria.length - 1) {
              c.weight = remainingWeight
            } else {
              c.weight = Math.round(c.weight * factor)
              remainingWeight -= c.weight
            }
          })
        }
      }

      return criteria
    } catch (error) {
      this.logger.error("Failed to parse AI response", {
        error: error instanceof Error ? error.message : String(error),
        text: text.substring(0, 500),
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
        weight: 35,
        isRequired: false,
      },
      {
        id: "skills",
        name: "Skills",
        description: "Technical and soft skills relevant to the position",
        weight: 35,
        isRequired: false,
      },
      {
        id: "education",
        name: "Education",
        description: "Educational background and certifications",
        weight: 30,
        isRequired: false,
      },
    ]
  }
}
