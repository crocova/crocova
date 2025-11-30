import type {
  AuthTokensDto,
  AuthLoginResponseDto,
  UserDto,
  CreateInvitationDto,
  InvitationDto,
  UpdateUserDto,
  ValidateInvitationDto,
  ValidateInvitationResponseDto,
  SessionUserResponseDto,
  OrganizationDto,
  OrganizationMemberWithUserDto,
  OrganizationInvitationWithDetailsDto,
  OrganizationRole,
  SwitchOrganizationResponseDto,
  TeamWithDetailsDto,
  TeamWithMembersDto,
  TeamMemberWithUserDto,
  TeamRole,
  CreateOrganizationDto,
  UpdateOrganizationDto,
  CreateTeamDto,
  UpdateTeamDto,
  CreateOrganizationInvitationDto,
  AdminStatsDto,
  AdminOrganizationDto,
  CreateOrganizationWithOwnerDto,
  CreateOrganizationWithOwnerResponseDto,
  MessageResponseDto,
  SuccessResponseDto,
  ValidateTokenResponseDto,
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

  setTokens(tokens: AuthTokensDto) {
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

      const tokens: AuthTokensDto = await response.json()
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
      await this.request<void>("/auth/logout", {
        method: "POST",
      })
    } finally {
      this.clearTokens()
    }
  }

  async getProfile(): Promise<UserDto> {
    return this.request<UserDto>("/auth/profile")
  }

  async validateSession(sessionToken: string): Promise<SessionUserResponseDto> {
    return this.request<SessionUserResponseDto>("/auth/session", {
      method: "POST",
      body: JSON.stringify({ sessionToken }),
    })
  }

  async validateInvitation(data: ValidateInvitationDto): Promise<ValidateInvitationResponseDto> {
    return this.request<ValidateInvitationResponseDto>("/auth/validate-invitation", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // User endpoints
  async getUsers(): Promise<UserDto[]> {
    return this.request<UserDto[]>("/users")
  }

  async getUser(id: string): Promise<UserDto> {
    return this.request<UserDto>(`/users/${id}`)
  }

  async updateUser(id: string, data: UpdateUserDto): Promise<UserDto> {
    return this.request<UserDto>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async deleteUser(id: string): Promise<MessageResponseDto> {
    return this.request<MessageResponseDto>(`/users/${id}`, {
      method: "DELETE",
    })
  }

  // Invitation endpoints
  async createInvitation(data: CreateInvitationDto): Promise<InvitationDto> {
    return this.request<InvitationDto>("/invitations", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getInvitations(): Promise<InvitationDto[]> {
    return this.request<InvitationDto[]>("/invitations")
  }

  async acceptInvitation(token: string): Promise<InvitationDto> {
    return this.request<InvitationDto>(`/invitations/${token}/accept`, {
      method: "POST",
    })
  }

  async revokeInvitation(id: string): Promise<MessageResponseDto> {
    return this.request<MessageResponseDto>(`/invitations/${id}`, {
      method: "DELETE",
    })
  }

  async resendInvitation(id: string): Promise<InvitationDto> {
    return this.request<InvitationDto>(`/invitations/${id}/resend`, {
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

  async handleOAuthCallback(params: URLSearchParams): Promise<AuthLoginResponseDto | null> {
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
    } as AuthLoginResponseDto
  }

  // ========================================
  // Organization endpoints
  // ========================================

  async getMyOrganizations(): Promise<(OrganizationDto & { userRole: OrganizationRole })[]> {
    return this.request<(OrganizationDto & { userRole: OrganizationRole })[]>("/organizations/my")
  }

  async getCurrentOrganization(): Promise<OrganizationDto | null> {
    try {
      return await this.request<OrganizationDto>("/organizations/current")
    } catch {
      return null
    }
  }

  async getOrganization(id: string): Promise<OrganizationDto> {
    return this.request<OrganizationDto>(`/organizations/${id}`)
  }

  async createOrganization(data: CreateOrganizationDto): Promise<OrganizationDto> {
    return this.request<OrganizationDto>("/organizations", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateOrganization(id: string, data: UpdateOrganizationDto): Promise<OrganizationDto> {
    return this.request<OrganizationDto>(`/organizations/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async deleteOrganization(id: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(`/organizations/${id}`, {
      method: "DELETE",
    })
  }

  async switchOrganization(organizationId: string): Promise<SwitchOrganizationResponseDto> {
    return this.request<SwitchOrganizationResponseDto>(`/organizations/${organizationId}/switch`, {
      method: "POST",
    })
  }

  // ========================================
  // Organization Members endpoints
  // ========================================

  async getOrganizationMembers(organizationId: string): Promise<OrganizationMemberWithUserDto[]> {
    return this.request<OrganizationMemberWithUserDto[]>(`/organizations/${organizationId}/members`)
  }

  async addOrganizationMember(
    organizationId: string,
    data: { userId: string; role?: OrganizationRole }
  ): Promise<OrganizationMemberWithUserDto> {
    return this.request<OrganizationMemberWithUserDto>(`/organizations/${organizationId}/members`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateOrganizationMember(
    organizationId: string,
    userId: string,
    data: { role?: OrganizationRole }
  ): Promise<OrganizationMemberWithUserDto> {
    return this.request<OrganizationMemberWithUserDto>(
      `/organizations/${organizationId}/members/${userId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async removeOrganizationMember(
    organizationId: string,
    userId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(`/organizations/${organizationId}/members/${userId}`, {
      method: "DELETE",
    })
  }

  async leaveOrganization(organizationId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(`/organizations/${organizationId}/members/leave`, {
      method: "POST",
    })
  }

  // ========================================
  // Organization Invitations endpoints
  // ========================================

  async getOrganizationInvitations(
    organizationId: string
  ): Promise<OrganizationInvitationWithDetailsDto[]> {
    return this.request<OrganizationInvitationWithDetailsDto[]>(
      `/organizations/${organizationId}/invitations`
    )
  }

  async createOrganizationInvitation(
    organizationId: string,
    data: CreateOrganizationInvitationDto
  ): Promise<OrganizationInvitationWithDetailsDto> {
    return this.request<OrganizationInvitationWithDetailsDto>(
      `/organizations/${organizationId}/invitations`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  async resendOrganizationInvitation(
    organizationId: string,
    invitationId: string
  ): Promise<OrganizationInvitationWithDetailsDto> {
    return this.request<OrganizationInvitationWithDetailsDto>(
      `/organizations/${organizationId}/invitations/${invitationId}/resend`,
      {
        method: "POST",
      }
    )
  }

  async revokeOrganizationInvitation(
    organizationId: string,
    invitationId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/invitations/${invitationId}`,
      {
        method: "DELETE",
      }
    )
  }

  async validateOrganizationInvitation(token: string): Promise<ValidateTokenResponseDto> {
    return this.request<ValidateTokenResponseDto>(`/organization-invitations/${token}/validate`)
  }

  async acceptOrganizationInvitation(token: string): Promise<OrganizationMemberWithUserDto> {
    return this.request<OrganizationMemberWithUserDto>(
      `/organization-invitations/${token}/accept`,
      {
        method: "POST",
      }
    )
  }

  // ========================================
  // Team endpoints
  // ========================================

  async getTeams(organizationId: string): Promise<TeamWithDetailsDto[]> {
    return this.request<TeamWithDetailsDto[]>(`/organizations/${organizationId}/teams`)
  }

  async getTeam(organizationId: string, teamId: string): Promise<TeamWithMembersDto> {
    return this.request<TeamWithMembersDto>(`/organizations/${organizationId}/teams/${teamId}`)
  }

  async createTeam(organizationId: string, data: CreateTeamDto): Promise<TeamWithDetailsDto> {
    return this.request<TeamWithDetailsDto>(`/organizations/${organizationId}/teams`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateTeam(
    organizationId: string,
    teamId: string,
    data: UpdateTeamDto
  ): Promise<TeamWithDetailsDto> {
    return this.request<TeamWithDetailsDto>(`/organizations/${organizationId}/teams/${teamId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async deleteTeam(organizationId: string, teamId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(`/organizations/${organizationId}/teams/${teamId}`, {
      method: "DELETE",
    })
  }

  // ========================================
  // Team Members endpoints
  // ========================================

  async getTeamMembers(teamId: string): Promise<TeamMemberWithUserDto[]> {
    return this.request<TeamMemberWithUserDto[]>(`/teams/${teamId}/members`)
  }

  async addTeamMember(
    teamId: string,
    data: { userId: string; role?: TeamRole }
  ): Promise<TeamMemberWithUserDto> {
    return this.request<TeamMemberWithUserDto>(`/teams/${teamId}/members`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateTeamMember(
    teamId: string,
    userId: string,
    data: { role?: TeamRole }
  ): Promise<TeamMemberWithUserDto> {
    return this.request<TeamMemberWithUserDto>(`/teams/${teamId}/members/${userId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async removeTeamMember(teamId: string, userId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(`/teams/${teamId}/members/${userId}`, {
      method: "DELETE",
    })
  }

  // ========================================
  // Admin endpoints (Superadmin only)
  // ========================================

  async getAdminStats(): Promise<AdminStatsDto> {
    return this.request<AdminStatsDto>("/admin/stats")
  }

  async getAdminOrganizations(): Promise<AdminOrganizationDto[]> {
    return this.request<AdminOrganizationDto[]>("/admin/organizations")
  }

  async createOrganizationWithOwner(
    data: CreateOrganizationWithOwnerDto
  ): Promise<CreateOrganizationWithOwnerResponseDto> {
    return this.request<CreateOrganizationWithOwnerResponseDto>("/admin/organizations", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }
}

export const apiClient = new ApiClient()
