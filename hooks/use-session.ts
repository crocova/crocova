"use client"

import { useSession as useNextAuthSession } from "next-auth/react"
import type { SessionUser } from "@/types/auth"

/**
 * Custom hook to get the current user session
 * Wrapper around NextAuth's useSession with custom types
 */
export function useSession() {
  const { data: session, status, update } = useNextAuthSession()

  return {
    user: session?.user as SessionUser | undefined,
    session,
    status,
    update,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
    isUnauthenticated: status === "unauthenticated",
  }
}
