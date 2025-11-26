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
