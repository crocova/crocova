// ==============================================
// Job Posting Enums (re-exported from Prisma via API)
// ==============================================

// Import for local use, then re-export
import {
  ApplicationStatus,
  EmailTemplateCategory,
  EmailTemplateEventAction,
  EmailTemplateStatus,
  JobPostingEventAction,
  JobPostingStatus,
  PreviewLayout,
} from "@crocova/api/types"
// Job Posting DTOs - Import JobPostingSummaryDto for local use

// ==============================================
// Shared Form Types (used by frontend components)
// ==============================================

// Import and re-export CustomField types from API
import type {
  CustomFieldType as ApiCustomFieldType,
  CustomFieldDto,
  CustomFieldOptionDto,
  ExpandedCustomFieldDto,
  JobPostingSummaryDto,
  QuestionGroupReferenceDto,
} from "@crocova/api/types"

// =============================================
// Enums (must match Prisma schema exactly)
// =============================================

export enum UserRole {
  SUPERADMIN = "SUPERADMIN",
  ADMIN = "ADMIN",
  USER = "USER",
  PENDING = "PENDING",
}

export enum UserStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  PENDING = "PENDING",
}

export enum InvitationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  EXPIRED = "EXPIRED",
  REVOKED = "REVOKED",
}

export enum AuthEventAction {
  USER_SIGN_IN = "USER_SIGN_IN",
  USER_SIGN_OUT = "USER_SIGN_OUT",
  TOKEN_REFRESHED = "TOKEN_REFRESHED",
}

export enum MemberStatus {
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
}

export enum OrganizationPlan {
  FREE = "FREE",
  PRO = "PRO",
  ENTERPRISE = "ENTERPRISE",
}

export enum OrganizationRole {
  OWNER = "OWNER",
  ADMIN = "ADMIN",
  MEMBER = "MEMBER",
  VIEWER = "VIEWER",
}

export enum OrganizationStatus {
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
  ARCHIVED = "ARCHIVED",
}

export enum TeamRole {
  LEAD = "LEAD",
  MEMBER = "MEMBER",
}

export {
  ApplicationStatus,
  JobPostingStatus,
  PreviewLayout,
  JobPostingEventAction,
  EmailTemplateCategory,
  EmailTemplateStatus,
  EmailTemplateEventAction,
}

// CustomFieldType, CustomFieldOptionDto, and CustomFieldDto are re-exported below

// ==============================================
// Re-export DTO types from API (type-only, no runtime)
// ==============================================

// Common DTOs
export type {
  PaginationQueryDto,
  PaginatedResponseDto,
  SuccessResponseDto,
  MessageResponseDto,
  UserSummaryDto,
} from "@crocova/api/types"

// User DTOs
export type { UserDto, AccountDto, CreateUserDto, UpdateUserDto } from "@crocova/api/types"

// Invitation DTOs
export type { InvitationDto, CreateInvitationDto } from "@crocova/api/types"

// Organization DTOs
export type {
  OrganizationDto,
  OrganizationWithDetailsDto,
  OrganizationWithUserRoleDto,
  SwitchOrganizationResponseDto,
  CreateOrganizationDto,
  UpdateOrganizationDto,
  UploadLogoResponseDto,
} from "@crocova/api/types"

// Organization Member DTOs
export type {
  OrganizationMemberDto,
  OrganizationMemberWithUserDto,
  AddMemberDto,
  UpdateMemberRoleDto,
} from "@crocova/api/types"

// Organization Invitation DTOs
export type {
  OrganizationInvitationDto,
  OrganizationInvitationWithDetailsDto,
  ValidateTokenResponseDto,
  AcceptInvitationResponseDto,
  OrganizationSummaryDto,
  CreateOrganizationInvitationDto,
} from "@crocova/api/types"

// Team DTOs
export type {
  TeamDto,
  TeamWithDetailsDto,
  TeamWithMembersDto,
  TeamMemberSummaryDto,
  CreateTeamDto,
  UpdateTeamDto,
} from "@crocova/api/types"

// Team Member DTOs
export type {
  TeamMemberDto,
  TeamMemberWithUserDto,
  AddTeamMemberDto,
  UpdateTeamMemberRoleDto,
} from "@crocova/api/types"

// Auth DTOs
export type {
  AuthTokensDto,
  UserProfileDto,
  AuthLoginResponseDto,
  SessionUserResponseDto,
  LogoutResponseDto,
  ValidateInvitationResponseDto,
  ValidateSessionDto,
  ValidateInvitationDto,
  AuthEventDto,
  SessionDto,
  SessionWithUserDto,
} from "@crocova/api/types"

// Admin DTOs
export type {
  AdminStatsDto,
  AdminOrganizationDto,
  CreateOrganizationWithOwnerDto,
  CreatedOrganizationSummaryDto,
  CreatedOwnerSummaryDto,
  CreateOrganizationWithOwnerResponseDto,
} from "@crocova/api/types"

// Department DTOs
export type {
  DepartmentDto,
  DepartmentWithCountDto,
  CreateDepartmentDto,
  UpdateDepartmentDto,
} from "@crocova/api/types"

// Job Question Group DTOs
export type {
  JobQuestionGroupDto,
  JobQuestionGroupWithCreatorDto,
  CreateJobQuestionGroupDto,
  UpdateJobQuestionGroupDto,
  JobQuestionGroupQueryDto,
  QuestionItemDto,
  QuestionItemInputDto,
  QuestionOptionDto,
  AffectedJobDto,
  AffectedJobsResponseDto,
  QuestionOptionInputDto,
  QuestionItemType,
} from "@crocova/api/types"

export type { JobPostingSummaryDto }

export type {
  JobPostingDto,
  JobPostingWithDetailsDto,
  PublicJobPostingDto,
  JobPostingLocationDto,
  FixedFieldConfigDto,
  CustomFieldDto as JobPostingCustomFieldDto,
  CreateJobPostingDto,
  CreateJobPostingLocationDto,
  FixedFieldConfigInputDto,
  CustomFieldInputDto,
  UpdateJobPostingDto,
  AddLocationDto,
  JobPostingEventDto,
} from "@crocova/api/types"

// Location DTOs
export type { CountryDto, CityDto } from "@crocova/api/types"

// Application DTOs
export type {
  ApplicationAnalyticsDto,
  ApplicationDto,
  ApplicationSummaryDto,
  ApplicationWithDetailsDto,
  PublicApplicationStatusDto,
  CreateApplicationDto,
  ApplicantInfoDto,
  UpdateApplicationDto,
  ApplicationEventDto,
  ApplicationTimeSeriesDto,
  TimeSeriesDataPointDto,
} from "@crocova/api/types"

// Document DTOs
export type {
  RequestUploadUrlDto,
  UploadUrlResponseDto,
  DownloadUrlResponseDto,
} from "@crocova/api/types"

// Email Template DTOs
export type {
  EmailTemplateDto,
  EmailTemplateWithDetailsDto,
  EmailTemplateSummaryDto,
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
  EmailTemplateQueryDto,
  EmailTemplateEventDto,
} from "@crocova/api/types"

// Journey DTOs
export type {
  JourneyDto,
  JourneySummaryDto,
  JourneyJobPostingListDto,
  JourneyWithDetailsDto,
  JourneyJobPostingSummaryDto,
  JourneyStepDto,
  JourneyStepWithNotificationsDto,
  JourneyStepNotificationDto,
  JourneyNotificationDto,
  CreateJourneyDto,
  CreateJourneyStepDto,
  CreateJourneyNotificationDto,
  UpdateJourneyDto,
  UpdateJourneyStepDto,
  UpdateJourneyNotificationDto,
  AddJourneyStepDto,
  ReorderJourneyStepsDto,
  JourneyQueryDto,
  JourneyEventDto,
  JourneyEventsResponseDto,
  ExtractCriteriaResponseDto,
  ExtractedCriterionDto,
} from "@crocova/api/types"

// Journey enums
export {
  JourneyStatus,
  JourneyTriggerType,
  JourneyStepType,
  JourneyNotificationChannel,
  NotificationTriggerCondition,
  JourneyExecutionStatus,
  JourneyStepExecutionStatus,
  JourneyEventAction,
} from "@crocova/api/types"

// Interviewer Pool enums
export { PoolSelectionMode } from "@crocova/api/types"

// Interviewer Pool DTOs
export type {
  InterviewerPoolDto,
  InterviewerPoolMemberDto,
  InterviewerPoolMemberWithUserDto,
  InterviewerPoolWithDetailsDto,
  InterviewerPoolWithMembersDto,
  CreateInterviewerPoolDto,
  UpdateInterviewerPoolDto,
  AddPoolMemberDto,
  AddPoolMembersDto,
  UpdatePoolMemberDto,
} from "@crocova/api/types"

// ==============================================
// Frontend-specific types
// ==============================================

/** Pagination metadata for list responses */
export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
  /** Total number of items without filters (for empty state detection) */
  unfilteredTotal?: number
}

/** Query parameters for listing job postings */
export interface GetJobPostingsQueryDto {
  page?: number
  limit?: number
  search?: string
  status?: JobPostingStatus
  departmentId?: string
  sortBy?:
    | "title"
    | "status"
    | "createdAt"
    | "updatedAt"
    | "department"
    | "locations"
    | "applications"
    | "journey"
  sortOrder?: "asc" | "desc"
}

/** Response DTO for paginated job postings list */
export interface JobPostingsListResponseDto {
  data: JobPostingSummaryDto[]
  meta: PaginationMeta
}

/** Response DTO for paginated email templates list */
export interface EmailTemplatesListResponseDto {
  data: import("@crocova/api/types").EmailTemplateWithDetailsDto[]
  meta: PaginationMeta
}

/** Response DTO for paginated journeys list */
export interface JourneysListResponseDto {
  data: import("@crocova/api/types").JourneySummaryDto[]
  meta: PaginationMeta
}

/** Response DTO for paginated job question groups list */
export interface JobQuestionGroupsListResponseDto {
  data: import("@crocova/api/types").JobQuestionGroupWithCreatorDto[]
  meta: PaginationMeta
}

export interface ApiError {
  statusCode: number
  message: string
  error?: string
}

export interface OAuthProfile {
  provider: string
  providerId: string
  email: string
  name: string
  picture?: string
}

export type {
  CustomFieldDto,
  CustomFieldOptionDto,
  ExpandedCustomFieldDto,
  QuestionGroupReferenceDto,
}
export type CustomFieldType = ApiCustomFieldType

// Fixed field configuration for application forms
export interface FixedFieldConfig {
  enabled: boolean
  required: boolean
}

export type FixedFieldKey = "name" | "email" | "cv" | "phone"

/** Connected email account for Gmail sending */
export interface ConnectedEmailAccountDto {
  id: string
  userId: string
  type: string
  provider: string
  providerAccountId: string
  email: string
  userName: string | null
  image: string | null
  scope: string | null
  hasValidTokens: boolean
  createdAt: Date
  updatedAt: Date
}
