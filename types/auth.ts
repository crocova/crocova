import type { UserRole, UserStatus } from "@prisma/client"

export interface SessionUser {
  id: string
  name?: string | null
  email: string
  image?: string | null
  role: UserRole
  status: UserStatus
}

export interface InvitationTokenData {
  token: string
  email: string
}
