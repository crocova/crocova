export { LlmModule } from "./llm.module"
export { LlmService } from "./llm.service"

// Prompts
export {
  buildCriteriaExtractionPrompt,
  buildCVAnalysisPrompt,
  CONCERN_TAGS,
  type ConcernTag,
  type CriteriaExtractionInput,
  CriteriaExtractionResponseSchema,
  type CriterionConfig,
  type CVAnalysisInput,
  CVAnalysisResponseSchema,
  type CVAnalysisResponse,
  type IdentifiedConcern,
  type IdentifiedStrength,
  type JobPostingContext,
  STRENGTH_TAGS,
  type StrengthTag,
} from "./prompts"
