/**
 * CV Analysis Prompt
 *
 * Analyzes a candidate's CV/resume against job requirements and criteria.
 */

import type { ConcernTag, StrengthTag } from "./building-blocks"
import {
  CONCERN_TAGS_INSTRUCTION,
  EVIDENCE_BASED_GUIDELINES,
  JSON_ONLY_FORMAT,
  RECRUITER_PERSONA,
  SCORING_GUIDELINES,
  STRENGTH_TAGS_INSTRUCTION,
} from "./building-blocks"

// ============================================================================
// TYPES
// ============================================================================

/**
 * Individual criterion configuration for CV analysis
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
 * Job posting context for CV analysis
 */
export interface JobPostingContext {
  /** Job title */
  title: string
  /** Full job description */
  description: string
  /** Department name if available */
  departmentName?: string
  /** Job locations */
  locations?: string[]
}

/**
 * Input for building the CV analysis prompt
 */
export interface CVAnalysisInput {
  /** The resume/CV content to analyze */
  resumeContent: string
  /** Criteria to evaluate the candidate against */
  criteria: CriterionConfig[]
  /** Optional job posting context for better analysis */
  jobPosting?: JobPostingContext
}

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

// ============================================================================
// PROMPT BUILDER
// ============================================================================

/**
 * Build the CV analysis prompt
 */
export function buildCVAnalysisPrompt(input: CVAnalysisInput): string {
  const { resumeContent, criteria, jobPosting } = input

  const criteriaList = buildCriteriaList(criteria)
  const criteriaScoresFormat = buildCriteriaScoresFormat(criteria)
  const jobContext = buildJobContext(jobPosting)

  return `${RECRUITER_PERSONA}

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

${SCORING_GUIDELINES}

${EVIDENCE_BASED_GUIDELINES}

### Strengths & Concerns
- **Strengths**: Identify 2-4 standout qualifications that make this candidate compelling FOR THIS ROLE
- **Concerns**: Identify 1-3 gaps or risks specific to THIS ROLE's requirements (not generic weaknesses)

${JSON_ONLY_FORMAT}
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

${STRENGTH_TAGS_INSTRUCTION}

${CONCERN_TAGS_INSTRUCTION}`
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/** Format an array of criteria into a human-readable numbered list for the prompt */
function buildCriteriaList(criteria: CriterionConfig[]): string {
  return criteria
    .map((c) => {
      let desc = `- "${c.id}": ${c.name}`
      if (c.description) desc += `\n  Evaluate: ${c.description}`
      if (c.keywords?.length)
        desc += `\n  Related concepts (for context, NOT literal matching): ${c.keywords.join(", ")}`
      if (c.isRequired) desc += `\n  ⚠️ REQUIRED - score < 50 = automatic rejection`
      return desc
    })
    .join("\n\n")
}

/** Build the JSON template fragment showing expected score fields for each criterion */
function buildCriteriaScoresFormat(criteria: CriterionConfig[]): string {
  return criteria
    .map((c) => `    "${c.id}": { "score": <0-100>, "explanation": "<cite specific evidence>" }`)
    .join(",\n")
}

/** Build the job position context section of the prompt from optional posting data */
function buildJobContext(jobPosting?: JobPostingContext): string {
  if (!jobPosting) return ""

  const jobContextLines: string[] = [`**Title:** ${jobPosting.title}`]
  if (jobPosting.departmentName) {
    jobContextLines.push(`**Department:** ${jobPosting.departmentName}`)
  }
  if (jobPosting.locations?.length) {
    jobContextLines.push(`**Location(s):** ${jobPosting.locations.join(", ")}`)
  }

  return `## JOB POSITION CONTEXT
${jobContextLines.join("\n")}

**Job Description:**
${jobPosting.description}

---

`
}

// Re-export schema
export { CVAnalysisResponseSchema, type CVAnalysisResponse } from "./schemas"
