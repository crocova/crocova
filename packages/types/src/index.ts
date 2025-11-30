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
