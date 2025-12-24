import type { CriterionConfig } from "../execution/executors/analyze-cv.executor"

/**
 * CV Analysis Template definition
 */
export interface CVAnalysisTemplate {
  /** Unique template ID */
  id: string
  /** Display name */
  name: string
  /** Description of when to use this template */
  description: string
  /** Category for grouping */
  category: "technical" | "creative" | "executive" | "entry_level" | "sales" | "custom"
  /** Icon identifier */
  icon: string
  /** Pre-configured criteria with weights */
  criteria: CriterionConfig[]
  /** Whether this is a system template (vs organization-created) */
  isSystemTemplate: boolean
}

/**
 * System-provided CV analysis templates
 */
export const CV_ANALYSIS_TEMPLATES: CVAnalysisTemplate[] = [
  {
    id: "system-technical",
    name: "Technical Role",
    description: "Software engineering, DevOps, data science, and technical positions",
    category: "technical",
    icon: "code",
    isSystemTemplate: true,
    criteria: [
      {
        id: "technical_skills",
        name: "Technical Skills",
        description: "Programming languages, frameworks, tools, and technologies",
        weight: 35,
        keywords: ["python", "javascript", "react", "node", "aws", "docker", "kubernetes"],
        isRequired: true,
      },
      {
        id: "experience",
        name: "Relevant Experience",
        description: "Years and quality of experience in similar roles",
        weight: 30,
        isRequired: false,
      },
      {
        id: "projects",
        name: "Projects & Portfolio",
        description: "Demonstrated work, open source contributions, personal projects",
        weight: 20,
        keywords: ["github", "portfolio", "project", "built", "developed"],
        isRequired: false,
      },
      {
        id: "education",
        name: "Education & Certifications",
        description: "Degrees, bootcamps, certifications relevant to the role",
        weight: 15,
        keywords: ["degree", "certificate", "certification", "university", "bootcamp"],
        isRequired: false,
      },
    ],
  },
  {
    id: "system-creative",
    name: "Creative Role",
    description: "Design, marketing, content creation, and creative positions",
    category: "creative",
    icon: "palette",
    isSystemTemplate: true,
    criteria: [
      {
        id: "portfolio",
        name: "Portfolio & Creative Work",
        description: "Quality and diversity of creative work samples",
        weight: 40,
        keywords: ["portfolio", "behance", "dribbble", "design", "creative"],
        isRequired: true,
      },
      {
        id: "creativity",
        name: "Creative Thinking",
        description: "Innovation, originality, and problem-solving approach",
        weight: 25,
        isRequired: false,
      },
      {
        id: "experience",
        name: "Industry Experience",
        description: "Experience in relevant creative industries or roles",
        weight: 25,
        isRequired: false,
      },
      {
        id: "tools",
        name: "Tools & Software",
        description: "Proficiency in design tools and creative software",
        weight: 10,
        keywords: ["figma", "sketch", "photoshop", "illustrator", "after effects"],
        isRequired: false,
      },
    ],
  },
  {
    id: "system-executive",
    name: "Executive / Leadership",
    description: "C-suite, VP, director, and senior management positions",
    category: "executive",
    icon: "briefcase",
    isSystemTemplate: true,
    criteria: [
      {
        id: "leadership",
        name: "Leadership Experience",
        description: "Team management, organizational leadership, strategic initiatives",
        weight: 35,
        keywords: ["led", "managed", "directed", "team", "organization"],
        isRequired: true,
      },
      {
        id: "experience",
        name: "Executive Experience",
        description: "Years in senior/executive positions and scope of responsibility",
        weight: 30,
        keywords: ["vp", "director", "ceo", "cto", "head of", "senior"],
        isRequired: true,
      },
      {
        id: "strategic",
        name: "Strategic Thinking",
        description: "Business strategy, vision setting, long-term planning",
        weight: 20,
        keywords: ["strategy", "vision", "growth", "transformation"],
        isRequired: false,
      },
      {
        id: "education",
        name: "Education & Credentials",
        description: "Relevant degrees, MBA, executive education",
        weight: 15,
        keywords: ["mba", "degree", "executive", "university"],
        isRequired: false,
      },
    ],
  },
  {
    id: "system-entry-level",
    name: "Entry Level / Graduate",
    description: "Junior positions, internships, and recent graduates",
    category: "entry_level",
    icon: "graduation-cap",
    isSystemTemplate: true,
    criteria: [
      {
        id: "education",
        name: "Education & Academic Performance",
        description: "Degree, GPA, relevant coursework, academic achievements",
        weight: 35,
        keywords: ["degree", "gpa", "university", "college", "graduated"],
        isRequired: false,
      },
      {
        id: "skills",
        name: "Skills & Learning Ability",
        description: "Technical and soft skills, ability to learn quickly",
        weight: 30,
        isRequired: true,
      },
      {
        id: "projects",
        name: "Projects & Internships",
        description: "Academic projects, internships, volunteer work",
        weight: 25,
        keywords: ["project", "internship", "volunteer", "hackathon"],
        isRequired: false,
      },
      {
        id: "potential",
        name: "Potential & Attitude",
        description: "Enthusiasm, growth mindset, cultural fit indicators",
        weight: 10,
        isRequired: false,
      },
    ],
  },
  {
    id: "system-sales",
    name: "Sales & Business Development",
    description: "Sales, account management, and business development roles",
    category: "sales",
    icon: "trending-up",
    isSystemTemplate: true,
    criteria: [
      {
        id: "track_record",
        name: "Sales Track Record",
        description: "Quota achievement, revenue generated, deals closed",
        weight: 40,
        keywords: ["quota", "revenue", "sales", "closed", "achieved", "exceeded"],
        isRequired: true,
      },
      {
        id: "experience",
        name: "Industry Experience",
        description: "Experience in relevant industry or market segment",
        weight: 25,
        isRequired: false,
      },
      {
        id: "communication",
        name: "Communication Skills",
        description: "Presentation, negotiation, relationship building",
        weight: 20,
        keywords: ["presentation", "negotiation", "client", "relationship"],
        isRequired: false,
      },
      {
        id: "education",
        name: "Education & Training",
        description: "Relevant education and sales training certifications",
        weight: 15,
        isRequired: false,
      },
    ],
  },
]

/**
 * Get a template by ID
 */
export function getTemplateById(templateId: string): CVAnalysisTemplate | undefined {
  return CV_ANALYSIS_TEMPLATES.find((t) => t.id === templateId)
}

/**
 * Default criteria to use when no template or config specified
 */
export const DEFAULT_CRITERIA: CriterionConfig[] = [
  {
    id: "experience",
    name: "Experience",
    description: "Relevant work experience and career history",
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
    description: "Educational background and qualifications",
    weight: 30,
    isRequired: false,
  },
]
