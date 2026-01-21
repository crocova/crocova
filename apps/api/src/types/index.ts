// Re-export enums from Prisma (needed at runtime for comparisons)
export {
  UserRole,
  UserStatus,
  OrganizationRole,
  OrganizationStatus,
  OrganizationPlan,
  TeamRole,
  InvitationStatus,
  MemberStatus,
  AuthEventAction,
  JobPostingStatus,
  PreviewLayout,
  JobPostingEventAction,
  ApplicationStatus,
  EmailTemplateCategory,
  EmailTemplateStatus,
  EmailTemplateEventAction,
  // Journey enums
  JourneyStatus,
  JourneyTriggerType,
  JourneyStepType,
  JourneyNotificationChannel,
  NotificationTriggerCondition,
  JourneyExecutionStatus,
  JourneyStepExecutionStatus,
  JourneyEventAction,
  // Interviewer pool enums
  PoolSelectionMode,
  // Interview template enums
  InterviewFormat,
} from "@prisma/client"

// Common DTOs
export type { PaginationQueryDto, PaginatedResponseDto } from "../common/dtos"
export type { SuccessResponseDto, MessageResponseDto } from "../common/dtos"
export type { UserSummaryDto } from "../common/dtos"

// User DTOs
export type { UserDto } from "../users/dtos"
export type { AccountDto } from "../users/dtos"
export type { CreateUserDto } from "../users/dtos"
export type { UpdateUserDto } from "../users/dtos"

// Invitation DTOs
export type { InvitationDto } from "../invitations/dtos"
export type { CreateInvitationDto } from "../invitations/dtos"

// Organization DTOs
export type {
  OrganizationDto,
  OrganizationWithDetailsDto,
  OrganizationWithUserRoleDto,
  SwitchOrganizationResponseDto,
} from "../organizations/dtos"
export type { CreateOrganizationDto } from "../organizations/dtos"
export type { UpdateOrganizationDto } from "../organizations/dtos"
export type { UploadLogoResponseDto } from "../organizations/dtos"

// Organization Member DTOs
export type {
  OrganizationMemberDto,
  OrganizationMemberWithUserDto,
} from "../organization-members/dtos"
export type { AddMemberDto } from "../organization-members/dtos"
export type { UpdateMemberRoleDto } from "../organization-members/dtos"

// Organization Invitation DTOs
export type {
  OrganizationInvitationDto,
  OrganizationInvitationWithDetailsDto,
  ValidateTokenResponseDto,
  AcceptInvitationResponseDto,
  OrganizationSummaryDto,
} from "../organization-invitations/dtos"
export type { CreateOrganizationInvitationDto } from "../organization-invitations/dtos"

// Team DTOs
export type {
  TeamDto,
  TeamWithDetailsDto,
  TeamWithMembersDto,
  TeamMemberSummaryDto,
} from "../teams/dtos"
export type { CreateTeamDto } from "../teams/dtos"
export type { UpdateTeamDto } from "../teams/dtos"

// Team Member DTOs
export type { TeamMemberDto, TeamMemberWithUserDto } from "../team-members/dtos"
export type { AddTeamMemberDto } from "../team-members/dtos"
export type { UpdateTeamMemberRoleDto } from "../team-members/dtos"

// Auth DTOs
export type {
  AuthTokensDto,
  UserProfileDto,
  AuthLoginResponseDto,
  SessionUserResponseDto,
  LogoutResponseDto,
  ValidateInvitationResponseDto,
} from "../auth/dtos"
export type { ValidateSessionDto } from "../auth/dtos"
export type { ValidateInvitationDto } from "../auth/dtos"
export type { AuthEventDto } from "../auth/dtos"
export type { SessionDto, SessionWithUserDto } from "../auth/dtos"

// Admin DTOs
export type { AdminStatsDto } from "../admin/dtos"
export type { AdminOrganizationDto } from "../admin/dtos"
export type {
  CreateOrganizationWithOwnerDto,
  CreatedOrganizationSummaryDto,
  CreatedOwnerSummaryDto,
  CreateOrganizationWithOwnerResponseDto,
} from "../admin/dtos"

// Department DTOs
export type { DepartmentDto, DepartmentWithCountDto } from "../departments/dtos"
export type { CreateDepartmentDto } from "../departments/dtos"
export type { UpdateDepartmentDto } from "../departments/dtos"

// Job Question Group DTOs
export type {
  JobQuestionGroupDto,
  JobQuestionGroupWithCreatorDto,
} from "../job-question-groups/dtos"
export type { CreateJobQuestionGroupDto } from "../job-question-groups/dtos"
export type { UpdateJobQuestionGroupDto } from "../job-question-groups/dtos"
export type { JobQuestionGroupQueryDto } from "../job-question-groups/dtos"
export type {
  QuestionItemDto,
  QuestionItemInputDto,
  QuestionOptionDto,
  QuestionOptionInputDto,
  QuestionItemType,
} from "../job-question-groups/dtos"
export type { AffectedJobDto, AffectedJobsResponseDto } from "../job-question-groups/dtos"

// Job Posting DTOs
export type {
  JobPostingDto,
  JobPostingSummaryDto,
  JobPostingWithDetailsDto,
  PublicJobPostingDto,
  JobPostingLocationDto,
  FixedFieldConfigDto,
  CustomFieldDto,
  CustomFieldOptionDto,
  CustomFieldType,
  ExpandedCustomFieldDto,
  QuestionGroupReferenceDto,
  FormFieldSnapshotDto,
} from "../job-postings/dtos"
export type {
  CreateJobPostingDto,
  CreateJobPostingLocationDto,
  FixedFieldConfigInputDto,
  CustomFieldInputDto,
} from "../job-postings/dtos"
export type { UpdateJobPostingDto } from "../job-postings/dtos"
export type { AddLocationDto } from "../job-postings/dtos"
export type { JobPostingEventDto } from "../job-postings/dtos"

// Location DTOs
export type { CountryDto, CityDto } from "../locations/dtos"

// Application DTOs
export type {
  ApplicationAnalyticsDto,
  ApplicationDto,
  ApplicationSummaryDto,
  ApplicationWithDetailsDto,
  PublicApplicationStatusDto,
} from "../applications/dtos"
export type { CreateApplicationDto, ApplicantInfoDto } from "../applications/dtos"
export type { UpdateApplicationDto } from "../applications/dtos"
export type { ApplicationEventDto } from "../applications/dtos"
export type { ApplicationTimeSeriesDto, TimeSeriesDataPointDto } from "../applications/dtos"

// Document DTOs
export type { RequestUploadUrlDto } from "../documents/dtos"
export type { UploadUrlResponseDto, DownloadUrlResponseDto } from "../documents/dtos"

// Email Template DTOs
export type {
  EmailTemplateDto,
  EmailTemplateWithDetailsDto,
  EmailTemplateSummaryDto,
} from "../email-templates/dtos"
export type { CreateEmailTemplateDto } from "../email-templates/dtos"
export type { UpdateEmailTemplateDto } from "../email-templates/dtos"
export type { EmailTemplateQueryDto } from "../email-templates/dtos"
export type { EmailTemplateEventDto } from "../email-templates/dtos"

// Journey DTOs
export type {
  JourneyDto,
  JourneySummaryDto,
  JourneyJobPostingListDto,
  JourneyWithDetailsDto,
  JourneyJobPostingSummaryDto,
} from "../journeys/dtos"
export type { JourneyStepDto, JourneyStepWithNotificationsDto } from "../journeys/dtos"
export type { JourneyStepNotificationDto, JourneyNotificationDto } from "../journeys/dtos"
export type {
  CreateJourneyDto,
  CreateJourneyStepDto,
  CreateJourneyNotificationDto,
} from "../journeys/dtos"
export type {
  UpdateJourneyDto,
  UpdateJourneyStepDto,
  UpdateJourneyNotificationDto,
  AddJourneyStepDto,
  ReorderJourneyStepsDto,
} from "../journeys/dtos"
export type { JourneyQueryDto } from "../journeys/dtos"
export type { JourneyEventDto, JourneyEventsResponseDto } from "../journeys/dtos"
export type { ExtractCriteriaResponseDto, ExtractedCriterionDto } from "../journeys/dtos"

// Interviewer Pool DTOs
export type {
  InterviewerPoolDto,
  InterviewerPoolMemberDto,
  InterviewerPoolMemberWithUserDto,
  InterviewerPoolWithDetailsDto,
  InterviewerPoolWithMembersDto,
} from "../interviewer-pools/dto/pool.dto"
export type { CreateInterviewerPoolDto } from "../interviewer-pools/dto/create-pool.dto"
export type { UpdateInterviewerPoolDto } from "../interviewer-pools/dto/update-pool.dto"
export type { AddPoolMemberDto, AddPoolMembersDto } from "../interviewer-pools/dto/add-members.dto"
export type { UpdatePoolMemberDto } from "../interviewer-pools/dto/update-member.dto"

// Interview Template DTOs
export type {
  InterviewTemplateDto,
  InterviewTemplateWithDetailsDto,
  InterviewerSlotAssignmentDto,
  ReminderConfigDto,
} from "../interview-templates/dtos"
export type {
  CreateInterviewTemplateDto,
  InterviewerSlotAssignmentInput,
  ReminderConfigInput,
} from "../interview-templates/dtos"
export type { UpdateInterviewTemplateDto } from "../interview-templates/dtos"
export type { InterviewTemplateQueryDto } from "../interview-templates/dtos"
