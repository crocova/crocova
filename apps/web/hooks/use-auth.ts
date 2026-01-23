import { useAuth } from "@/contexts/auth"

function getAuthStatus(isLoading: boolean, hasUser: boolean) {
  if (isLoading) return "loading"
  if (hasUser) return "authenticated"
  return "unauthenticated"
}

// This hook provides a NextAuth-compatible interface for easier migration
export function useSession() {
  const { user, isLoading } = useAuth()

  return {
    data: user ? { user } : null,
    status: getAuthStatus(isLoading, !!user),
  }
}
