/**
 * Application-related types for public job applications
 */

// Application status enum (matches backend)
export type ApplicationStatus =
  | "PENDING"
  | "REVIEWING"
  | "INTERVIEW"
  | "OFFERED"
  | "REJECTED"
  | "HIRED"
  | "WITHDRAWN"

// Applicant information for creating an application
export interface ApplicantInfoDto {
  firstName: string
  lastName: string
  email: string
  phone?: string
  profileData?: Record<string, unknown>
  gdprConsent?: boolean
  marketingConsent?: boolean
}

// Request body for creating a job application
export interface CreateApplicationDto {
  jobPostingId: string
  applicant: ApplicantInfoDto
  formResponses?: Record<string, unknown>
  resumeUrl?: string
  resumeFileName?: string
  coverLetter?: string
  documents?: unknown[]
  source?: string
  sourceDetail?: string
  referralSource?: string
}

// Response after creating an application
export interface ApplicationResponseDto {
  id: string
  applicantId: string
  jobPostingId: string
  organizationId: string
  status: ApplicationStatus
  formResponses: Record<string, unknown>
  resumeUrl: string | null
  resumeFileName: string | null
  coverLetter: string | null
  submittedAt: string
  createdAt: string
}

// Public status response for applicants checking their application
export interface PublicApplicationStatusDto {
  id: string
  status: ApplicationStatus
  jobPostingTitle: string
  organizationName: string
  submittedAt: string
}

// Request for getting a presigned upload URL
export interface RequestUploadUrlDto {
  fileName: string
  contentType: string
  fileSize: number
  jobPostingId: string
}

// Response with presigned upload URL
export interface UploadUrlResponseDto {
  uploadUrl: string
  key: string
  expiresIn: number
}

// Allowed file types for resume upload
export const ALLOWED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const

export type AllowedResumeType = (typeof ALLOWED_RESUME_TYPES)[number]

// Maximum file size (10MB)
export const MAX_RESUME_SIZE = 10 * 1024 * 1024
