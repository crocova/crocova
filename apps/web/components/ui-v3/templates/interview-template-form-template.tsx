"use client"

import { useRef, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import {
  INTERVIEW_DESCRIPTION_VARIABLES,
  type InterviewerPoolWithDetailsDto,
  type InterviewerSlotAssignment,
  type InterviewFormat,
  type InterviewTemplateFormErrors,
  type InterviewTemplateFormState,
  type UserSummaryDto,
} from "@/types/interview-template"

import { Avatar } from "../atoms/avatar"
import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import { HelpTooltip } from "../atoms/help-tooltip"
import { ChevronDownIcon, HelpCircleIcon, PhoneIcon, UsersIcon, VideoIcon } from "../atoms/icons"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { SimpleRichTextEditor } from "../atoms/simple-rich-text-editor"
import { Slider } from "../atoms/slider"
import { Switch } from "../atoms/switch"
import { CardContainer } from "../molecules/card-container"
import { DepartmentSelector } from "../molecules/department-selector"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { EditorHeader } from "../organisms/editor-header"
import { InterviewTemplateHelpModal } from "../organisms/interview-template-help/interview-template-help-modal"

// Duration options
const DURATION_OPTIONS = [15, 30, 45, 60, 75, 90, 105, 120]

// Staggered container animation
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

// Individual section animation: fade + slide up
const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 30 },
  },
}

interface EmailTemplateDto {
  id: string
  name: string
  subject: string
  body: string
  variables?: string[]
}

interface ConnectedAccountDto {
  id: string
  email: string
  provider: string
}

interface InterviewTemplateFormTemplateProps {
  readonly mode: "create" | "edit"
  readonly templateId?: string
  readonly formState: InterviewTemplateFormState
  readonly errors: InterviewTemplateFormErrors
  readonly pools: InterviewerPoolWithDetailsDto[]
  readonly members: UserSummaryDto[]
  readonly emailTemplates: EmailTemplateDto[]
  readonly connectedAccounts: ConnectedAccountDto[]
  readonly isLoading?: boolean
  readonly isLoadingData: boolean
  readonly isSaving: boolean
  readonly onFieldChange: <K extends keyof InterviewTemplateFormState>(
    field: K,
    value: InterviewTemplateFormState[K]
  ) => void
  readonly onSlotUpdate: (index: number, slot: InterviewerSlotAssignment) => void
  readonly onSubmit: (e: React.FormEvent) => void
  readonly onCancel: () => void
}

// Horizontal form row component
function FormRow({
  label,
  required,
  error,
  help,
  children,
  className,
}: {
  readonly label: string
  readonly required?: boolean
  readonly error?: string
  readonly help?: string
  readonly children: React.ReactNode
  readonly className?: string
}) {
  return (
    <div className={cn("flex items-start gap-6 py-4", className)}>
      <Label className="inline-flex w-40 shrink-0 items-center gap-1.5 pt-3 text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
        {help && <HelpTooltip content={help} size="xs" />}
      </Label>
      <div className="flex-1">
        {children}
        {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
      </div>
    </div>
  )
}

// Interviewer slot row component
function InterviewerSlotRow({
  index,
  slot,
  pools,
  members,
  onUpdate,
  disabled,
}: {
  readonly index: number
  readonly slot: InterviewerSlotAssignment
  readonly pools: InterviewerPoolWithDetailsDto[]
  readonly members: UserSummaryDto[]
  readonly onUpdate: (slot: InterviewerSlotAssignment) => void
  readonly disabled: boolean
}) {
  const t = useTranslations()

  const typeOptions = [
    { value: "POOL", label: t("interviewTemplates.assignFromPool") },
    { value: "SPECIFIC", label: t("interviewTemplates.assignSpecific") },
  ]

  const selectionOptions =
    slot.type === "POOL"
      ? pools.map((p) => ({
          value: p.id,
          label: `${p.name} (${p.availableMemberCount ?? 0})`,
        }))
      : members.map((m) => ({
          value: m.id,
          label: m.name || m.email,
          icon: <Avatar src={m.image} fallback={(m.name || m.email)[0]} size="xs" />,
        }))

  return (
    <div className="flex items-center gap-3 rounded-sm border border-gray-200 bg-gray-50/50 p-3">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
        {index + 1}
      </div>
      <Dropdown
        options={typeOptions}
        value={slot.type}
        onChange={(value) => onUpdate({ type: value as "POOL" | "SPECIFIC" })}
        disabled={disabled}
        size="md"
        className="w-44"
      />
      <Dropdown
        options={selectionOptions}
        value={slot.type === "POOL" ? slot.poolId || "" : slot.interviewerId || ""}
        onChange={(value) => {
          if (slot.type === "POOL") {
            onUpdate({ type: "POOL", poolId: value || undefined })
          } else {
            onUpdate({ type: "SPECIFIC", interviewerId: value || undefined })
          }
        }}
        placeholder={t("interviewTemplates.selectInterviewer")}
        disabled={disabled}
        fullWidth
        size="md"
        className="flex-1"
      />
    </div>
  )
}

export function InterviewTemplateFormTemplate({
  mode,
  formState,
  errors,
  pools,
  members,
  emailTemplates,
  isLoading,
  isLoadingData,
  isSaving,
  onFieldChange,
  onSlotUpdate,
  onSubmit,
  onCancel,
}: InterviewTemplateFormTemplateProps) {
  const t = useTranslations()
  const formRef = useRef<HTMLFormElement>(null)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showHelpModal, setShowHelpModal] = useState(false)

  const isCreateMode = mode === "create"
  const title = isCreateMode ? t("interviewTemplates.createNew") : t("interviewTemplates.edit")
  const subtitle = isCreateMode
    ? t("interviewTemplates.createSubtitle")
    : t("interviewTemplates.editSubtitle")

  // Duration options for select
  const durationOptions = DURATION_OPTIONS.map((mins) => ({
    value: String(mins),
    label: `${mins} min`,
  }))

  // Format options for dropdown (with icons)
  const formatOptions = [
    {
      value: "VIDEO_CALL",
      label: t("interviewTemplates.formats.VIDEO_CALL"),
      icon: <VideoIcon size="sm" className="text-blue-600" />,
    },
    {
      value: "PHONE",
      label: t("interviewTemplates.formats.PHONE"),
      icon: <PhoneIcon size="sm" className="text-green-600" />,
    },
    {
      value: "IN_PERSON",
      label: t("interviewTemplates.formats.IN_PERSON"),
      icon: <UsersIcon size="sm" className="text-amber-600" />,
    },
  ]

  // Handle interviewer count change - sync slots array
  const handleInterviewerCountChange = (newCount: number) => {
    onFieldChange("interviewerCount", newCount)

    const currentSlots = formState.interviewerSlots
    if (newCount > currentSlots.length) {
      // Add new slots
      const newSlots = [...currentSlots]
      for (let i = currentSlots.length; i < newCount; i++) {
        newSlots.push({ type: "POOL" })
      }
      onFieldChange("interviewerSlots", newSlots)
    } else if (newCount < currentSlots.length) {
      // Remove extra slots
      onFieldChange("interviewerSlots", currentSlots.slice(0, newCount))
    }
  }

  // Email template options - only show templates with interviewBookingLink variable
  const emailTemplateOptions = emailTemplates
    .filter((template) => template.variables?.includes("interviewBookingLink"))
    .map((template) => ({
      value: template.id,
      label: template.name,
    }))

  // Handle save from header
  const handleHeaderSave = () => {
    formRef.current?.requestSubmit()
  }

  // Validate all non-advanced fields are filled
  const areInterviewerSlotsFilled = formState.interviewerSlots.every((slot) => {
    if (slot.type === "POOL") {
      return !!slot.poolId
    }
    return !!slot.interviewerId
  })

  const isSaveDisabled =
    isSaving ||
    !formState.name.trim() ||
    !formState.departmentId ||
    !formState.emailTemplateId ||
    !areInterviewerSlotsFilled

  function getSubmitButtonText() {
    if (isSaving) return t("common.saving")
    if (isCreateMode) return t("interviewTemplates.create")
    return t("common.save")
  }

  // Determine if data is still loading (for skeleton placeholders on dynamic elements)
  const showSkeletons = isLoading || isLoadingData

  return (
    <div className="flex h-[calc(100vh-48px)] flex-col overflow-hidden bg-gray-50">
      {/* Header */}
      <EditorHeader
        title={title}
        subtitle={subtitle}
        onBack={onCancel}
        cancelAction={{
          label: t("common.cancel"),
          variant: "outline",
          onClick: onCancel,
          disabled: isSaving,
        }}
        saveAction={{
          label: getSubmitButtonText(),
          variant: "default",
          onClick: handleHeaderSave,
          disabled: isSaveDisabled,
          isLoading: isSaving,
          loadingLabel: t("common.saving"),
        }}
      />

      {/* Scrollable Content */}
      <motion.div
        className="flex-1 overflow-y-auto p-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15 }}
      >
        <CardContainer padding="lg" shadow="sm" className="max-w-2xl">
          {/* Form Header with Help Button */}
          <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <Heading level={3} size="sm" className="text-gray-900">
                {t("interviewTemplates.formHeader")}
              </Heading>
              <p className="mt-0.5 text-xs text-gray-500">
                {t("interviewTemplates.formHeaderHint")}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowHelpModal(true)}
              disabled={isSaving}
              className="gap-1.5 text-gray-400 hover:text-gray-600"
              title={t("interviewTemplates.help.openGuide")}
            >
              <HelpCircleIcon size="sm" />
              <span>{t("common.help")}</span>
            </Button>
          </div>

          <Form ref={formRef} onSubmit={onSubmit}>
            <motion.div variants={containerVariants} initial="hidden" animate="visible">
              {/* Template Name */}
              <motion.div variants={sectionVariants}>
                <FormRow
                  label={t("interviewTemplates.name")}
                  required
                  error={errors.name}
                  help={t("interviewTemplates.help.name")}
                >
                  <Input
                    type="text"
                    value={formState.name}
                    onChange={(e) => onFieldChange("name", e.target.value)}
                    placeholder={t("interviewTemplates.namePlaceholder")}
                    error={!!errors.name}
                    disabled={isSaving}
                  />
                </FormRow>
              </motion.div>

              {/* Department */}
              <motion.div variants={sectionVariants}>
                <FormRow
                  label={t("interviewTemplates.department")}
                  required
                  help={t("interviewTemplates.help.department")}
                >
                  <DepartmentSelector
                    value={formState.departmentId}
                    onChange={(departmentId) =>
                      onFieldChange("departmentId", departmentId || undefined)
                    }
                    disabled={isSaving}
                    showLabel={false}
                  />
                </FormRow>
              </motion.div>

              {/* Interview Details: Duration, Format, Description */}
              <motion.div variants={sectionVariants}>
                <div className="border-t border-gray-100" />

                {/* Duration */}
                <FormRow
                  label={t("interviewTemplates.duration")}
                  required
                  help={t("interviewTemplates.help.duration")}
                >
                  <Dropdown
                    options={durationOptions}
                    value={String(formState.duration)}
                    onChange={(value) => onFieldChange("duration", Number(value))}
                    disabled={isSaving}
                    fullWidth
                    size="md"
                  />
                </FormRow>

                {/* Format */}
                <FormRow
                  label={t("interviewTemplates.format")}
                  required
                  help={t("interviewTemplates.help.format")}
                >
                  <Dropdown
                    options={formatOptions}
                    value={formState.format}
                    onChange={(value) => onFieldChange("format", value as InterviewFormat)}
                    disabled={isSaving}
                    fullWidth
                    size="md"
                  />
                </FormRow>

                {/* Description */}
                <FormRow
                  label={t("interviewTemplates.meetingDescription")}
                  help={t("interviewTemplates.help.meetingDescription")}
                >
                  <SimpleRichTextEditor
                    value={formState.meetingDescription}
                    onChange={(html) => onFieldChange("meetingDescription", html)}
                    variables={INTERVIEW_DESCRIPTION_VARIABLES}
                    placeholder={t("interviewTemplates.meetingDescriptionPlaceholder")}
                    disabled={isSaving}
                    minHeight="120px"
                  />
                </FormRow>
              </motion.div>

              {/* Interviewer Assignment */}
              <motion.div variants={sectionVariants}>
                <div className="border-t border-gray-100" />

                {/* Interviewer Count */}
                <FormRow
                  label={t("interviewTemplates.interviewerCount")}
                  required
                  error={errors.interviewerSlots}
                  help={t("interviewTemplates.help.interviewerCount")}
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-4">
                      <Slider
                        value={formState.interviewerCount}
                        onChange={handleInterviewerCountChange}
                        min={1}
                        max={5}
                        disabled={isSaving}
                        showLabels={false}
                        className="flex-1"
                      />
                      <span className="w-8 text-center text-lg font-medium text-gray-900">
                        {formState.interviewerCount}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {t("interviewTemplates.interviewerCountHint")}
                    </p>
                  </div>
                </FormRow>

                {/* Per-Slot Assignment */}
                <div className="space-y-2 pb-4">
                  {showSkeletons
                    ? // Skeleton placeholders for interviewer slots
                      [...Array(formState.interviewerCount)].map((_, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 rounded-sm border border-gray-200 bg-gray-50/50 p-3"
                        >
                          <SkeletonBox className="h-7 w-7 rounded-full" />
                          <SkeletonBox className="h-10 w-44 rounded" />
                          <SkeletonBox className="h-10 flex-1 rounded" />
                        </div>
                      ))
                    : // Actual slot rows when data is loaded
                      formState.interviewerSlots.map((slot, index) => (
                        <InterviewerSlotRow
                          key={index}
                          index={index}
                          slot={slot}
                          pools={pools}
                          members={members}
                          onUpdate={(updated) => onSlotUpdate(index, updated)}
                          disabled={isSaving}
                        />
                      ))}
                </div>
              </motion.div>

              {/* Email Template */}
              <motion.div variants={sectionVariants}>
                <div className="border-t border-gray-100" />

                {/* Booking Email Template */}
                <FormRow
                  label={t("interviewTemplates.bookingEmailTemplate")}
                  required
                  help={t("interviewTemplates.help.bookingEmailTemplate")}
                >
                  {showSkeletons ? (
                    <SkeletonBox className="h-10 w-full rounded" />
                  ) : (
                    <Dropdown
                      options={emailTemplateOptions}
                      value={formState.emailTemplateId || ""}
                      onChange={(value) => onFieldChange("emailTemplateId", value || undefined)}
                      placeholder={t("interviewTemplates.selectEmailTemplate")}
                      disabled={isSaving}
                      fullWidth
                      size="md"
                    />
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    {t("interviewTemplates.bookingEmailTemplateHint")}
                  </p>
                </FormRow>
              </motion.div>

              {/* Advanced Settings */}
              <motion.div variants={sectionVariants}>
                <div className="mt-2 border-t border-gray-100">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex w-full items-center gap-2 py-4 text-sm font-medium text-gray-600 hover:text-gray-900"
                  >
                    <ChevronDownIcon
                      size="sm"
                      className={cn(
                        "transition-transform duration-200",
                        showAdvanced && "rotate-180"
                      )}
                    />
                    {t("interviewTemplates.advancedSettings")}
                  </Button>

                  {/* Advanced Settings Content */}
                  {showAdvanced && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mb-4 rounded-sm border border-gray-200 bg-gray-50/50 p-4"
                    >
                      {/* Scheduling Window */}
                      <FormRow
                        label={t("interviewTemplates.schedulingWindow")}
                        help={t("interviewTemplates.help.schedulingWindow")}
                      >
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={1}
                            max={90}
                            value={formState.schedulingWindowDays}
                            onChange={(e) =>
                              onFieldChange("schedulingWindowDays", Number(e.target.value))
                            }
                            disabled={isSaving}
                            className="w-24"
                          />
                          <span className="text-sm text-gray-500">
                            {t("interviewTemplates.days")}
                          </span>
                        </div>
                      </FormRow>

                      {/* Allow Reschedule with inline slider */}
                      <FormRow
                        label={t("interviewTemplates.allowReschedule")}
                        help={t("interviewTemplates.help.allowReschedule")}
                      >
                        <div className="flex items-center gap-4">
                          {formState.allowReschedule && (
                            <>
                              <Slider
                                value={formState.maxReschedules}
                                onChange={(value) => onFieldChange("maxReschedules", value)}
                                min={1}
                                max={5}
                                disabled={isSaving}
                                showLabels={false}
                                className="w-32"
                              />
                              <span className="text-sm text-gray-600">
                                {formState.maxReschedules} {t("interviewTemplates.times")}
                              </span>
                            </>
                          )}
                          <Switch
                            checked={formState.allowReschedule}
                            onChange={(checked) => onFieldChange("allowReschedule", checked)}
                            disabled={isSaving}
                          />
                        </div>
                      </FormRow>

                      {formState.allowReschedule && (
                        <FormRow
                          label={t("interviewTemplates.rescheduleDeadline")}
                          help={t("interviewTemplates.help.rescheduleDeadline")}
                        >
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min={1}
                              max={168}
                              value={formState.rescheduleDeadlineHours}
                              onChange={(e) =>
                                onFieldChange("rescheduleDeadlineHours", Number(e.target.value))
                              }
                              disabled={isSaving}
                              className="w-24"
                            />
                            <span className="text-sm text-gray-500">
                              {t("interviewTemplates.hoursBefore")}
                            </span>
                          </div>
                        </FormRow>
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          </Form>
        </CardContainer>
      </motion.div>

      {/* Help Modal */}
      <InterviewTemplateHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  )
}
