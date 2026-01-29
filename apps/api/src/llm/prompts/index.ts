/**
 * LLM Prompts
 *
 * Simple prompt builders and schemas for LLM interactions.
 */

// Building blocks (tags, constants)
export { CONCERN_TAGS, type ConcernTag, STRENGTH_TAGS, type StrengthTag } from "./building-blocks"

// CV Analysis
export {
  buildCVAnalysisPrompt,
  type CriterionConfig,
  type CVAnalysisInput,
  CVAnalysisResponseSchema,
  type CVAnalysisResponse,
  type IdentifiedConcern,
  type IdentifiedStrength,
  type JobPostingContext,
} from "./cv-analysis.prompt"

// Criteria Extraction
export {
  buildCriteriaExtractionPrompt,
  type CriteriaExtractionInput,
  CriteriaExtractionResponseSchema,
} from "./criteria-extraction.prompt"
