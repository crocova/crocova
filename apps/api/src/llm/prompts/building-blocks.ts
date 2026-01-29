/**
 * Prompt Building Blocks
 *
 * Simple constants for constructing prompts. No classes, no interfaces.
 */

// ============================================================================
// TAGS
// ============================================================================

/**
 * Valid strength tags for CV analysis
 */
export const STRENGTH_TAGS = [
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
] as const

export type StrengthTag = (typeof STRENGTH_TAGS)[number]

/**
 * Valid concern tags for CV analysis
 */
export const CONCERN_TAGS = [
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
] as const

export type ConcernTag = (typeof CONCERN_TAGS)[number]

// ============================================================================
// PERSONAS
// ============================================================================

/** Persona prompt instructing the LLM to act as an expert talent acquisition specialist */
export const RECRUITER_PERSONA = `You are an expert talent acquisition specialist conducting a thorough candidate evaluation. Your task is to analyze how well this candidate's background matches the specific job requirements.`

// ============================================================================
// OUTPUT FORMATS
// ============================================================================

/** Output format instruction requiring the LLM to respond with valid JSON only */
export const JSON_ONLY_FORMAT = `Respond ONLY with valid JSON in the specified format. Do not include any additional text, explanation, or markdown code blocks.`

// ============================================================================
// GUIDELINES
// ============================================================================

/** Scoring rubric defining score ranges (0-100) and evidence-based evaluation rules */
export const SCORING_GUIDELINES = `### Scoring Guidelines
- **90-100**: Exceptional - demonstrates deep expertise with concrete achievements; can infer mastery
- **75-89**: Strong - clear evidence of competency; transferable skills that apply directly
- **60-74**: Adequate - foundational experience that could grow into the role
- **40-59**: Partial - some relevant background but would need significant development
- **20-39**: Weak - minimal relevant experience; mostly unrelated background
- **0-19**: Poor - no discernible relevant experience or capabilities

**IMPORTANT**: Score based on INFERRED CAPABILITY, not keyword presence. A senior engineer's CV may not list "git" but clearly uses version control.`

/** Guidelines enforcing evidence-based scoring, inference rules, and anti-buzzword policies */
export const EVIDENCE_BASED_GUIDELINES = `### Critical Rules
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

Be rigorous but fair. Ground every assessment in evidence.`

// ============================================================================
// TAG INSTRUCTIONS
// ============================================================================

/** Prompt section listing available strength tags with descriptions for LLM reference */
export const STRENGTH_TAGS_INSTRUCTION = `### Available Tags for Strengths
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
- CERTIFICATION: Relevant certifications/credentials`

/** Prompt section listing available concern tags with descriptions for LLM reference */
export const CONCERN_TAGS_INSTRUCTION = `### Available Tags for Concerns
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
- MISSING_INFO: Critical information not provided`
