import { useAuth } from "@/contexts/auth"

// This hook provides a NextAuth-compatible interface for easier migration
export function useSession() {
  const { user, isLoading } = useAuth()

  return {
    data: user ? { user } : null,
    status: isLoading ? "loading" : user ? "authenticated" : "unauthenticated",
  }
}
