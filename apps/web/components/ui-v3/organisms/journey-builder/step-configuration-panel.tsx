"use client"

import * as React from "react"

import type {
  EmailTemplateWithDetailsDto,
  JobPostingSummaryDto,
  OrganizationMemberWithUserDto,
} from "@crocova/types"

import { useOrganization } from "@/contexts/organization"
import type { JourneyBuilderReturn } from "@/hooks/use-journey-builder"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { InterviewerPoolWithDetailsDto } from "@/types/interview-template"
import type {
  AIScreenCallConfig,
  AIScreenVideoConfig,
  AnalyzeCVConfig,
  HiringManagerScreenConfig,
  InterviewerSlotAssignment,
  JourneyFormErrors,
  JourneyStepFormState,
  ScheduleInterviewConfig,
  TriggerConfigApplicationReceived,
} from "@/types/journey"
import { STEP_TYPE_META, TRIGGER_TYPE_META } from "@/types/journey"

import { Button } from "../../atoms/button"
import { Checkbox } from "../../atoms/checkbox"
import { Dropdown } from "../../atoms/dropdown"
import { Heading } from "../../atoms/heading"
import {
  BrainIcon,
  CalendarIcon,
  CheckCircleIcon,
  HelpCircleIcon,
  InfoIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  TriggerIcon,
  UserIcon,
  UsersIcon,
  VideoIcon,
  WarningIcon,
} from "../../atoms/icons"
import { Image } from "../../atoms/image"
import { Input } from "../../atoms/input"
import { Label } from "../../atoms/label"
import { Select } from "../../atoms/select"
import { Slider } from "../../atoms/slider"
import { Switch } from "../../atoms/switch"
import { Textarea } from "../../atoms/textarea"
import { ActionsPanel } from "../../molecules/actions-panel"
import { DepartmentSelector } from "../../molecules/department-selector"
import { FormField } from "../../molecules/form-field"
import { JobPostingRadioList } from "../../molecules/job-posting-radio-list"
import { CVAnalysisConfig } from "../cv-analysis-config"
import { getInterviewerColor } from "../interview-calendar/constants"
import { TRIGGER_ID } from "./horizontal-pipeline-bar"
import { StepOptionHelpModal } from "./step-option-help-modal"

// Icon mapping for step types
const STEP_ICONS = {
  APPLICATION_RECEIVED: TriggerIcon, // Internal trigger step
  ANALYZE_CV: BrainIcon,
  AI_SCREEN_CALL: PhoneIcon,
  AI_SCREEN_VIDEO: VideoIcon,
  HIRING_MANAGER_SCREEN: UsersIcon,
  SCHEDULE_INTERVIEW: CalendarIcon,
  END: CheckCircleIcon,
}

interface StepConfigurationPanelProps {
  readonly builder: JourneyBuilderReturn
  readonly selectedStageId: string | null
  readonly jobPostings: JobPostingSummaryDto[]
  readonly isLoadingJobPostings?: boolean
  readonly errors: JourneyFormErrors
  readonly onClose: () => void
  readonly currentJourneyId?: string // To allow selecting this journey's own linked job posting in edit mode
}

export function StepConfigurationPanel({
  builder,
  selectedStageId,
  jobPostings,
  isLoadingJobPostings,
  errors,
  onClose,
  currentJourneyId,
}: StepConfigurationPanelProps) {
  const t = useTranslations()
  const { formState } = builder

  // Nothing selected - show friendly empty state
  if (!selectedStageId) {
    return (
      <div className="flex flex-1 items-center justify-center bg-gradient-to-b from-white to-gray-50/50 p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50">
            <InfoIcon size="md" className="text-purple-400" />
          </div>
          <p className="text-base font-medium text-gray-600">
            {t("journeys.builder.selectStageToEdit")}
          </p>
          <p className="mt-1 text-sm text-gray-400">{t("journeys.builder.clickStageAbove")}</p>
        </div>
      </div>
    )
  }

  // Trigger selected
  if (selectedStageId === TRIGGER_ID) {
    return (
      <TriggerConfigurationContent
        builder={builder}
        jobPostings={jobPostings}
        isLoadingJobPostings={isLoadingJobPostings}
        error={errors.trigger}
        onClose={onClose}
        currentJourneyId={currentJourneyId}
      />
    )
  }

  // Find the selected step
  const selectedStep = formState.steps.find((s) => s.id === selectedStageId)
  if (!selectedStep) {
    return (
      <div className="flex flex-1 items-center justify-center bg-gray-50 p-8">
        <p className="text-gray-500">{t("journeys.builder.stepNotFound")}</p>
      </div>
    )
  }

  // Step selected
  return (
    <StepConfigurationContent
      step={selectedStep}
      builder={builder}
      jobPostings={jobPostings}
      error={errors.steps?.[selectedStep.id]}
      onClose={onClose}
    />
  )
}

// ============================================================================
// Trigger Configuration Content
// ============================================================================

interface TriggerConfigurationContentProps {
  readonly builder: JourneyBuilderReturn
  readonly jobPostings: JobPostingSummaryDto[]
  readonly isLoadingJobPostings?: boolean
  readonly error?: string
  readonly onClose: () => void
  readonly currentJourneyId?: string
}

function TriggerConfigurationContent({
  builder,
  jobPostings,
  isLoadingJobPostings,
  error,
  onClose: _onClose,
  currentJourneyId,
}: TriggerConfigurationContentProps) {
  const t = useTranslations()
  const { formState } = builder

  const triggerMeta = TRIGGER_TYPE_META[formState.triggerType]
  const appReceivedConfig = formState.triggerConfig as TriggerConfigApplicationReceived
  const hasSelection = !!appReceivedConfig.jobPostingId

  const triggerOptions = [
    { value: "APPLICATION_RECEIVED", label: t("journeys.trigger.applicationReceived") },
    { value: "GREENHOUSE", label: t("journeys.trigger.greenhouseComingSoon"), disabled: true },
    { value: "WORKABLE", label: t("journeys.trigger.workableComingSoon"), disabled: true },
  ]

  const handleJobPostingChange = (id: string | undefined) => {
    builder.setTriggerConfig({
      ...formState.triggerConfig,
      jobPostingId: id,
    } as TriggerConfigApplicationReceived)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-gradient-to-b from-white to-gray-50/30">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100">
            <TriggerIcon size="sm" className="text-[#a800b7]" />
          </div>
          <div>
            <span className="text-xs font-medium tracking-wide text-purple-500 uppercase">
              {t("journeys.trigger.start")}
            </span>
            <Heading level={3} size="md" className="text-gray-800">
              {triggerMeta.label}
            </Heading>
          </div>
        </div>
      </div>

      {/* Panel Content - Two Column Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column: Configuration */}
        <div className="w-1/2 overflow-y-auto border-r border-gray-100 p-6">
          <div className="space-y-6">
            {/* Trigger Type */}
            <div>
              <Label className="mb-2 block text-sm font-medium text-gray-600">
                {t("journeys.trigger.type")}
              </Label>
              <Dropdown
                options={triggerOptions}
                value={formState.triggerType}
                onChange={(value) => builder.setTriggerType(value as typeof formState.triggerType)}
                size="md"
                fullWidth
              />
              <p className="mt-2 text-sm text-gray-400">{t("journeys.trigger.typeDesc")}</p>
            </div>

            {/* Job Postings Selection */}
            {formState.triggerType === "APPLICATION_RECEIVED" && (
              <div className="space-y-3">
                <Label className="block text-sm font-medium text-gray-600">
                  {t("journeys.trigger.selectJobPostings")}
                </Label>

                <JobPostingRadioList
                  jobPostings={jobPostings}
                  selectedId={appReceivedConfig.jobPostingId}
                  onChange={handleJobPostingChange}
                  isLoading={isLoadingJobPostings}
                  error={!!error}
                  currentJourneyId={currentJourneyId}
                />

                {!hasSelection && (
                  <p className="flex items-center gap-1.5 text-sm text-amber-600">
                    <WarningIcon size="xs" className="shrink-0 text-amber-500" />
                    {t("journeys.trigger.selectAtLeastOne")}
                  </p>
                )}
              </div>
            )}

            {/* Error */}
            {error && (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Actions */}
        <div className="w-1/2 overflow-y-auto bg-gray-50/50 p-6">
          <Heading
            level={4}
            size="sm"
            className="mb-4 text-xs font-medium tracking-wide text-gray-500 uppercase"
          >
            {t("journeys.builder.actions")}
          </Heading>
          <ActionsPanel
            stepId="trigger"
            notifications={formState.triggerNotifications}
            onAddNotification={(_, channel, triggerOn) =>
              builder.addTriggerNotification(channel, triggerOn)
            }
            onUpdateNotification={(_, notificationId, updates) =>
              builder.updateTriggerNotification(notificationId, updates)
            }
            onDeleteNotification={(_, notificationId) =>
              builder.deleteTriggerNotification(notificationId)
            }
            onToggleNotificationEnabled={(_, notificationId) =>
              builder.toggleTriggerNotificationEnabled(notificationId)
            }
          />
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Step Configuration Content
// ============================================================================

interface StepConfigurationContentProps {
  readonly step: JourneyStepFormState
  readonly builder: JourneyBuilderReturn
  readonly jobPostings: JobPostingSummaryDto[]
  readonly error?: { name?: string; config?: string; notifications?: Record<string, string> }
  readonly onClose: () => void
}

function StepConfigurationContent({
  step,
  builder,
  jobPostings: _jobPostings,
  error,
  onClose: _onClose,
}: StepConfigurationContentProps) {
  const t = useTranslations()
  const { formState } = builder
  const meta = STEP_TYPE_META[step.type]
  const Icon = STEP_ICONS[step.type]

  // Help modal state
  const [helpModalType, setHelpModalType] = React.useState<
    "manualExecution" | "humanReview" | null
  >(null)

  // Get linked job posting IDs for ANALYZE_CV step
  const linkedJobPostingIds = React.useMemo(() => {
    if (step.type !== "ANALYZE_CV") return undefined

    const triggerConfig = formState.triggerConfig as TriggerConfigApplicationReceived
    const linkedId = triggerConfig?.jobPostingId

    return linkedId ? [linkedId] : undefined
  }, [step.type, formState.triggerConfig])

  // Special END step - minimal configuration
  if (step.type === "END") {
    return (
      <div className="flex flex-1 flex-col overflow-hidden bg-gradient-to-b from-white to-gray-50/30">
        {/* Panel Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div
              className={cn("flex h-9 w-9 items-center justify-center rounded-xl", meta.colorClass)}
            >
              <Icon size="sm" />
            </div>
            <div>
              <span
                className={cn(
                  "text-xs font-medium tracking-wide uppercase",
                  meta.colorClass.replace("bg-", "text-").split(" ")[1]
                )}
              >
                {t("journeys.step")} {step.order + 1}
              </span>
              <Heading level={3} size="md" className="text-gray-800">
                {meta.label}
              </Heading>
            </div>
          </div>
        </div>

        {/* Panel Content */}
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50">
              <CheckCircleIcon size="md" className="text-green-500" />
            </div>
            <p className="text-gray-600">{t("journeys.builder.journeyComplete")}</p>
            <p className="mt-1 text-sm text-gray-400">{meta.description}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-gradient-to-b from-white to-gray-50/30">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
        {/* Left: Step info */}
        <div className="flex items-center gap-3">
          <div
            className={cn("flex h-9 w-9 items-center justify-center rounded-xl", meta.colorClass)}
          >
            <Icon size="sm" />
          </div>
          <div>
            <span
              className={cn(
                "text-xs font-medium tracking-wide uppercase",
                meta.colorClass.replace("bg-", "text-").split(" ")[1]
              )}
            >
              {t("journeys.step")} {step.order + 1}
            </span>
            <Heading level={3} size="md" className="text-gray-800">
              {step.type === "SCHEDULE_INTERVIEW" &&
              (step.config as ScheduleInterviewConfig).interviewName
                ? `${(step.config as ScheduleInterviewConfig).interviewName} Interview`
                : meta.label}
            </Heading>
          </div>
        </div>

        {/* Right: Execution Toggles Container */}
        <div className="flex items-center gap-2">
          {/* Manual Execution Toggle */}
          <div
            onClick={() => builder.toggleStepApproval(step.id)}
            className={cn(
              "flex h-auto cursor-pointer items-center gap-2 rounded-sm border px-3 py-2 transition-all",
              step.requiresApproval
                ? "border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-50"
                : "border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300 hover:bg-gray-100"
            )}
            title={t("journeys.manualExecutionDescription")}
          >
            <LockIcon
              size="xs"
              className={step.requiresApproval ? "text-purple-600" : "text-gray-400"}
            />
            <span className="text-sm font-medium">{t("journeys.manualExecution")}</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                setHelpModalType("manualExecution")
              }}
              className="h-5 w-5 rounded-full p-0.5 hover:bg-purple-100"
            >
              <HelpCircleIcon
                size="xs"
                className={step.requiresApproval ? "text-purple-400" : "text-gray-400"}
              />
            </Button>
            <div onClick={(e) => e.stopPropagation()}>
              <Switch
                checked={step.requiresApproval}
                onChange={() => builder.toggleStepApproval(step.id)}
                size="sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Help Modal */}
      {helpModalType && (
        <StepOptionHelpModal
          isOpen={!!helpModalType}
          onClose={() => setHelpModalType(null)}
          type={helpModalType}
        />
      )}

      {/* Panel Content - Two Column Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column: Configuration */}
        <div className="w-1/2 overflow-y-auto border-r border-gray-100 p-6">
          <div>
            <Heading
              level={4}
              size="sm"
              className="mb-4 text-xs font-medium tracking-wide text-gray-500 uppercase"
            >
              {t("journeys.builder.configuration")}
            </Heading>

            {/* Step-specific configuration */}
            {step.type === "ANALYZE_CV" && (
              <AnalyzeCVStepConfigPanel
                config={step.config as AnalyzeCVConfig}
                onUpdate={(config) => builder.updateStepConfig(step.id, config)}
                error={error?.config}
                linkedJobPostingIds={linkedJobPostingIds}
              />
            )}
            {step.type === "AI_SCREEN_CALL" && (
              <AIScreenCallStepConfig
                config={step.config as AIScreenCallConfig}
                onUpdate={(config) => builder.updateStepConfig(step.id, config)}
                error={error?.config}
              />
            )}
            {step.type === "AI_SCREEN_VIDEO" && (
              <AIScreenVideoStepConfig
                config={step.config as AIScreenVideoConfig}
                onUpdate={(config) => builder.updateStepConfig(step.id, config)}
                error={error?.config}
              />
            )}
            {step.type === "HIRING_MANAGER_SCREEN" && (
              <HiringManagerScreenStepConfig
                config={step.config as HiringManagerScreenConfig}
                onUpdate={(config) => builder.updateStepConfig(step.id, config)}
                error={error?.config}
              />
            )}
            {step.type === "SCHEDULE_INTERVIEW" && (
              <ScheduleInterviewStepConfig
                config={step.config as ScheduleInterviewConfig}
                onUpdate={(config) => builder.updateStepConfig(step.id, config)}
                onUpdateOverrideName={(name) => builder.updateStep(step.id, { overrideName: name })}
                error={error?.config}
              />
            )}

            {/* Error message */}
            {error?.config && (
              <p className="mt-4 text-sm text-red-600" role="alert">
                {error.config}
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Actions */}
        <div className="w-1/2 overflow-y-auto bg-gray-50/50 p-6">
          <Heading
            level={4}
            size="sm"
            className="mb-4 text-xs font-medium tracking-wide text-gray-500 uppercase"
          >
            {t("journeys.builder.actions")}
          </Heading>
          <ActionsPanel
            stepId={step.id}
            notifications={step.notifications}
            onAddNotification={builder.addNotification}
            onUpdateNotification={builder.updateNotification}
            onDeleteNotification={builder.deleteNotification}
            onToggleNotificationEnabled={builder.toggleNotificationEnabled}
          />
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Step Configuration Forms (extracted from step-card.tsx)
// ============================================================================

interface AnalyzeCVStepConfigProps {
  readonly config: AnalyzeCVConfig
  readonly onUpdate: (config: AnalyzeCVConfig) => void
  readonly error?: string
  readonly linkedJobPostingIds?: string[]
}

function AnalyzeCVStepConfigPanel({
  config,
  onUpdate,
  error,
  linkedJobPostingIds,
}: AnalyzeCVStepConfigProps) {
  const t = useTranslations()
  const { currentOrganization } = useOrganization()

  // Callback to extract criteria from linked job postings
  const handleExtractCriteria = React.useCallback(async () => {
    if (!currentOrganization) {
      throw new Error("No organization selected")
    }
    if (!linkedJobPostingIds?.length) {
      throw new Error(t("journeys.cvAnalysis.linkJobsFirst"))
    }

    // Fetch the job posting details to get descriptions
    const jobPostingDetails = await Promise.all(
      linkedJobPostingIds.map((id) => apiClient.getJobPosting(currentOrganization.id, id))
    )

    // Combine descriptions
    const combinedDescription = jobPostingDetails
      .map((jp) => jp.description || "")
      .filter(Boolean)
      .join("\n\n---\n\n")

    if (!combinedDescription) {
      throw new Error("No job descriptions found")
    }

    // Extract criteria from combined description
    const result = await apiClient.extractCriteria(currentOrganization.id, combinedDescription)
    return result.criteria
  }, [currentOrganization, linkedJobPostingIds, t])

  return (
    <CVAnalysisConfig
      config={config}
      onUpdate={onUpdate}
      error={error}
      jobDescription="linked"
      onExtractCriteria={handleExtractCriteria}
    />
  )
}

interface AIScreenCallStepConfigProps {
  readonly config: AIScreenCallConfig
  readonly onUpdate: (config: AIScreenCallConfig) => void
  readonly error?: string
}

function AIScreenCallStepConfig({ config, onUpdate }: AIScreenCallStepConfigProps) {
  const t = useTranslations()

  const languageOptions = [
    { value: "en", label: t("journeys.languages.en") },
    { value: "es", label: t("journeys.languages.es") },
    { value: "fr", label: t("journeys.languages.fr") },
    { value: "de", label: t("journeys.languages.de") },
    { value: "pt", label: t("journeys.languages.pt") },
  ]

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <FormField label={t("journeys.stepTypes.maxDuration")} className="w-32">
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={5}
              max={60}
              value={config.duration || 15}
              onChange={(e) => onUpdate({ ...config, duration: parseInt(e.target.value) || 15 })}
            />
            <span className="text-sm text-gray-500">{t("journeys.stepTypes.min")}</span>
          </div>
        </FormField>
        <FormField label={t("journeys.stepTypes.language")} className="flex-1">
          <Select
            options={languageOptions}
            value={config.language || "en"}
            onChange={(e) => onUpdate({ ...config, language: e.target.value })}
            size="md"
          />
        </FormField>
      </div>
      <div className="rounded-lg bg-blue-50 p-4">
        <p className="text-sm text-blue-700">{t("journeys.stepTypes.phoneInfo")}</p>
      </div>
    </div>
  )
}

interface AIScreenVideoStepConfigProps {
  readonly config: AIScreenVideoConfig
  readonly onUpdate: (config: AIScreenVideoConfig) => void
  readonly error?: string
}

function AIScreenVideoStepConfig({ config, onUpdate }: AIScreenVideoStepConfigProps) {
  const t = useTranslations()

  return (
    <div className="space-y-4">
      <FormField label={t("journeys.stepTypes.maxDuration")}>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={5}
            max={60}
            value={config.duration || 20}
            onChange={(e) => onUpdate({ ...config, duration: parseInt(e.target.value) || 20 })}
            className="w-24"
          />
          <span className="text-sm text-gray-500">{t("journeys.stepTypes.minutes")}</span>
        </div>
      </FormField>
      <FormField label={t("journeys.stepTypes.recording")}>
        <div className="flex cursor-pointer items-center gap-3">
          <Checkbox
            id="record-video"
            checked={config.recordVideo !== false}
            onCheckedChange={(checked) => onUpdate({ ...config, recordVideo: !!checked })}
          />
          <Label htmlFor="record-video" className="cursor-pointer text-sm text-gray-700">
            {t("journeys.stepTypes.recordVideoOption")}
          </Label>
        </div>
      </FormField>
      <div className="rounded-lg bg-cyan-50 p-4">
        <p className="text-sm text-cyan-700">{t("journeys.stepTypes.videoInfo")}</p>
      </div>
    </div>
  )
}

interface HiringManagerScreenStepConfigProps {
  readonly config: HiringManagerScreenConfig
  readonly onUpdate: (config: HiringManagerScreenConfig) => void
  readonly error?: string
}

function HiringManagerScreenStepConfig({ config, onUpdate }: HiringManagerScreenStepConfigProps) {
  const t = useTranslations()

  const meetingTypeOptions = [
    { value: "video_call", label: t("journeys.stepTypes.typeVideoCall") },
    { value: "phone", label: t("journeys.stepTypes.typePhone") },
    { value: "in_person", label: t("journeys.stepTypes.typeInPerson") },
  ]

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <FormField label={t("journeys.stepTypes.meetingType")} className="flex-1">
          <Select
            options={meetingTypeOptions}
            value={config.meetingType || "video_call"}
            onChange={(e) =>
              onUpdate({
                ...config,
                meetingType: e.target.value as HiringManagerScreenConfig["meetingType"],
              })
            }
            size="md"
          />
        </FormField>
        <FormField label={t("journeys.stepTypes.duration")} className="w-32">
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={15}
              max={120}
              value={config.duration || 30}
              onChange={(e) => onUpdate({ ...config, duration: parseInt(e.target.value) || 30 })}
            />
            <span className="text-sm text-gray-500">{t("journeys.stepTypes.min")}</span>
          </div>
        </FormField>
      </div>
      <div className="rounded-lg bg-green-50 p-4">
        <p className="text-sm text-green-700">{t("journeys.stepTypes.hiringManagerInfo")}</p>
      </div>
    </div>
  )
}

// ============================================================================
// Schedule Interview Step Config
// ============================================================================

interface ScheduleInterviewStepConfigProps {
  readonly config: ScheduleInterviewConfig
  readonly onUpdate: (config: ScheduleInterviewConfig) => void
  readonly onUpdateOverrideName: (name: string | undefined) => void
  readonly error?: string
}

function ScheduleInterviewStepConfig({
  config,
  onUpdate,
  onUpdateOverrideName,
  error: _error,
}: ScheduleInterviewStepConfigProps) {
  const t = useTranslations()
  const { currentOrganization } = useOrganization()

  // State for API data
  const [pools, setPools] = React.useState<InterviewerPoolWithDetailsDto[]>([])
  const [members, setMembers] = React.useState<OrganizationMemberWithUserDto[]>([])
  const [emailTemplates, setEmailTemplates] = React.useState<EmailTemplateWithDetailsDto[]>([])
  const [connectedAccounts, setConnectedAccounts] = React.useState<
    Array<{ id: string; email: string; userName?: string | null; image?: string | null }>
  >([])
  const [isLoadingData, setIsLoadingData] = React.useState(true)

  // Fetch data on mount (departments are fetched by DepartmentSelector)
  React.useEffect(() => {
    if (!currentOrganization) return

    const fetchData = async () => {
      setIsLoadingData(true)
      try {
        const [poolsRes, membersRes, templatesRes, accountsRes] = await Promise.all([
          apiClient.getInterviewerPools(currentOrganization.id),
          apiClient.getOrganizationMembers(currentOrganization.id),
          apiClient.getEmailTemplates(currentOrganization.id),
          apiClient.getConnectedEmailAccounts(currentOrganization.id),
        ])
        setPools(poolsRes)
        setMembers(membersRes)
        setEmailTemplates(templatesRes.data || [])
        setConnectedAccounts(accountsRes.filter((a) => a.hasValidTokens))
      } catch (error) {
        console.error("Failed to load interview step data:", error)
      } finally {
        setIsLoadingData(false)
      }
    }

    fetchData()
  }, [currentOrganization])

  // Sync slots when interviewerCount changes
  React.useEffect(() => {
    const expectedCount = config.interviewerCount || 1
    const currentSlots = config.interviewerSlots || []
    const currentCount = currentSlots.length

    if (expectedCount !== currentCount) {
      let newSlots: InterviewerSlotAssignment[]

      if (expectedCount > currentCount) {
        // Add slots - new slots are empty (no selection)
        newSlots = [...currentSlots]
        for (let i = currentCount; i < expectedCount; i++) {
          newSlots.push({ type: "POOL" })
        }
      } else {
        // Remove slots from end
        newSlots = currentSlots.slice(0, expectedCount)
      }

      onUpdate({ ...config, interviewerSlots: newSlots })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Intentionally omitting config/onUpdate to prevent infinite loops
  }, [config.interviewerCount])

  // Handle slot update
  const handleSlotUpdate = (index: number, slot: InterviewerSlotAssignment) => {
    const newSlots = [...(config.interviewerSlots || [])]
    newSlots[index] = slot
    onUpdate({ ...config, interviewerSlots: newSlots })
  }

  // Separate options for pools and people
  const poolOptions = pools.map((pool) => ({
    value: pool.id,
    label: `${pool.name} (${pool.availableMemberCount})`,
  }))

  const userOptions = members.map((member) => {
    const name = member.user.name || member.user.email
    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
    return {
      value: member.user.id,
      label: name,
      icon: member.user.image ? (
        <Image
          src={member.user.image}
          alt={name}
          width={20}
          height={20}
          className="h-5 w-5 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-200 text-[10px] font-medium text-gray-600">
          {initials}
        </div>
      ),
    }
  })

  const durationOptions = [
    { value: "15", label: t("journeys.stepTypes.scheduleInterview.durations.15min") },
    { value: "30", label: t("journeys.stepTypes.scheduleInterview.durations.30min") },
    { value: "45", label: t("journeys.stepTypes.scheduleInterview.durations.45min") },
    { value: "60", label: t("journeys.stepTypes.scheduleInterview.durations.60min") },
    { value: "75", label: t("journeys.stepTypes.scheduleInterview.durations.75min") },
    { value: "90", label: t("journeys.stepTypes.scheduleInterview.durations.90min") },
    { value: "105", label: t("journeys.stepTypes.scheduleInterview.durations.105min") },
    { value: "120", label: t("journeys.stepTypes.scheduleInterview.durations.120min") },
  ]

  const formatOptions = [
    {
      value: "VIDEO_CALL",
      label: t("journeys.stepTypes.scheduleInterview.formats.videoCall"),
    },
    {
      value: "PHONE",
      label: t("journeys.stepTypes.scheduleInterview.formats.phone"),
    },
    {
      value: "IN_PERSON",
      label: t("journeys.stepTypes.scheduleInterview.formats.inPerson"),
    },
  ]

  // Only show templates that contain the booking link variable
  const bookingTemplates = emailTemplates.filter((tpl) =>
    tpl.body.includes("{{interviewBookingLink}}")
  )

  const emailTemplateOptions = [
    { value: "", label: t("journeys.stepTypes.scheduleInterview.selectTemplate") },
    ...bookingTemplates.map((tpl) => ({
      value: tpl.id,
      label: tpl.name,
      icon: <MailIcon size="xs" />,
    })),
  ]

  // Build sender account options
  const senderAccountOptions = [
    { value: "", label: t("journeys.stepTypes.scheduleInterview.selectSender") },
    ...connectedAccounts.map((account) => ({
      value: account.id,
      label: account.userName ? `${account.userName} <${account.email}>` : account.email,
    })),
  ]

  // Get selected template for preview
  const selectedTemplate = bookingTemplates.find((tpl) => tpl.id === config.emailTemplateId)

  return (
    <div className="space-y-4">
      {/* Interview Name & Department */}
      <div className="grid grid-cols-2 gap-4">
        <FormField label={t("journeys.stepTypes.scheduleInterview.interviewName")}>
          <Input
            value={config.interviewName || ""}
            onChange={(e) => {
              const name = e.target.value
              onUpdate({ ...config, interviewName: name })
              // Update the step's override name for display in flow nodes
              onUpdateOverrideName(name ? `${name} Interview` : undefined)
            }}
            placeholder={t("journeys.stepTypes.scheduleInterview.interviewNamePlaceholder")}
          />
        </FormField>

        <DepartmentSelector
          value={config.departmentId}
          onChange={(departmentId) =>
            onUpdate({ ...config, departmentId: departmentId || undefined })
          }
          showLabel
          label={t("journeys.stepTypes.scheduleInterview.department")}
        />
      </div>

      {/* Interview Duration, Format & Scheduling Window */}
      <div className="grid grid-cols-3 gap-4">
        <FormField label={t("journeys.stepTypes.scheduleInterview.duration")}>
          <Dropdown
            options={durationOptions}
            value={String(config.duration || 45)}
            onChange={(value) =>
              onUpdate({
                ...config,
                duration: parseInt(value) || 45,
              })
            }
            size="md"
            fullWidth
          />
        </FormField>

        <FormField label={t("journeys.stepTypes.scheduleInterview.format")}>
          <Dropdown
            options={formatOptions}
            value={config.format || "VIDEO_CALL"}
            onChange={(value) =>
              onUpdate({
                ...config,
                format: value as ScheduleInterviewConfig["format"],
              })
            }
            size="md"
            fullWidth
          />
        </FormField>

        <FormField label={t("journeys.stepTypes.scheduleInterview.schedulingWindow")}>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={60}
              value={config.schedulingWindowDays || 14}
              onChange={(e) =>
                onUpdate({ ...config, schedulingWindowDays: parseInt(e.target.value) || 14 })
              }
            />
            <span className="text-sm text-gray-500">
              {t("journeys.stepTypes.scheduleInterview.days")}
            </span>
          </div>
        </FormField>
      </div>

      {/* Number of Interviewers Slider */}
      <FormField
        label={t("journeys.stepTypes.scheduleInterview.interviewerCount")}
        hint={
          (config.interviewerCount || 1) === 1
            ? t("journeys.stepTypes.scheduleInterview.oneOnOne")
            : t("journeys.stepTypes.scheduleInterview.panel", {
                count: config.interviewerCount || 1,
              })
        }
      >
        <Slider
          value={config.interviewerCount || 1}
          onChange={(count) => onUpdate({ ...config, interviewerCount: count })}
          min={1}
          max={5}
        />
      </FormField>

      {/* Assign Interviewers - Per-slot configuration */}
      <FormField label={t("journeys.stepTypes.scheduleInterview.assignInterviewers")}>
        <div className="space-y-2">
          {(config.interviewerSlots || [{ type: "POOL" }]).map((slot, index) => {
            const color = getInterviewerColor(index)
            const hasSelection =
              (slot.type === "POOL" && slot.poolId) ||
              (slot.type === "SPECIFIC" && slot.interviewerId)

            return (
              <div
                key={`slot-${index}`}
                className={cn(
                  "flex items-center gap-3 rounded-lg border bg-white p-3 transition-all duration-150",
                  hasSelection
                    ? "border-purple-200 bg-purple-50/30 shadow-sm"
                    : "border-dashed border-gray-300 hover:border-purple-300 hover:bg-purple-50/20"
                )}
              >
                {/* Color badge with number */}
                <div
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold shadow-sm",
                    color.bg,
                    color.text
                  )}
                >
                  {index + 1}
                </div>

                {/* Type selector dropdown */}
                <div className="w-32 shrink-0">
                  <Dropdown
                    options={[
                      {
                        value: "POOL",
                        label: t("journeys.stepTypes.scheduleInterview.fromPool"),
                        icon: <UsersIcon size="xs" />,
                      },
                      {
                        value: "SPECIFIC",
                        label: t("journeys.stepTypes.scheduleInterview.specificPerson"),
                        icon: <UserIcon size="xs" />,
                      },
                    ]}
                    value={slot.type}
                    onChange={(type) =>
                      handleSlotUpdate(index, {
                        type: type as "POOL" | "SPECIFIC",
                        poolId: undefined,
                        interviewerId: undefined,
                      })
                    }
                    size="sm"
                    fullWidth
                  />
                </div>

                {/* Main selection dropdown (pools or people based on type) */}
                <div className="flex-1">
                  {isLoadingData ? (
                    <div className="h-9 animate-pulse rounded-md bg-gray-200" />
                  ) : (
                    <Dropdown
                      options={slot.type === "POOL" ? poolOptions : userOptions}
                      value={slot.type === "POOL" ? slot.poolId || "" : slot.interviewerId || ""}
                      onChange={(id) =>
                        handleSlotUpdate(
                          index,
                          slot.type === "POOL"
                            ? { ...slot, poolId: id }
                            : { ...slot, interviewerId: id }
                        )
                      }
                      placeholder={t("journeys.stepTypes.scheduleInterview.selectInterviewer")}
                      size="sm"
                      fullWidth
                    />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </FormField>

      {/* Calendar Invite & Notification Section */}
      <div className="border-t border-gray-200 pt-4">
        <div className="mb-4 flex items-center gap-2">
          <CalendarIcon size="sm" className="text-purple-500" />
          <span className="text-sm font-medium text-gray-700">
            {t("journeys.stepTypes.scheduleInterview.calendarSection")}
          </span>
        </div>

        <div className="space-y-4">
          {/* Self-Scheduling Toggle */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3 opacity-75">
            <div>
              <p className="text-sm font-medium text-gray-700">
                {t("journeys.stepTypes.scheduleInterview.selfScheduling")}
              </p>
              <p className="text-xs text-gray-500">
                {t("journeys.stepTypes.scheduleInterview.selfSchedulingHint")}
              </p>
            </div>
            <Switch checked={true} onChange={() => {}} size="md" disabled />
          </div>

          {/* Meeting Description */}
          <FormField
            label={t("journeys.stepTypes.scheduleInterview.meetingDescription")}
            hint={t("journeys.stepTypes.scheduleInterview.meetingDescriptionHint")}
          >
            <div className="space-y-2">
              <Textarea
                value={config.meetingDescription || ""}
                onChange={(e) => onUpdate({ ...config, meetingDescription: e.target.value })}
                placeholder={t(
                  "journeys.stepTypes.scheduleInterview.meetingDescriptionPlaceholder"
                )}
                rows={3}
              />

              {/* Auto-appended reschedule link (when reschedule is enabled) */}
              {(config.allowReschedule ?? true) && (
                <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 px-3 py-2">
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-gray-200">
                      {/* eslint-disable-next-line crocova/no-hardcoded-text -- Decorative emoji */}
                      <span className="text-[10px] text-gray-500">🔗</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-medium text-gray-500">
                        {t("journeys.stepTypes.scheduleInterview.autoAddedLabel")}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-gray-600">
                        {t("journeys.stepTypes.scheduleInterview.rescheduleLink")}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </FormField>

          {/* Email Template & Sender */}
          <div className="grid grid-cols-2 gap-4">
            <FormField label={t("journeys.stepTypes.scheduleInterview.emailTemplate")}>
              <p className="-mt-1 text-xs text-gray-500">
                {t("journeys.stepTypes.scheduleInterview.bookingTemplatesOnly")}
              </p>
              {isLoadingData ? (
                <div className="h-10 animate-pulse rounded-md bg-gray-200" />
              ) : (
                <Dropdown
                  options={emailTemplateOptions}
                  value={config.emailTemplateId || ""}
                  onChange={(value) => onUpdate({ ...config, emailTemplateId: value || undefined })}
                  size="md"
                  fullWidth
                />
              )}
            </FormField>

            <FormField label={t("journeys.stepTypes.scheduleInterview.senderAccount")}>
              <p className="-mt-1 text-xs text-gray-500">
                {t("journeys.stepTypes.scheduleInterview.senderAccountHint")}
              </p>
              {isLoadingData ? (
                <div className="h-10 animate-pulse rounded-md bg-gray-200" />
              ) : (
                <Dropdown
                  options={senderAccountOptions}
                  value={config.emailSenderAccountId || ""}
                  onChange={(value) =>
                    onUpdate({ ...config, emailSenderAccountId: value || undefined })
                  }
                  size="md"
                  fullWidth
                />
              )}
              {connectedAccounts.length === 0 && !isLoadingData && (
                <p className="mt-2 text-xs text-amber-600">
                  {t("journeys.stepTypes.scheduleInterview.noConnectedAccounts")}
                </p>
              )}
            </FormField>
          </div>

          {/* Template Preview (when selected) */}
          {config.emailTemplateId && selectedTemplate && (
            <div className="rounded-lg border border-purple-100 bg-purple-50/50 p-3">
              <p className="mb-1.5 text-xs font-medium text-purple-600">
                {t("journeys.stepTypes.scheduleInterview.emailPreview")}
              </p>
              <p className="text-sm font-medium text-gray-800">{selectedTemplate.subject}</p>
              <p className="mt-1.5 line-clamp-2 text-xs text-gray-600">
                {/* Strip HTML tags from body for preview */}
                {selectedTemplate.body.replace(/<[^>]*>/g, "").slice(0, 150)}
                {selectedTemplate.body.length > 150 ? "..." : ""}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Reschedule Settings */}
      <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-3">
        {/* Left: Label & hint */}
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-700">
            {t("journeys.stepTypes.scheduleInterview.allowReschedule")}
          </p>
          <p className="text-xs text-gray-500">
            {t("journeys.stepTypes.scheduleInterview.allowRescheduleHint")}
          </p>
        </div>

        {/* Middle: Slider (only when enabled) */}
        {config.allowReschedule && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Max</span>
            <div className="w-20">
              <Slider
                value={config.maxReschedules || 2}
                onChange={(val) => onUpdate({ ...config, maxReschedules: val })}
                min={1}
                max={5}
                showLabels={false}
                showValue={false}
              />
            </div>
            <span className="min-w-[4.5rem] text-sm text-gray-700">
              {t("common.countTimes", { count: config.maxReschedules || 2 })}
            </span>
          </div>
        )}

        {/* Right: Switch */}
        <Switch
          checked={config.allowReschedule ?? true}
          onChange={(checked) => onUpdate({ ...config, allowReschedule: checked })}
          size="md"
        />
      </div>

      <div className="rounded-lg bg-sky-50 p-4">
        <p className="text-sm text-sky-700">{t("journeys.stepTypes.scheduleInterview.info")}</p>
      </div>
    </div>
  )
}
