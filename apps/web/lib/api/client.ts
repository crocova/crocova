import type {
  AuthTokens,
  LoginResponse,
  User,
  CreateInvitationDto,
  Invitation,
  UpdateUserDto,
  ValidateInvitationDto,
} from "@crocova/types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

class ApiClient {
  private accessToken: string | null = null
  private refreshToken: string | null = null

  constructor() {
    // Load tokens from localStorage if available
    if (typeof window !== "undefined") {
      this.accessToken = localStorage.getItem("accessToken")
      this.refreshToken = localStorage.getItem("refreshToken")
    }
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...((options.headers as Record<string, string>) || {}),
    }

    if (this.accessToken) {
      headers["Authorization"] = `Bearer ${this.accessToken}`
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })

    // Handle token refresh
    if (response.status === 401 && this.refreshToken) {
      const refreshed = await this.refreshTokens()
      if (refreshed) {
        // Retry the original request with new token
        headers["Authorization"] = `Bearer ${this.accessToken}`
        const retryResponse = await fetch(`${API_BASE_URL}${path}`, {
          ...options,
          headers,
        })

        if (!retryResponse.ok) {
          throw new Error(`API Error: ${retryResponse.statusText}`)
        }

        return retryResponse.json()
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: response.statusText,
      }))
      throw new Error(error.message || `API Error: ${response.statusText}`)
    }

    return response.json()
  }

  setTokens(tokens: AuthTokens) {
    this.accessToken = tokens.accessToken
    this.refreshToken = tokens.refreshToken

    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken", tokens.accessToken)
      localStorage.setItem("refreshToken", tokens.refreshToken)
    }
  }

  clearTokens() {
    this.accessToken = null
    this.refreshToken = null

    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken")
      localStorage.removeItem("refreshToken")
    }
  }

  async refreshTokens(): Promise<boolean> {
    if (!this.refreshToken) return false

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.refreshToken}`,
        },
      })

      if (!response.ok) {
        this.clearTokens()
        return false
      }

      const tokens: AuthTokens = await response.json()
      this.setTokens(tokens)
      return true
    } catch {
      this.clearTokens()
      return false
    }
  }

  // Auth endpoints

  async logout(): Promise<void> {
    try {
      await this.request("/auth/logout", {
        method: "POST",
      })
    } finally {
      this.clearTokens()
    }
  }

  async getProfile(): Promise<User> {
    return this.request<User>("/auth/profile")
  }

  async validateSession(sessionToken: string): Promise<{ user: User }> {
    return this.request<{ user: User }>("/auth/session", {
      method: "POST",
      body: JSON.stringify({ sessionToken }),
    })
  }

  async validateInvitation(data: ValidateInvitationDto): Promise<{ isValid: boolean }> {
    return this.request<{ isValid: boolean }>("/auth/validate-invitation", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // User endpoints
  async getUsers(): Promise<User[]> {
    return this.request<User[]>("/users")
  }

  async getUser(id: string): Promise<User> {
    return this.request<User>(`/users/${id}`)
  }

  async updateUser(id: string, data: UpdateUserDto): Promise<User> {
    return this.request<User>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/users/${id}`, {
      method: "DELETE",
    })
  }

  // Invitation endpoints
  async createInvitation(data: CreateInvitationDto): Promise<Invitation> {
    return this.request<Invitation>("/invitations", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getInvitations(): Promise<Invitation[]> {
    return this.request<Invitation[]>("/invitations")
  }

  async acceptInvitation(token: string): Promise<Invitation> {
    return this.request<Invitation>(`/invitations/${token}/accept`, {
      method: "POST",
    })
  }

  async revokeInvitation(id: string): Promise<void> {
    await this.request(`/invitations/${id}`, {
      method: "DELETE",
    })
  }

  async resendInvitation(id: string): Promise<Invitation> {
    return this.request<Invitation>(`/invitations/${id}/resend`, {
      method: "PATCH",
    })
  }

  // Google OAuth
  initiateGoogleLogin(): void {
    const googleAuthUrl = `${API_BASE_URL}/auth/google`
    console.log("Initiating Google login, redirecting to:", googleAuthUrl)

    // Use window.location.assign for better debugging
    try {
      window.location.assign(googleAuthUrl)
    } catch (error) {
      console.error("Failed to redirect to Google OAuth:", error)
      // Fallback to href if assign fails
      window.location.href = googleAuthUrl
    }
  }

  async handleOAuthCallback(
    params: URLSearchParams
  ): Promise<{ accessToken: string; refreshToken: string; user: User } | null> {
    const accessToken = params.get("accessToken")
    const refreshToken = params.get("refreshToken")

    if (!accessToken || !refreshToken) {
      return null
    }

    this.setTokens({ accessToken, refreshToken })

    // Get user profile
    const user = await this.getProfile()

    return {
      accessToken,
      refreshToken,
      user,
    }
  }
}

export const apiClient = new ApiClient()
