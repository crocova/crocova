import type {
  AddPoolMemberDto,
  AdminOrganizationDto,
  AdminStatsDto,
  AffectedJobsResponseDto,
  ApplicationAnalyticsDto,
  ApplicationDto,
  ApplicationTimeSeriesDto,
  AuthLoginResponseDto,
  AuthTokensDto,
  CityDto,
  ConnectedEmailAccountDto,
  CountryDto,
  CreateApplicationDto,
  CreateDepartmentDto,
  CreateEmailTemplateDto,
  CreateJobPostingDto,
  CreateJobQuestionGroupDto,
  CreateJourneyDto,
  CreateOrganizationInvitationDto,
  CreateOrganizationWithOwnerDto,
  CreateOrganizationWithOwnerResponseDto,
  CreateTeamDto,
  DepartmentDto,
  DepartmentWithCountDto,
  EmailTemplateDto,
  EmailTemplatesListResponseDto,
  EmailTemplateWithDetailsDto,
  ExtractCriteriaResponseDto,
  GetJobPostingsQueryDto,
  JobPostingDto,
  JobPostingsListResponseDto,
  JobPostingWithDetailsDto,
  JobQuestionGroupDto,
  JobQuestionGroupsListResponseDto,
  JobQuestionGroupWithCreatorDto,
  JourneyDto,
  JourneyQueryDto,
  JourneysListResponseDto,
  JourneyWithDetailsDto,
  OrganizationDto,
  OrganizationInvitationWithDetailsDto,
  OrganizationMemberWithUserDto,
  OrganizationRole,
  PublicJobPostingDto,
  RequestUploadUrlDto,
  SuccessResponseDto,
  SwitchOrganizationResponseDto,
  TeamWithDetailsDto,
  UpdateEmailTemplateDto,
  UpdateJobPostingDto,
  UpdateJobQuestionGroupDto,
  UpdateJourneyDto,
  UpdateOrganizationDto,
  UploadLogoResponseDto,
  UploadUrlResponseDto,
  UserDto,
  ValidateTokenResponseDto,
} from "@crocova/types"

import type { CareerPageVersionListItem } from "../../types/career-page"
import type {
  AvailableSlotDto,
  CreateAvailabilityDto,
  CreateBlockedTimeDto,
  CreateInterviewerPoolDto,
  CreateInterviewTemplateDto,
  GetAvailableSlotsQuery,
  GetBookingSlotsQuery,
  InterviewerAvailabilityDto,
  InterviewerBlockedTimeDto,
  InterviewerPoolMemberDto,
  InterviewerPoolWithDetailsDto,
  InterviewerPoolWithMembersDto,
  InterviewForResponseDto,
  InterviewStatus,
  InterviewTemplateQueryDto,
  InterviewTemplatesListResponseDto,
  InterviewTemplateWithDetailsDto,
  MemberAvailabilityDto,
  ParticipantResponseResultDto,
  RespondToInterviewDto,
  ScheduledInterviewDto,
  ScheduledInterviewWithParticipantsDto,
  UpdateInterviewerPoolDto,
  UpdateInterviewTemplateDto,
  UpdatePoolMemberDto,
} from "../../types/interview-template"
import type { JobPostingVersionListItem } from "../../types/job-posting-version"
import type {
  ApproveExecutionRequest,
  JourneyExecutionsResponse,
  RejectExecutionRequest,
} from "../../types/journey"
import type {
  CreateRoleDto,
  EffectivePermission,
  PermissionEventsResponse,
  PermissionResourceInfo,
  ResourcePermission,
  RoleSelectOption,
  RolesListResponseDto,
  RoleWithPermissionsDto,
  UpdateRoleDto,
} from "../../types/role"
import type { TimezoneGroupDto } from "../../types/timezone"

/**
 * Reminder settings response type for organization settings API
 * This matches the backend ReminderSettingsDto
 */
interface ReminderSettingsResponse {
  enabled: boolean
  reminders: { hoursBefore: number }[]
  recipients: { candidates: boolean; interviewers: boolean }
  quietHours?: { enabled: boolean; startHour: number; endHour: number }
}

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

  async updateProfile(data: {
    timezoneId?: string
    name?: string
    image?: string
  }): Promise<UserDto> {
    return this.request<UserDto>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async getConnectedEmailAccounts(organizationId?: string): Promise<ConnectedEmailAccountDto[]> {
    const params = organizationId ? `?organizationId=${organizationId}` : ""
    return this.request<ConnectedEmailAccountDto[]>(`/users/me/connected-accounts${params}`)
  }

  // eslint-disable-next-line crocova/require-dto-in-api-client -- Simple status response type
  async getCalendarStatus(): Promise<{
    connected: boolean
    hasCalendarScope: boolean
    requiresReauth: boolean
  }> {
    return this.request<{
      connected: boolean
      hasCalendarScope: boolean
      requiresReauth: boolean
    }>("/users/me/calendar-status")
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
  // Organization Reminder Settings endpoints
  // ========================================

  async getReminderSettings(organizationId: string): Promise<ReminderSettingsResponse> {
    return this.request<ReminderSettingsResponse>(
      `/organizations/${organizationId}/settings/reminders`
    )
  }

  async updateReminderSettings(
    organizationId: string,
    settings: ReminderSettingsResponse
  ): Promise<ReminderSettingsResponse> {
    return this.request<ReminderSettingsResponse>(
      `/organizations/${organizationId}/settings/reminders`,
      {
        method: "PATCH",
        body: JSON.stringify(settings),
      }
    )
  }

  // ========================================
  // Organization Members endpoints
  // ========================================

  async getOrganizationMembers(organizationId: string): Promise<OrganizationMemberWithUserDto[]> {
    return this.request<OrganizationMemberWithUserDto[]>(`/organizations/${organizationId}/members`)
  }

  async updateOrganizationMember(
    organizationId: string,
    userId: string,
    data: { customRoleId: string }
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

  async createTeam(organizationId: string, data: CreateTeamDto): Promise<TeamWithDetailsDto> {
    return this.request<TeamWithDetailsDto>(`/organizations/${organizationId}/teams`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async deleteTeam(organizationId: string, teamId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(`/organizations/${organizationId}/teams/${teamId}`, {
      method: "DELETE",
    })
  }

  // ========================================
  // Role Management endpoints
  // ========================================

  async getRoles(
    organizationId: string,
    options?: {
      page?: number
      limit?: number
      search?: string
      sortBy?: string
      sortOrder?: "asc" | "desc"
    }
  ): Promise<RolesListResponseDto> {
    const params = new URLSearchParams()
    if (options?.page) params.set("page", String(options.page))
    if (options?.limit) params.set("limit", String(options.limit))
    if (options?.search) params.set("search", options.search)
    if (options?.sortBy) params.set("sortBy", options.sortBy)
    if (options?.sortOrder) params.set("sortOrder", options.sortOrder)

    const query = params.toString() ? `?${params.toString()}` : ""
    return this.request<RolesListResponseDto>(`/organizations/${organizationId}/roles${query}`)
  }

  /**
   * Get roles for invitation dropdown selection.
   * Returns minimal data: id, name, description, color.
   */
  async getSelectableRoles(organizationId: string): Promise<RoleSelectOption[]> {
    return this.request<RoleSelectOption[]>(`/organizations/${organizationId}/roles/selectable`)
  }

  async getRole(organizationId: string, roleId: string): Promise<RoleWithPermissionsDto> {
    return this.request<RoleWithPermissionsDto>(`/organizations/${organizationId}/roles/${roleId}`)
  }

  async createRole(organizationId: string, data: CreateRoleDto): Promise<RoleWithPermissionsDto> {
    return this.request<RoleWithPermissionsDto>(`/organizations/${organizationId}/roles`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateRole(
    organizationId: string,
    roleId: string,
    data: UpdateRoleDto
  ): Promise<RoleWithPermissionsDto> {
    return this.request<RoleWithPermissionsDto>(
      `/organizations/${organizationId}/roles/${roleId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async deleteRole(organizationId: string, roleId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(`/organizations/${organizationId}/roles/${roleId}`, {
      method: "DELETE",
    })
  }

  async duplicateRole(
    organizationId: string,
    roleId: string,
    name: string
  ): Promise<RoleWithPermissionsDto> {
    return this.request<RoleWithPermissionsDto>(
      `/organizations/${organizationId}/roles/${roleId}/duplicate`,
      {
        method: "POST",
        body: JSON.stringify({ name }),
      }
    )
  }

  async updateRolePermissions(
    organizationId: string,
    roleId: string,
    resourcePermissions: ResourcePermission[]
  ): Promise<ResourcePermission[]> {
    return this.request<ResourcePermission[]>(
      `/organizations/${organizationId}/roles/${roleId}/permissions`,
      {
        method: "PUT",
        body: JSON.stringify({ resourcePermissions }),
      }
    )
  }

  async getPermissionResources(organizationId: string): Promise<PermissionResourceInfo[]> {
    return this.request<PermissionResourceInfo[]>(
      `/organizations/${organizationId}/permissions/resources`
    )
  }

  async getEffectivePermissions(
    organizationId: string,
    userId: string
  ): Promise<EffectivePermission[]> {
    return this.request<EffectivePermission[]>(
      `/organizations/${organizationId}/permissions/effective/${userId}`
    )
  }

  async getPermissionEvents(
    organizationId: string,
    options?: {
      targetType?: string
      targetId?: string
      limit?: number
      offset?: number
    }
  ): Promise<PermissionEventsResponse> {
    const params = new URLSearchParams()
    if (options?.targetType) params.set("targetType", options.targetType)
    if (options?.targetId) params.set("targetId", options.targetId)
    if (options?.limit) params.set("limit", String(options.limit))
    if (options?.offset) params.set("offset", String(options.offset))

    const query = params.toString() ? `?${params.toString()}` : ""
    return this.request<PermissionEventsResponse>(
      `/organizations/${organizationId}/permissions/events${query}`
    )
  }

  // ========================================
  // Ownership Transfer endpoints
  // ========================================

  async transferOwnership(organizationId: string, newOwnerId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/members/transfer-ownership`,
      {
        method: "POST",
        body: JSON.stringify({ newOwnerId }),
      }
    )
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

  async createDepartment(
    organizationId: string,
    data: CreateDepartmentDto
  ): Promise<DepartmentDto> {
    return this.request<DepartmentDto>(`/organizations/${organizationId}/departments`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // ========================================
  // Job Question Group endpoints (Reusable question groups)
  // ========================================

  async getJobQuestionGroups(
    organizationId: string,
    options?: {
      page?: number
      limit?: number
      search?: string
      sortBy?: string
      sortOrder?: "asc" | "desc"
    }
  ): Promise<JobQuestionGroupsListResponseDto> {
    const params = new URLSearchParams()
    if (options?.page) params.append("page", options.page.toString())
    if (options?.limit) params.append("limit", options.limit.toString())
    if (options?.search) params.append("search", options.search)
    if (options?.sortBy) params.append("sortBy", options.sortBy)
    if (options?.sortOrder) params.append("sortOrder", options.sortOrder)

    const query = params.toString()
    const path = `/organizations/${organizationId}/job-question-groups${query ? `?${query}` : ""}`
    return this.request<JobQuestionGroupsListResponseDto>(path)
  }

  async getJobQuestionGroup(
    organizationId: string,
    groupId: string
  ): Promise<JobQuestionGroupWithCreatorDto> {
    return this.request<JobQuestionGroupWithCreatorDto>(
      `/organizations/${organizationId}/job-question-groups/${groupId}`
    )
  }

  async getJobQuestionGroupAffectedJobs(
    organizationId: string,
    groupId: string
  ): Promise<AffectedJobsResponseDto> {
    return this.request<AffectedJobsResponseDto>(
      `/organizations/${organizationId}/job-question-groups/${groupId}/affected-jobs`
    )
  }

  async createJobQuestionGroup(
    organizationId: string,
    data: CreateJobQuestionGroupDto
  ): Promise<JobQuestionGroupDto> {
    return this.request<JobQuestionGroupDto>(
      `/organizations/${organizationId}/job-question-groups`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  async updateJobQuestionGroup(
    organizationId: string,
    groupId: string,
    data: UpdateJobQuestionGroupDto
  ): Promise<JobQuestionGroupDto> {
    return this.request<JobQuestionGroupDto>(
      `/organizations/${organizationId}/job-question-groups/${groupId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async deleteJobQuestionGroup(
    organizationId: string,
    groupId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/job-question-groups/${groupId}`,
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
    if (options?.page) params.append("page", options.page.toString())
    if (options?.limit) params.append("limit", options.limit.toString())
    if (options?.search) params.append("search", options.search)
    if (options?.status) params.append("status", options.status)
    if (options?.departmentId) params.append("departmentId", options.departmentId)
    if (options?.sortBy) params.append("sortBy", options.sortBy)
    if (options?.sortOrder) params.append("sortOrder", options.sortOrder)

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

  // Job posting versions
  async getJobPostingVersions(
    organizationId: string,
    jobPostingId: string
  ): Promise<JobPostingVersionListItem[]> {
    return this.request<JobPostingVersionListItem[]>(
      `/organizations/${organizationId}/job-postings/${jobPostingId}/versions`
    )
  }

  async restoreJobPostingVersion(
    organizationId: string,
    jobPostingId: string,
    versionId: string
  ): Promise<unknown> {
    return this.request<unknown>(
      `/organizations/${organizationId}/job-postings/${jobPostingId}/versions/${versionId}/restore`,
      { method: "POST" }
    )
  }

  // ========================================
  // Public Job Posting endpoints
  // ========================================

  async getPublicJobPosting(jobPostingId: string): Promise<PublicJobPostingDto> {
    return this.request<PublicJobPostingDto>(`/public/job-postings/${jobPostingId}`)
  }

  // ========================================
  // Application Analytics endpoints
  // ========================================

  async getApplicationAnalytics(organizationId: string): Promise<ApplicationAnalyticsDto> {
    return this.request<ApplicationAnalyticsDto>(
      `/organizations/${organizationId}/applications/analytics`
    )
  }

  async getApplicationTimeSeries(organizationId: string): Promise<ApplicationTimeSeriesDto> {
    return this.request<ApplicationTimeSeriesDto>(
      `/organizations/${organizationId}/applications/analytics/time-series`
    )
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
  // Timezone endpoints
  // ========================================

  async getTimezonesGrouped(): Promise<TimezoneGroupDto[]> {
    return this.request<TimezoneGroupDto[]>("/timezones/grouped")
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

  // Extract CV analysis criteria from job description using AI
  async extractCriteria(
    organizationId: string,
    jobDescription: string
  ): Promise<ExtractCriteriaResponseDto> {
    return this.request<ExtractCriteriaResponseDto>(
      `/organizations/${organizationId}/journeys/extract-criteria`,
      {
        method: "POST",
        body: JSON.stringify({ jobDescription }),
      }
    )
  }

  // Journey Executions (Kanban)
  async getJourneyExecutions(
    organizationId: string,
    journeyId: string
  ): Promise<JourneyExecutionsResponse> {
    return this.request<JourneyExecutionsResponse>(
      `/organizations/${organizationId}/journeys/${journeyId}/executions`
    )
  }

  async approveExecution(
    organizationId: string,
    journeyId: string,
    executionId: string,
    data?: ApproveExecutionRequest
  ): Promise<void> {
    await this.request<void>(
      `/organizations/${organizationId}/journeys/${journeyId}/executions/${executionId}/approve`,
      {
        method: "POST",
        body: JSON.stringify(data || {}),
      }
    )
  }

  async rejectExecution(
    organizationId: string,
    journeyId: string,
    executionId: string,
    data?: RejectExecutionRequest
  ): Promise<void> {
    await this.request<void>(
      `/organizations/${organizationId}/journeys/${journeyId}/executions/${executionId}/reject`,
      {
        method: "POST",
        body: JSON.stringify(data || {}),
      }
    )
  }

  /**
   * Download the resume/CV file for a journey execution
   */
  async downloadExecutionResume(
    organizationId: string,
    journeyId: string,
    executionId: string
  ): Promise<Blob> {
    return this.requestBlob(
      `/organizations/${organizationId}/journeys/${journeyId}/executions/${executionId}/resume`
    )
  }

  // ========================================
  // Interviewer Pool endpoints
  // ========================================

  async getInterviewerPools(organizationId: string): Promise<InterviewerPoolWithDetailsDto[]> {
    return this.request<InterviewerPoolWithDetailsDto[]>(
      `/organizations/${organizationId}/interviewer-pools`
    )
  }

  async getInterviewerPool(
    organizationId: string,
    poolId: string
  ): Promise<InterviewerPoolWithMembersDto> {
    return this.request<InterviewerPoolWithMembersDto>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}`
    )
  }

  async getPoolInterviews(
    organizationId: string,
    poolId: string,
    from?: Date,
    to?: Date
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    const params = new URLSearchParams()
    if (from) params.append("from", from.toISOString())
    if (to) params.append("to", to.toISOString())
    const query = params.toString() ? `?${params.toString()}` : ""
    return this.request<ScheduledInterviewWithParticipantsDto[]>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}/interviews${query}`
    )
  }

  async createInterviewerPool(
    organizationId: string,
    data: CreateInterviewerPoolDto
  ): Promise<InterviewerPoolWithDetailsDto> {
    return this.request<InterviewerPoolWithDetailsDto>(
      `/organizations/${organizationId}/interviewer-pools`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  async updateInterviewerPool(
    organizationId: string,
    poolId: string,
    data: UpdateInterviewerPoolDto
  ): Promise<InterviewerPoolWithDetailsDto> {
    return this.request<InterviewerPoolWithDetailsDto>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async deleteInterviewerPool(organizationId: string, poolId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}`,
      {
        method: "DELETE",
      }
    )
  }

  // Pool member management
  // eslint-disable-next-line crocova/require-dto-in-api-client -- Simple response type
  async addPoolMembers(
    organizationId: string,
    poolId: string,
    members: AddPoolMemberDto[]
  ): Promise<{ added: number; skipped: number }> {
    return this.request<{ added: number; skipped: number }>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}/members`,
      {
        method: "POST",
        body: JSON.stringify({ members }),
      }
    )
  }

  async updatePoolMember(
    organizationId: string,
    poolId: string,
    memberId: string,
    data: UpdatePoolMemberDto
  ): Promise<InterviewerPoolMemberDto> {
    return this.request<InterviewerPoolMemberDto>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}/members/${memberId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async removePoolMember(
    organizationId: string,
    poolId: string,
    userId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}/members/${userId}`,
      {
        method: "DELETE",
      }
    )
  }

  // Pool selection - used during interview scheduling
  // eslint-disable-next-line crocova/no-unused-api-client-methods -- Used when scheduling is implemented
  async selectNextInterviewer(
    organizationId: string,
    poolId: string
  ): Promise<InterviewerPoolMemberDto | null> {
    return this.request<InterviewerPoolMemberDto | null>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}/select`,
      {
        method: "POST",
      }
    )
  }

  // ========================================
  // Interview Template endpoints
  // ========================================

  async getInterviewTemplates(
    organizationId: string,
    options?: InterviewTemplateQueryDto
  ): Promise<InterviewTemplateWithDetailsDto[] | InterviewTemplatesListResponseDto> {
    const params = new URLSearchParams()
    if (options?.page) params.append("page", options.page.toString())
    if (options?.limit) params.append("limit", options.limit.toString())
    if (options?.search) params.append("search", options.search)
    if (options?.sortBy) params.append("sortBy", options.sortBy)
    if (options?.sortOrder) params.append("sortOrder", options.sortOrder)

    const queryString = params.toString()
    // Backend may return array (old) or { data, meta } (new format)
    return this.request<InterviewTemplateWithDetailsDto[] | InterviewTemplatesListResponseDto>(
      `/organizations/${organizationId}/interview-templates${queryString ? `?${queryString}` : ""}`
    )
  }

  async getInterviewTemplate(
    organizationId: string,
    templateId: string
  ): Promise<InterviewTemplateWithDetailsDto> {
    return this.request<InterviewTemplateWithDetailsDto>(
      `/organizations/${organizationId}/interview-templates/${templateId}`
    )
  }

  async createInterviewTemplate(
    organizationId: string,
    data: CreateInterviewTemplateDto
  ): Promise<InterviewTemplateWithDetailsDto> {
    return this.request<InterviewTemplateWithDetailsDto>(
      `/organizations/${organizationId}/interview-templates`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  async updateInterviewTemplate(
    organizationId: string,
    templateId: string,
    data: UpdateInterviewTemplateDto
  ): Promise<InterviewTemplateWithDetailsDto> {
    return this.request<InterviewTemplateWithDetailsDto>(
      `/organizations/${organizationId}/interview-templates/${templateId}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    )
  }

  async deleteInterviewTemplate(
    organizationId: string,
    templateId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/interview-templates/${templateId}`,
      {
        method: "DELETE",
      }
    )
  }

  async duplicateInterviewTemplate(
    organizationId: string,
    templateId: string,
    name?: string
  ): Promise<InterviewTemplateWithDetailsDto> {
    return this.request<InterviewTemplateWithDetailsDto>(
      `/organizations/${organizationId}/interview-templates/${templateId}/duplicate`,
      {
        method: "POST",
        body: JSON.stringify({ name }),
      }
    )
  }

  // ========================================
  // Availability endpoints
  // ========================================

  // eslint-disable-next-line crocova/no-unused-api-client-methods -- Prepared for scheduling UI integration
  async getAvailableSlots(
    organizationId: string,
    query: GetAvailableSlotsQuery
  ): Promise<AvailableSlotDto[]> {
    const params = new URLSearchParams()
    params.append("poolId", query.poolId)
    params.append("startDate", query.startDate)
    params.append("endDate", query.endDate)
    params.append("duration", query.duration.toString())
    if (query.timezone) params.append("timezone", query.timezone)

    return this.request<AvailableSlotDto[]>(
      `/organizations/${organizationId}/availability/available-slots?${params.toString()}`
    )
  }

  async getMemberAvailability(
    organizationId: string,
    poolId: string,
    memberId: string
  ): Promise<MemberAvailabilityDto> {
    return this.request<MemberAvailabilityDto>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}/members/${memberId}/availability`
    )
  }

  async setMemberAvailability(
    organizationId: string,
    poolId: string,
    memberId: string,
    data: CreateAvailabilityDto
  ): Promise<InterviewerAvailabilityDto[]> {
    return this.request<InterviewerAvailabilityDto[]>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}/members/${memberId}/availability`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    )
  }

  async addBlockedTime(
    organizationId: string,
    poolId: string,
    memberId: string,
    data: CreateBlockedTimeDto
  ): Promise<InterviewerBlockedTimeDto> {
    return this.request<InterviewerBlockedTimeDto>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}/members/${memberId}/blocked-times`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  async removeBlockedTime(
    organizationId: string,
    poolId: string,
    memberId: string,
    blockedTimeId: string
  ): Promise<void> {
    await this.request<void>(
      `/organizations/${organizationId}/interviewer-pools/${poolId}/members/${memberId}/blocked-times/${blockedTimeId}`,
      {
        method: "DELETE",
      }
    )
  }

  // ========================================
  // Public Booking endpoints
  // ========================================

  async getBookingDetails(token: string): Promise<ScheduledInterviewWithParticipantsDto> {
    return this.request<ScheduledInterviewWithParticipantsDto>(`/book/${token}`)
  }

  async getBookingSlots(token: string, query: GetBookingSlotsQuery): Promise<AvailableSlotDto[]> {
    const params = new URLSearchParams()
    params.append("startDate", query.startDate)
    if (query.endDate) params.append("endDate", query.endDate)
    if (query.timezone) params.append("timezone", query.timezone)

    return this.request<AvailableSlotDto[]>(`/book/${token}/slots?${params.toString()}`)
  }

  async confirmBooking(
    token: string,
    data: { scheduledAt: string; timezone?: string; meetingLink?: string }
  ): Promise<ScheduledInterviewWithParticipantsDto> {
    return this.request<ScheduledInterviewWithParticipantsDto>(`/book/${token}`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // ===========================================================================
  // PARTICIPANT RESPONSE (PUBLIC - for email links)
  // ===========================================================================

  async getInterviewByResponseToken(token: string): Promise<InterviewForResponseDto> {
    return this.request<InterviewForResponseDto>(`/respond/${token}`)
  }

  async respondToInterview(
    token: string,
    data: RespondToInterviewDto
  ): Promise<ParticipantResponseResultDto> {
    return this.request<ParticipantResponseResultDto>(`/respond/${token}`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // ===========================================================================
  // INTERVIEW MANAGEMENT (Recruiter Dashboard)
  // ===========================================================================

  async getInterviews(
    organizationId: string,
    filters?: {
      status?: InterviewStatus
      fromDate?: string
      toDate?: string
    }
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    const params = new URLSearchParams()
    if (filters?.status) params.append("status", filters.status)
    if (filters?.fromDate) params.append("fromDate", filters.fromDate)
    if (filters?.toDate) params.append("toDate", filters.toDate)

    const queryString = params.toString()
    const url = `/organizations/${organizationId}/interviews${queryString ? `?${queryString}` : ""}`
    return this.request<ScheduledInterviewWithParticipantsDto[]>(url)
  }

  // eslint-disable-next-line crocova/no-unused-api-client-methods -- Will be used for interview detail view
  async getInterview(
    organizationId: string,
    interviewId: string
  ): Promise<ScheduledInterviewWithParticipantsDto> {
    return this.request<ScheduledInterviewWithParticipantsDto>(
      `/organizations/${organizationId}/interviews/${interviewId}`
    )
  }

  async rescheduleInterview(
    organizationId: string,
    interviewId: string,
    data: { scheduledAt: string }
  ): Promise<ScheduledInterviewDto> {
    return this.request<ScheduledInterviewDto>(
      `/organizations/${organizationId}/interviews/${interviewId}/reschedule`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }

  async cancelInterview(organizationId: string, interviewId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/interviews/${interviewId}/cancel`,
      { method: "POST" }
    )
  }

  async completeInterview(
    organizationId: string,
    interviewId: string
  ): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/interviews/${interviewId}/complete`,
      { method: "POST" }
    )
  }

  async markNoShow(organizationId: string, interviewId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/interviews/${interviewId}/no-show`,
      { method: "POST" }
    )
  }

  // ========================================
  // Career Page endpoints
  // ========================================

  async getCareerPage(organizationId: string): Promise<unknown> {
    return this.request<unknown>(`/organizations/${organizationId}/career-page`)
  }

  async createCareerPage(organizationId: string, data: Record<string, unknown>): Promise<unknown> {
    return this.request<unknown>(`/organizations/${organizationId}/career-page`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateCareerPage(organizationId: string, data: Record<string, unknown>): Promise<unknown> {
    return this.request<unknown>(`/organizations/${organizationId}/career-page`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async publishCareerPage(organizationId: string): Promise<unknown> {
    return this.request<unknown>(`/organizations/${organizationId}/career-page/publish`, {
      method: "POST",
    })
  }

  async unpublishCareerPage(organizationId: string): Promise<unknown> {
    return this.request<unknown>(`/organizations/${organizationId}/career-page/unpublish`, {
      method: "POST",
    })
  }

  // Career page hero image
  // eslint-disable-next-line crocova/require-dto-in-api-client -- Simple file upload response
  async uploadCareerPageHeroImage(organizationId: string, file: File): Promise<{ url: string }> {
    const formData = new FormData()
    formData.append("file", file)

    return this.request<{ url: string }>(
      `/organizations/${organizationId}/career-page/hero-image`,
      { method: "POST", body: formData },
      true
    )
  }

  async deleteCareerPageHeroImage(organizationId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/career-page/hero-image`,
      { method: "DELETE" }
    )
  }

  // Career page perks
  async createCareerPagePerk(
    organizationId: string,
    data: Record<string, unknown>
  ): Promise<unknown> {
    return this.request<unknown>(`/organizations/${organizationId}/career-page/perks`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateCareerPagePerk(
    organizationId: string,
    perkId: string,
    data: Record<string, unknown>
  ): Promise<unknown> {
    return this.request<unknown>(`/organizations/${organizationId}/career-page/perks/${perkId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async deleteCareerPagePerk(organizationId: string, perkId: string): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/career-page/perks/${perkId}`,
      { method: "DELETE" }
    )
  }

  async reorderCareerPagePerks(organizationId: string, ids: string[]): Promise<SuccessResponseDto> {
    return this.request<SuccessResponseDto>(
      `/organizations/${organizationId}/career-page/perks/reorder`,
      { method: "PATCH", body: JSON.stringify({ ids }) }
    )
  }

  // Career page versions
  async getCareerPageVersions(organizationId: string): Promise<CareerPageVersionListItem[]> {
    return this.request<CareerPageVersionListItem[]>(
      `/organizations/${organizationId}/career-page/versions`
    )
  }

  async restoreCareerPageVersion(organizationId: string, versionId: string): Promise<unknown> {
    return this.request<unknown>(
      `/organizations/${organizationId}/career-page/versions/${versionId}/restore`,
      { method: "POST" }
    )
  }

  // Public career page
  async getPublicCareerPage(orgSlug: string): Promise<unknown> {
    return this.request<unknown>(`/public/careers/${orgSlug}`)
  }

  async getPublicCareerPageJobs(orgSlug: string): Promise<unknown[]> {
    return this.request<unknown[]>(`/public/careers/${orgSlug}/jobs`)
  }
}

export const apiClient = new ApiClient()
