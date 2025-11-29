import type {
  AuthTokens,
  User,
  CreateInvitationDto,
  Invitation,
  UpdateUserDto,
  ValidateInvitationDto,
  Organization,
  OrganizationMember,
  OrganizationInvitation,
  OrganizationRole,
  Team,
  TeamMember,
  TeamRole,
  CreateOrganizationDto,
  UpdateOrganizationDto,
  CreateTeamDto,
  UpdateTeamDto,
  CreateOrgInvitationDto,
  AdminStats,
  CreateOrgWithOwnerDto,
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

  // ========================================
  // Organization endpoints
  // ========================================

  async getMyOrganizations(): Promise<(Organization & { userRole: OrganizationRole })[]> {
    return this.request<(Organization & { userRole: OrganizationRole })[]>("/organizations/my")
  }

  async getCurrentOrganization(): Promise<Organization | null> {
    try {
      return await this.request<Organization>("/organizations/current")
    } catch {
      return null
    }
  }

  async getOrganization(id: string): Promise<Organization> {
    return this.request<Organization>(`/organizations/${id}`)
  }

  async createOrganization(data: CreateOrganizationDto): Promise<Organization> {
    return this.request<Organization>("/organizations", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateOrganization(id: string, data: UpdateOrganizationDto): Promise<Organization> {
    return this.request<Organization>(`/organizations/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async deleteOrganization(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/organizations/${id}`, {
      method: "DELETE",
    })
  }

  async switchOrganization(
    organizationId: string
  ): Promise<{ success: boolean; organizationId: string }> {
    return this.request<{ success: boolean; organizationId: string }>(
      `/organizations/${organizationId}/switch`,
      {
        method: "POST",
      }
    )
  }

  // ========================================
  // Organization Members endpoints
  // ========================================

  async getOrganizationMembers(organizationId: string): Promise<OrganizationMember[]> {
    return this.request<OrganizationMember[]>(`/organizations/${organizationId}/members`)
  }

  async addOrganizationMember(
    organizationId: string,
    data: { userId: string; role?: OrganizationRole }
  ): Promise<OrganizationMember> {
    return this.request<OrganizationMember>(`/organizations/${organizationId}/members`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateOrganizationMember(
    organizationId: string,
    userId: string,
    data: { role?: OrganizationRole }
  ): Promise<OrganizationMember> {
    return this.request<OrganizationMember>(`/organizations/${organizationId}/members/${userId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async removeOrganizationMember(
    organizationId: string,
    userId: string
  ): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(
      `/organizations/${organizationId}/members/${userId}`,
      {
        method: "DELETE",
      }
    )
  }

  async leaveOrganization(organizationId: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/organizations/${organizationId}/members/leave`, {
      method: "POST",
    })
  }

  // ========================================
  // Organization Invitations endpoints
  // ========================================

  async getOrganizationInvitations(organizationId: string): Promise<OrganizationInvitation[]> {
    return this.request<OrganizationInvitation[]>(`/organizations/${organizationId}/invitations`)
  }

  async createOrganizationInvitation(
    organizationId: string,
    data: CreateOrgInvitationDto
  ): Promise<OrganizationInvitation> {
    return this.request<OrganizationInvitation>(`/organizations/${organizationId}/invitations`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async resendOrganizationInvitation(
    organizationId: string,
    invitationId: string
  ): Promise<OrganizationInvitation> {
    return this.request<OrganizationInvitation>(
      `/organizations/${organizationId}/invitations/${invitationId}/resend`,
      {
        method: "POST",
      }
    )
  }

  async revokeOrganizationInvitation(
    organizationId: string,
    invitationId: string
  ): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(
      `/organizations/${organizationId}/invitations/${invitationId}`,
      {
        method: "DELETE",
      }
    )
  }

  async validateOrganizationInvitation(token: string): Promise<{
    valid: boolean
    email: string
    role: string
    organization: {
      id: string
      name: string
      slug: string
      description?: string | null
    }
  }> {
    return this.request(`/organization-invitations/${token}/validate`)
  }

  async acceptOrganizationInvitation(token: string): Promise<OrganizationMember> {
    return this.request<OrganizationMember>(`/organization-invitations/${token}/accept`, {
      method: "POST",
    })
  }

  // ========================================
  // Team endpoints
  // ========================================

  async getTeams(organizationId: string): Promise<Team[]> {
    return this.request<Team[]>(`/organizations/${organizationId}/teams`)
  }

  async getTeam(organizationId: string, teamId: string): Promise<Team & { members: TeamMember[] }> {
    return this.request<Team & { members: TeamMember[] }>(
      `/organizations/${organizationId}/teams/${teamId}`
    )
  }

  async createTeam(organizationId: string, data: CreateTeamDto): Promise<Team> {
    return this.request<Team>(`/organizations/${organizationId}/teams`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateTeam(organizationId: string, teamId: string, data: UpdateTeamDto): Promise<Team> {
    return this.request<Team>(`/organizations/${organizationId}/teams/${teamId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async deleteTeam(organizationId: string, teamId: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/organizations/${organizationId}/teams/${teamId}`, {
      method: "DELETE",
    })
  }

  // ========================================
  // Team Members endpoints
  // ========================================

  async getTeamMembers(teamId: string): Promise<TeamMember[]> {
    return this.request<TeamMember[]>(`/teams/${teamId}/members`)
  }

  async addTeamMember(
    teamId: string,
    data: { userId: string; role?: TeamRole }
  ): Promise<TeamMember> {
    return this.request<TeamMember>(`/teams/${teamId}/members`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateTeamMember(
    teamId: string,
    userId: string,
    data: { role?: TeamRole }
  ): Promise<TeamMember> {
    return this.request<TeamMember>(`/teams/${teamId}/members/${userId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async removeTeamMember(teamId: string, userId: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/teams/${teamId}/members/${userId}`, {
      method: "DELETE",
    })
  }

  // ========================================
  // Admin endpoints (Superadmin only)
  // ========================================

  async getAdminStats(): Promise<AdminStats> {
    return this.request<AdminStats>("/admin/stats")
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getAdminOrganizations(): Promise<any[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return this.request<any[]>("/admin/organizations")
  }

  async createOrganizationWithOwner(data: CreateOrgWithOwnerDto): Promise<{
    organization: { id: string; name: string; slug: string; status: string; created_at: Date }
    owner: { id: string; name: string | null; email: string }
  }> {
    return this.request("/admin/organizations", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }
}

export const apiClient = new ApiClient()
