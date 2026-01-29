/**
 * Zod Schemas for LLM Responses
 *
 * All schemas for structured output validation in one file.
 */

import { z } from "zod"

import { CONCERN_TAGS, STRENGTH_TAGS } from "./building-blocks"

// ============================================================================
// CV ANALYSIS SCHEMAS
// ============================================================================

/**
 * Schema for identified strengths in CV analysis
 */
export const IdentifiedStrengthSchema = z.object({
  tags: z.array(z.enum(STRENGTH_TAGS)),
  category: z.string(),
  description: z.string(),
  relevanceToJob: z.string().optional(),
})

/**
 * Schema for identified concerns in CV analysis
 */
export const IdentifiedConcernSchema = z.object({
  tags: z.array(z.enum(CONCERN_TAGS)),
  category: z.string(),
  description: z.string(),
  severity: z.enum(["low", "medium", "high"]),
  mitigation: z.string().optional(),
})

/**
 * Schema for criterion score
 */
export const CriterionScoreSchema = z.object({
  score: z.number().min(0).max(100),
  explanation: z.string(),
})

/**
 * Schema for the complete CV analysis response
 */
export const CVAnalysisResponseSchema = z.object({
  criteriaScores: z.record(z.string(), CriterionScoreSchema),
  summary: z.string(),
  strengths: z.array(IdentifiedStrengthSchema),
  concerns: z.array(IdentifiedConcernSchema),
})

export type CVAnalysisResponse = z.infer<typeof CVAnalysisResponseSchema>

// ============================================================================
// CRITERIA EXTRACTION SCHEMAS
// ============================================================================

/**
 * Schema for a single extracted criterion
 */
export const ExtractedCriterionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  keywords: z.array(z.string()),
  isRequired: z.boolean(),
})

/**
 * Schema for the complete criteria extraction response
 */
export const CriteriaExtractionResponseSchema = z.array(ExtractedCriterionSchema)
