/**
 * Criteria Extraction Prompt
 *
 * Extracts CV evaluation criteria from a job description using AI.
 */

import { JSON_ONLY_FORMAT } from "./building-blocks"

// ============================================================================
// TYPES
// ============================================================================

/**
 * Input for building the criteria extraction prompt
 */
export interface CriteriaExtractionInput {
  /** The job description to extract criteria from */
  jobDescription: string
}

// ============================================================================
// PROMPT BUILDER
// ============================================================================

/**
 * Build the criteria extraction prompt
 */
export function buildCriteriaExtractionPrompt(input: CriteriaExtractionInput): string {
  const { jobDescription } = input

  return `Analyze this job description and extract 4-6 evaluation criteria for screening candidate CVs/resumes.

For each criterion, provide:
- id: A unique kebab-case identifier (e.g., "technical-skills", "leadership-experience")
- name: A short display name (2-4 words)
- description: What to evaluate for this criterion (1 sentence)
- keywords: Array of 3-7 keywords to look for in CVs (lowercase, specific to this role)
- isRequired: Whether this is a must-have (true/false, max 2 required criteria)

${JSON_ONLY_FORMAT}

Example format:
[
  {
    "id": "technical-skills",
    "name": "Technical Skills",
    "description": "Proficiency in required programming languages and frameworks",
    "keywords": ["python", "javascript", "react", "node.js", "aws"],
    "isRequired": true
  }
]

JOB DESCRIPTION:
${jobDescription}

Return the JSON array now:`
}

// Re-export schema
export { CriteriaExtractionResponseSchema } from "./schemas"
