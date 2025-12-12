/**
 * Application-related types for public job applications
 */

// Import and re-export ApplicationStatus from shared types (matches Prisma enum)
import { ApplicationStatus } from "@crocova/types"

export { ApplicationStatus }

// Allowed file types for resume upload
export const ALLOWED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const

// Maximum file size (10MB)
export const MAX_RESUME_SIZE = 10 * 1024 * 1024
