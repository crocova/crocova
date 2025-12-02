// ==============================================
// Enums (must match Prisma schema exactly)
// ==============================================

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

// ==============================================
// Journey Enums
// ==============================================

export enum JourneyStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  CLOSED = "CLOSED",
}

export enum CustomFieldType {
  TEXT = "TEXT",
  TEXTAREA = "TEXTAREA",
  RADIO = "RADIO",
  DROPDOWN = "DROPDOWN",
}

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

// ==============================================
// Frontend-specific types
// ==============================================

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

// ==============================================
// Journey DTOs (Frontend-first, backend will match later)
// ==============================================

export interface CustomFieldOptionDto {
  id: string
  label: string
  value: string
  order: number
}

export interface CustomFieldDto {
  id: string
  type: CustomFieldType
  label: string
  placeholder?: string
  required: boolean
  order: number
  options?: CustomFieldOptionDto[]
}

export interface FixedFieldConfig {
  enabled: boolean
  required: boolean
}

export type FixedFieldKey = "name" | "email" | "cv" | "phone"

export type PreviewLayout = "classic" | "modern"

export interface JourneyDto {
  id: string
  title: string
  description: string
  internalNotes?: string
  status: JourneyStatus
  department?: string
  location?: string
  fixedFields: {
    name: FixedFieldConfig
    email: FixedFieldConfig
    cv: FixedFieldConfig
    phone: FixedFieldConfig
  }
  fixedFieldsOrder?: FixedFieldKey[]
  previewLayout?: PreviewLayout
  fastTrack?: boolean
  customFields: CustomFieldDto[]
  organizationId: string
  createdById: string
  createdAt: string
  updatedAt: string
}

export interface JourneyWithDetailsDto extends JourneyDto {
  createdBy: {
    id: string
    name: string | null
    email: string
  }
  applicantCount: number
}

export interface CreateJourneyDto {
  title: string
  description: string
  internalNotes?: string
  status?: JourneyStatus
  department?: string
  location?: string
  customFields?: Omit<CustomFieldDto, "id">[]
}

export interface UpdateJourneyDto extends Partial<CreateJourneyDto> {
  fixedFields?: {
    name?: FixedFieldConfig
    email?: FixedFieldConfig
    cv?: FixedFieldConfig
    phone?: FixedFieldConfig
  }
  fixedFieldsOrder?: FixedFieldKey[]
  previewLayout?: PreviewLayout
  fastTrack?: boolean
  customFields?: CustomFieldDto[]
}
