import { JwtService } from "@nestjs/jwt"
import { UserRole, UserStatus } from "@prisma/client"

// Use the same secrets as .env.test
const JWT_SECRET = "test-jwt-secret-key-for-e2e-testing"
const JWT_REFRESH_SECRET = "test-jwt-refresh-secret-key-for-e2e-testing"

export interface TokenUser {
  id: string
  email: string
  role: UserRole
  status: UserStatus
}

/**
 * Generate a valid access token for testing
 */
export function generateValidAccessToken(user: TokenUser): string {
  const jwtService = new JwtService({ secret: JWT_SECRET })
  return jwtService.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    { expiresIn: "15m" }
  )
}

/**
 * Generate an expired access token for testing
 */
export function generateExpiredAccessToken(user: TokenUser): string {
  const jwtService = new JwtService({ secret: JWT_SECRET })
  return jwtService.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    { expiresIn: "-1s" }
  )
}

/**
 * Generate a token with invalid signature (wrong secret)
 */
export function generateInvalidSignatureToken(user: TokenUser): string {
  const jwtService = new JwtService({ secret: "wrong-secret-key" })
  return jwtService.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    { expiresIn: "15m" }
  )
}

/**
 * Generate a valid refresh token for testing
 */
export function generateValidRefreshToken(user: TokenUser): string {
  const jwtService = new JwtService({ secret: JWT_REFRESH_SECRET })
  return jwtService.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    { expiresIn: "30d" }
  )
}

/**
 * Generate an expired refresh token for testing
 */
export function generateExpiredRefreshToken(user: TokenUser): string {
  const jwtService = new JwtService({ secret: JWT_REFRESH_SECRET })
  return jwtService.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    { expiresIn: "-1s" }
  )
}

/**
 * Generate a refresh token with invalid signature
 */
export function generateInvalidRefreshToken(user: TokenUser): string {
  const jwtService = new JwtService({ secret: "wrong-refresh-secret" })
  return jwtService.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    { expiresIn: "30d" }
  )
}

/**
 * Generate a malformed token (not valid JWT format)
 */
export function generateMalformedToken(): string {
  return "not.a.valid.jwt.token"
}

/**
 * Generate a token with tampered payload
 * Takes a valid token and modifies the payload while keeping the signature
 */
export function generateTamperedToken(user: TokenUser): string {
  const jwtService = new JwtService({ secret: JWT_SECRET })
  const validToken = jwtService.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    { expiresIn: "15m" }
  )

  // Split token and modify payload
  const parts = validToken.split(".")
  // Decode payload, modify, and re-encode (signature won't match)
  const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString())
  payload.role = "SUPERADMIN" // Attempt privilege escalation
  const tamperedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url")

  return `${parts[0]}.${tamperedPayload}.${parts[2]}`
}

/**
 * Generate a token for a non-existent user ID
 */
export function generateTokenForNonExistentUser(): string {
  const jwtService = new JwtService({ secret: JWT_SECRET })
  return jwtService.sign(
    {
      sub: "non-existent-user-id-12345",
      email: "nonexistent@test.com",
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
    },
    { expiresIn: "15m" }
  )
}
