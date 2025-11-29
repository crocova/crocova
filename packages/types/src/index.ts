// Auth types
export interface User {
  id: string
  email: string
  name: string | null
  role: UserRole
  status: UserStatus
  image: string | null
  createdAt: Date
  updatedAt: Date
}

// User roles and statuses
export enum UserRole {
  USER = "USER",
  ADMIN = "ADMIN",
  SUPERADMIN = "SUPERADMIN",
}

// User statuses
export enum UserStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  PENDING = "PENDING",
}

// Authentication tokens and responses
export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface LoginResponse extends AuthTokens {
  user: Omit<User, "createdAt" | "updatedAt">
}

export interface Session {
  id: string
  sessionToken: string
  userId: string
  expires: Date
}

// Invitation types
export interface Invitation {
  id: string
  email: string
  token: string
  role: UserRole
  status: InvitationStatus
  invitedById: string
  acceptedById?: string | null
  expiresAt: Date
  createdAt: Date
  updatedAt: Date
}

export enum InvitationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  EXPIRED = "EXPIRED",
  REVOKED = "REVOKED",
}

// Audit types
export interface AuditLog {
  id: string
  action: string
  userId: string | null
  targetId: string | null
  targetType: string | null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata: any
  ipAddress: string | null
  userAgent: string | null
  createdAt: Date
}

// API Request/Response types
export interface CreateUserDto {
  email: string
  name: string
  role?: UserRole
}

export interface UpdateUserDto {
  name?: string
  email?: string
  image?: string
  role?: UserRole
  status?: UserStatus
}

export interface CreateInvitationDto {
  email: string
  role?: UserRole
  expiresIn?: number // days
}

export interface ValidateInvitationDto {
  token: string
  email: string
}

// API Error types
export interface ApiError {
  statusCode: number
  message: string
  error?: string
}

// OAuth types
export interface OAuthProfile {
  provider: string
  providerId: string
  email: string
  name: string
  picture?: string
}

// Organization types
export interface Organization {
  id: string
  name: string
  slug: string
  description: string | null
  logo: string | null
  website: string | null
  billingEmail: string | null
  plan: OrganizationPlan
  status: OrganizationStatus
  settings: Record<string, unknown>
  owner_id: string
  memberCount?: number
  teamCount?: number
  created_at: Date
  updated_at: Date
}

export enum OrganizationPlan {
  FREE = "FREE",
  PRO = "PRO",
  ENTERPRISE = "ENTERPRISE",
}

export enum OrganizationStatus {
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
  ARCHIVED = "ARCHIVED",
}

export enum OrganizationRole {
  OWNER = "OWNER",
  ADMIN = "ADMIN",
  MEMBER = "MEMBER",
  VIEWER = "VIEWER",
}

export interface OrganizationMember {
  id: string
  userId: string
  organizationId: string
  role: OrganizationRole
  status: MemberStatus
  permissions: Record<string, unknown>
  joinedAt: Date
  user?: {
    id: string
    name: string | null
    email: string
    image: string | null
  }
}

export enum MemberStatus {
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
}

export interface OrganizationInvitation {
  id: string
  email: string
  token: string
  role: OrganizationRole
  status: InvitationStatus
  message: string | null
  organization_id: string
  invited_by: string
  expires_at: Date
  accepted_at: Date | null
  created_at: Date
  organizations?: {
    name: string
    slug: string
  }
  users?: {
    name: string | null
    email: string
  }
}

// Team types
export interface Team {
  id: string
  name: string
  description: string | null
  organizationId: string
  settings: Record<string, unknown>
  memberCount?: number
  createdBy?: {
    id: string
    name: string | null
    email: string
    image: string | null
  }
  createdAt: Date
}

export enum TeamRole {
  LEAD = "LEAD",
  MEMBER = "MEMBER",
}

export interface TeamMember {
  id: string
  userId: string
  teamId: string
  role: TeamRole
  joinedAt: Date
  user?: {
    id: string
    name: string | null
    email: string
    image: string | null
  }
}

// Organization DTOs
export interface CreateOrganizationDto {
  name: string
  description?: string
  website?: string
  billingEmail?: string
}

export interface UpdateOrganizationDto {
  name?: string
  description?: string
  website?: string
  billingEmail?: string
  settings?: Record<string, unknown>
}

// Team DTOs
export interface CreateTeamDto {
  name: string
  description?: string
}

export interface UpdateTeamDto {
  name?: string
  description?: string
  settings?: Record<string, unknown>
}

// Organization Invitation DTOs
export interface CreateOrgInvitationDto {
  email: string
  role?: OrganizationRole
  message?: string
}

// Admin types (Superadmin only)
export interface AdminStats {
  totalOrganizations: number
  totalUsers: number
  totalActiveUsers: number
}

export interface CreateOrgWithOwnerDto {
  organizationName: string
  ownerEmail: string
  ownerName?: string
}
