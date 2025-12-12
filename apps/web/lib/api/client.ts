import type {
  AddJourneyStepDto,
  AddLocationDto,
  AdminOrganizationDto,
  AdminStatsDto,
  ApplicationDto,
  AuthLoginResponseDto,
  AuthTokensDto,
  CityDto,
  ConnectedEmailAccountDto,
  CountryDto,
  CreateApplicationDto,
  CreateDepartmentDto,
  CreateEmailTemplateDto,
  CreateInvitationDto,
  CreateJobPostingDto,
  CreateJourneyDto,
  CreateOrganizationDto,
  CreateOrganizationInvitationDto,
  CreateOrganizationWithOwnerDto,
  CreateOrganizationWithOwnerResponseDto,
  CreateTeamDto,
  DepartmentDto,
  DepartmentWithCountDto,
  EmailTemplateDto,
  EmailTemplatesListResponseDto,
  EmailTemplateWithDetailsDto,
  GetJobPostingsQueryDto,
  InvitationDto,
  JobPostingDto,
  JobPostingLocationDto,
  JobPostingsListResponseDto,
  JobPostingWithDetailsDto,
  JourneyDto,
  JourneyEventsResponseDto,
  JourneyQueryDto,
  JourneysListResponseDto,
  JourneyStepDto,
  JourneyStepWithNotificationsDto,
  JourneyWithDetailsDto,
  MessageResponseDto,
  OrganizationDto,
  OrganizationInvitationWithDetailsDto,
  OrganizationMemberWithUserDto,
  OrganizationRole,
  PublicApplicationStatusDto,
  PublicJobPostingDto,
  RequestUploadUrlDto,
  SessionUserResponseDto,
  SuccessResponseDto,
  SwitchOrganizationResponseDto,
  TeamMemberWithUserDto,
  TeamRole,
  TeamWithDetailsDto,
  TeamWithMembersDto,
  UpdateDepartmentDto,
  UpdateEmailTemplateDto,
  UpdateJobPostingDto,
  UpdateJourneyDto,
  UpdateJourneyStepDto,
  UpdateOrganizationDto,
  UpdateTeamDto,
  UpdateUserDto,
  UploadLogoResponseDto,
  UploadUrlResponseDto,
  UserDto,
  ValidateInvitationDto,
  ValidateInvitationResponseDto,
  ValidateTokenResponseDto,
} from "@crocova/types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

class ApiClient {
  private accessToken: string | null = null
  private refreshToken: string | null = null

  constructor() {
    this.loadTokensFromStorage()
  }

  private loadTokensFromStorage() {
    // Load tokens from localStorage if available (client-side only)
    if (typeof window !== "undefined") {
      this.accessToken = localStorage.getItem("accessToken")
      this.refreshToken = localStorage.getItem("refreshToken")
    }
  }

  private async request<T>(
    path: string,
    options: RequestInit = {},
    isFormData = false
  ): Promise<T> {
    // Ensure tokens are loaded (handles SSR/hydration edge cases)
    if (!this.accessToken && typeof window !== "undefined") {
      this.loadTokensFromStorage()
    }

    const headers: Record<string, string> = {
      // Don't set Content-Type for FormData - browser sets it with boundary
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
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
          const error = await retryResponse.json().catch(() => ({
            message: retryResponse.statusText,
          }))
          throw new Error(error.message || `API Error: ${retryResponse.statusText}`)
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

  async getConnectedEmailAccounts(organizationId?: string): Promise<ConnectedEmailAccountDto[]> {
    const params = organizationId ? `?organizationId=${organizationId}` : ""
    return this.request<ConnectedEmailAccountDto[]>(`/users/me/connected-accounts${params}`)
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

  async uploadOrganizationLogo(organizationId: string, file: File): Promise<UploadLogoResponseDto> {
    const formData = new FormData()
    formData.append("file", file)

    return this.request<UploadLogoResponseDto>(
      `/organizations/${organizationId}/logo`,
      { method: "POST", body: formData },
      true
    )
  }

  async deleteOrganizationLogo(organizationId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(`/organizations/${organizationId}/logo`, {
      method: "DELETE",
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

  // ========================================
  // Department endpoints
  // ========================================

  async getDepartments(organizationId: string): Promise<DepartmentWithCountDto[]> {
    return this.request<DepartmentWithCountDto[]>(`/organizations/${organizationId}/departments`)
  }

  async getDepartment(organizationId: string, departmentId: string): Promise<DepartmentDto> {
    return this.request<DepartmentDto>(
      `/organizations/${organizationId}/departments/${departmentId}`
    )
  }

  async createDepartment(
    organizationId: string,
    data: CreateDepartmentDto
  ): Promise<DepartmentDto> {
    return this.request<DepartmentDto>(`/organizations/${organizationId}/departments`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateDepartment(
    organizationId: string,
    departmentId: string,
    data: UpdateDepartmentDto
  ): Promise<DepartmentDto> {
    return this.request<DepartmentDto>(
      `/organizations/${organizationId}/departments/${departmentId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async deleteDepartment(
    organizationId: string,
    departmentId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/departments/${departmentId}`,
      {
        method: "DELETE",
      }
    )
  }

  // ========================================
  // Job Posting endpoints
  // ========================================

  async getJobPostings(
    organizationId: string,
    options?: GetJobPostingsQueryDto
  ): Promise<JobPostingsListResponseDto> {
    const params = new URLSearchParams()
    if (options?.status) params.append("status", options.status)
    if (options?.departmentId) params.append("departmentId", options.departmentId)
    if (options?.limit) params.append("limit", options.limit.toString())
    if (options?.offset) params.append("offset", options.offset.toString())

    const query = params.toString()
    const path = `/organizations/${organizationId}/job-postings${query ? `?${query}` : ""}`
    return this.request<JobPostingsListResponseDto>(path)
  }

  async getJobPosting(
    organizationId: string,
    jobPostingId: string
  ): Promise<JobPostingWithDetailsDto> {
    return this.request<JobPostingWithDetailsDto>(
      `/organizations/${organizationId}/job-postings/${jobPostingId}`
    )
  }

  async createJobPosting(
    organizationId: string,
    data: CreateJobPostingDto
  ): Promise<JobPostingDto> {
    return this.request<JobPostingDto>(`/organizations/${organizationId}/job-postings`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateJobPosting(
    organizationId: string,
    jobPostingId: string,
    data: UpdateJobPostingDto
  ): Promise<JobPostingDto> {
    return this.request<JobPostingDto>(
      `/organizations/${organizationId}/job-postings/${jobPostingId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async deleteJobPosting(
    organizationId: string,
    jobPostingId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/job-postings/${jobPostingId}`,
      {
        method: "DELETE",
      }
    )
  }

  async addJobPostingLocation(
    organizationId: string,
    jobPostingId: string,
    data: AddLocationDto
  ): Promise<JobPostingLocationDto> {
    return this.request<JobPostingLocationDto>(
      `/organizations/${organizationId}/job-postings/${jobPostingId}/locations`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  async removeJobPostingLocation(
    organizationId: string,
    jobPostingId: string,
    locationId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/job-postings/${jobPostingId}/locations/${locationId}`,
      {
        method: "DELETE",
      }
    )
  }

  // ========================================
  // Public Job Posting endpoints
  // ========================================

  async getPublicJobPosting(jobPostingId: string): Promise<PublicJobPostingDto> {
    return this.request<PublicJobPostingDto>(`/public/job-postings/${jobPostingId}`)
  }

  // ========================================
  // Public Application endpoints (no auth required)
  // ========================================

  async submitPublicApplication(data: CreateApplicationDto): Promise<ApplicationDto> {
    return this.request<ApplicationDto>(`/public/applications`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getPublicApplicationStatus(email: string): Promise<PublicApplicationStatusDto[]> {
    return this.request<PublicApplicationStatusDto[]>(
      `/public/applications/status?email=${encodeURIComponent(email)}`
    )
  }

  async withdrawPublicApplication(
    applicationId: string,
    reason?: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(`/public/applications/${applicationId}/withdraw`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    })
  }

  async getPublicDocumentUploadUrl(data: RequestUploadUrlDto): Promise<UploadUrlResponseDto> {
    return this.request<UploadUrlResponseDto>(`/public/documents/upload-url`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // ========================================
  // Resume Download (authenticated, streams through API)
  // ========================================

  /**
   * Get the URL for downloading a resume.
   * This URL streams the file through the API (no expiring S3 URLs).
   * The download requires authentication via the access token.
   */
  getResumeDownloadUrl(organizationId: string, applicationId: string): string {
    return `${API_BASE_URL}/organizations/${organizationId}/applications/${applicationId}/resume/download`
  }

  /**
   * Download a resume file. Returns a Blob that can be used for download.
   * Uses streaming through the API for full privacy control.
   */
  async downloadResume(organizationId: string, applicationId: string): Promise<Blob> {
    const path = `/organizations/${organizationId}/applications/${applicationId}/resume/download`
    return this.requestBlob(path)
  }

  /**
   * Make a request that returns a Blob (for file downloads).
   * Includes token refresh handling like the standard request() method.
   */
  private async requestBlob(path: string, options: RequestInit = {}): Promise<Blob> {
    // Ensure tokens are loaded (handles SSR/hydration edge cases)
    if (!this.accessToken && typeof window !== "undefined") {
      this.loadTokensFromStorage()
    }

    const headers: Record<string, string> = {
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
          const error = await retryResponse.json().catch(() => ({
            message: retryResponse.statusText,
          }))
          throw new Error(error.message || `Download failed: ${retryResponse.statusText}`)
        }

        return retryResponse.blob()
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: response.statusText,
      }))
      throw new Error(error.message || `Download failed: ${response.statusText}`)
    }

    return response.blob()
  }

  // ========================================
  // Location endpoints
  // ========================================

  async getCountries(): Promise<CountryDto[]> {
    return this.request<CountryDto[]>("/locations/countries")
  }

  async getCitiesByCountry(countryId: string): Promise<CityDto[]> {
    return this.request<CityDto[]>(`/locations/countries/${countryId}/cities`)
  }

  async searchCities(query: string, countryId?: string): Promise<CityDto[]> {
    const params = new URLSearchParams({ q: query })
    if (countryId) params.append("countryId", countryId)
    return this.request<CityDto[]>(`/locations/cities/search?${params.toString()}`)
  }

  // ========================================
  // Email Template endpoints
  // ========================================

  async getEmailTemplates(
    organizationId: string,
    options?: {
      page?: number
      limit?: number
      search?: string
      status?: string
      category?: string
      sortBy?: string
      sortOrder?: "asc" | "desc"
    }
  ): Promise<EmailTemplatesListResponseDto> {
    const params = new URLSearchParams()
    if (options?.page) params.append("page", options.page.toString())
    if (options?.limit) params.append("limit", options.limit.toString())
    if (options?.search) params.append("search", options.search)
    if (options?.status) params.append("status", options.status)
    if (options?.category) params.append("category", options.category)
    if (options?.sortBy) params.append("sortBy", options.sortBy)
    if (options?.sortOrder) params.append("sortOrder", options.sortOrder)

    const query = params.toString()
    const path = `/organizations/${organizationId}/email-templates${query ? `?${query}` : ""}`
    return this.request<EmailTemplatesListResponseDto>(path)
  }

  async getEmailTemplate(
    organizationId: string,
    templateId: string
  ): Promise<EmailTemplateWithDetailsDto> {
    return this.request<EmailTemplateWithDetailsDto>(
      `/organizations/${organizationId}/email-templates/${templateId}`
    )
  }

  async createEmailTemplate(
    organizationId: string,
    data: CreateEmailTemplateDto
  ): Promise<EmailTemplateDto> {
    return this.request<EmailTemplateDto>(`/organizations/${organizationId}/email-templates`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateEmailTemplate(
    organizationId: string,
    templateId: string,
    data: UpdateEmailTemplateDto
  ): Promise<EmailTemplateDto> {
    return this.request<EmailTemplateDto>(
      `/organizations/${organizationId}/email-templates/${templateId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async deleteEmailTemplate(
    organizationId: string,
    templateId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/email-templates/${templateId}`,
      {
        method: "DELETE",
      }
    )
  }

  // ========================================
  // Journey endpoints
  // ========================================

  async getJourneys(
    organizationId: string,
    options?: JourneyQueryDto
  ): Promise<JourneysListResponseDto> {
    const params = new URLSearchParams()
    if (options?.page) params.append("page", options.page.toString())
    if (options?.limit) params.append("limit", options.limit.toString())
    if (options?.search) params.append("search", options.search)
    if (options?.status) params.append("status", options.status)
    if (options?.triggerType) params.append("triggerType", options.triggerType)
    if (options?.sortBy) params.append("sortBy", options.sortBy)
    if (options?.sortOrder) params.append("sortOrder", options.sortOrder)

    const query = params.toString()
    const path = `/organizations/${organizationId}/journeys${query ? `?${query}` : ""}`
    return this.request<JourneysListResponseDto>(path)
  }

  async getJourney(organizationId: string, journeyId: string): Promise<JourneyWithDetailsDto> {
    return this.request<JourneyWithDetailsDto>(
      `/organizations/${organizationId}/journeys/${journeyId}`
    )
  }

  async createJourney(organizationId: string, data: CreateJourneyDto): Promise<JourneyDto> {
    return this.request<JourneyDto>(`/organizations/${organizationId}/journeys`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateJourney(
    organizationId: string,
    journeyId: string,
    data: UpdateJourneyDto
  ): Promise<JourneyDto> {
    return this.request<JourneyDto>(`/organizations/${organizationId}/journeys/${journeyId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async deleteJourney(organizationId: string, journeyId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/journeys/${journeyId}`,
      {
        method: "DELETE",
      }
    )
  }

  async activateJourney(organizationId: string, journeyId: string): Promise<JourneyDto> {
    return this.request<JourneyDto>(
      `/organizations/${organizationId}/journeys/${journeyId}/activate`,
      {
        method: "POST",
      }
    )
  }

  async pauseJourney(organizationId: string, journeyId: string): Promise<JourneyDto> {
    return this.request<JourneyDto>(
      `/organizations/${organizationId}/journeys/${journeyId}/pause`,
      {
        method: "POST",
      }
    )
  }

  async archiveJourney(organizationId: string, journeyId: string): Promise<JourneyDto> {
    return this.request<JourneyDto>(
      `/organizations/${organizationId}/journeys/${journeyId}/archive`,
      {
        method: "POST",
      }
    )
  }

  async restoreJourney(organizationId: string, journeyId: string): Promise<JourneyDto> {
    return this.request<JourneyDto>(
      `/organizations/${organizationId}/journeys/${journeyId}/restore`,
      {
        method: "POST",
      }
    )
  }

  async duplicateJourney(organizationId: string, journeyId: string): Promise<JourneyDto> {
    return this.request<JourneyDto>(
      `/organizations/${organizationId}/journeys/${journeyId}/duplicate`,
      {
        method: "POST",
      }
    )
  }

  async addJourneyStep(
    organizationId: string,
    journeyId: string,
    data: AddJourneyStepDto
  ): Promise<JourneyStepWithNotificationsDto> {
    return this.request<JourneyStepWithNotificationsDto>(
      `/organizations/${organizationId}/journeys/${journeyId}/steps`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  async updateJourneyStep(
    organizationId: string,
    journeyId: string,
    stepId: string,
    data: UpdateJourneyStepDto
  ): Promise<JourneyStepDto> {
    return this.request<JourneyStepDto>(
      `/organizations/${organizationId}/journeys/${journeyId}/steps/${stepId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async deleteJourneyStep(
    organizationId: string,
    journeyId: string,
    stepId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/journeys/${journeyId}/steps/${stepId}`,
      {
        method: "DELETE",
      }
    )
  }

  async reorderJourneySteps(
    organizationId: string,
    journeyId: string,
    stepIds: string[]
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/journeys/${journeyId}/steps/reorder`,
      {
        method: "POST",
        body: JSON.stringify({ stepIds }),
      }
    )
  }

  async getJourneyEvents(
    organizationId: string,
    journeyId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<JourneyEventsResponseDto> {
    const params = new URLSearchParams()
    if (options?.limit) params.append("limit", options.limit.toString())
    if (options?.offset) params.append("offset", options.offset.toString())

    const query = params.toString()
    const path = `/organizations/${organizationId}/journeys/${journeyId}/events${query ? `?${query}` : ""}`
    return this.request<JourneyEventsResponseDto>(path)
  }
}

export const apiClient = new ApiClient()
