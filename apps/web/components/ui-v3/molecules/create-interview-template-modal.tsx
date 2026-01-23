"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { motion } from "framer-motion"

import type { EmailTemplateWithDetailsDto, OrganizationMemberWithUserDto } from "@crocova/types"

import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import {
  initialInterviewTemplateFormState,
  INTERVIEW_DESCRIPTION_VARIABLES,
  type CreateInterviewTemplateDto,
  type InterviewerPoolWithDetailsDto,
  type InterviewerSlotAssignment,
  type InterviewFormat,
  type InterviewTemplateFormState,
  type InterviewTemplateWithDetailsDto,
} from "@/types/interview-template"

import { Button } from "../atoms/button"
import { Dropdown } from "../atoms/dropdown"
import { HelpTooltip } from "../atoms/help-tooltip"
import {
  ChevronDownIcon,
  MailIcon,
  PhoneIcon,
  UserIcon,
  UsersIcon,
  VideoIcon,
} from "../atoms/icons"
import { Image } from "../atoms/image"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { SimpleRichTextEditor } from "../atoms/simple-rich-text-editor"
import { Slider } from "../atoms/slider"
import { Switch } from "../atoms/switch"
import { DepartmentSelector } from "./department-selector"
import { Modal, ModalBody, ModalFooter } from "./modal"

interface CreateInterviewTemplateModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onCreated: (template: InterviewTemplateWithDetailsDto) => void
  /** Pre-populate from current config (when creating from journey builder) */
  readonly initialValues?: Partial<InterviewTemplateFormState>
}

interface FormErrors {
  name?: string
  departmentId?: string
  duration?: string
  interviewerSlots?: string
  emailTemplateId?: string
  general?: string
}

// FormRow component for consistent layout
interface FormRowProps {
  readonly label: string
  readonly required?: boolean
  readonly help?: string
  readonly error?: string
  readonly children: React.ReactNode
  readonly className?: string
}

function FormRow({ label, required, help, error, children, className }: FormRowProps) {
  return (
    <div className={cn("flex items-start gap-6 py-3", className)}>
      <Label className="inline-flex w-40 shrink-0 items-center gap-1.5 pt-2.5 text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500">*</span>}
        {help && <HelpTooltip content={help} size="xs" />}
      </Label>
      <div className="flex-1">
        {children}
        {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
      </div>
    </div>
  )
}

export function CreateInterviewTemplateModal({
  isOpen,
  onClose,
  onCreated,
  initialValues,
}: CreateInterviewTemplateModalProps) {
  const t = useTranslations()
  const { currentOrganization } = useOrganization()

  // Form state
  const [formState, setFormState] = useState<InterviewTemplateFormState>({
    ...initialInterviewTemplateFormState,
    ...initialValues,
  })
  const [isCreating, setIsCreating] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [showAdvanced, setShowAdvanced] = useState(false)

  // Check if all required fields are filled
  const isFormComplete = useMemo(() => {
    // Name required
    if (!formState.name.trim()) return false

    // Department required
    if (!formState.departmentId) return false

    // All interviewer slots must be configured
    const slotsConfigured = formState.interviewerSlots.every(
      (slot) =>
        (slot.type === "POOL" && slot.poolId) || (slot.type === "SPECIFIC" && slot.interviewerId)
    )
    if (!slotsConfigured) return false

    // Email template required
    if (!formState.emailTemplateId) return false

    return true
  }, [formState])

  // API data
  const [pools, setPools] = useState<InterviewerPoolWithDetailsDto[]>([])
  const [members, setMembers] = useState<OrganizationMemberWithUserDto[]>([])
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplateWithDetailsDto[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)

  // Fetch data on mount
  useEffect(() => {
    if (!currentOrganization || !isOpen) return

    const fetchData = async () => {
      setIsLoadingData(true)
      try {
        const [poolsRes, membersRes, templatesRes] = await Promise.all([
          apiClient.getInterviewerPools(currentOrganization.id),
          apiClient.getOrganizationMembers(currentOrganization.id),
          apiClient.getEmailTemplates(currentOrganization.id),
        ])
        setPools(poolsRes)
        setMembers(membersRes)
        setEmailTemplates(templatesRes.data || [])
      } catch (error) {
        console.error("Failed to load data:", error)
      } finally {
        setIsLoadingData(false)
      }
    }

    fetchData()
  }, [currentOrganization, isOpen])

  // Sync slots when interviewerCount changes
  useEffect(() => {
    const expectedCount = formState.interviewerCount || 1
    const currentSlots = formState.interviewerSlots || []
    const currentCount = currentSlots.length

    if (expectedCount !== currentCount) {
      let newSlots: InterviewerSlotAssignment[]

      if (expectedCount > currentCount) {
        newSlots = [...currentSlots]
        for (let i = currentCount; i < expectedCount; i++) {
          newSlots.push({ type: "POOL" })
        }
      } else {
        newSlots = currentSlots.slice(0, expectedCount)
      }

      setFormState((prev) => ({ ...prev, interviewerSlots: newSlots }))
    }
  }, [formState.interviewerCount, formState.interviewerSlots])

  const resetForm = useCallback(() => {
    setFormState({
      ...initialInterviewTemplateFormState,
      ...initialValues,
    })
    setErrors({})
    setShowAdvanced(false)
  }, [initialValues])

  const handleClose = useCallback(() => {
    resetForm()
    onClose()
  }, [resetForm, onClose])

  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {}

    if (!formState.name.trim()) {
      newErrors.name = t("interviewTemplates.validation.nameRequired")
    } else if (formState.name.trim().length < 2) {
      newErrors.name = t("interviewTemplates.validation.nameTooShort")
    } else if (formState.name.trim().length > 100) {
      newErrors.name = t("interviewTemplates.validation.nameTooLong")
    }

    if (!formState.departmentId) {
      newErrors.departmentId = t("interviewTemplates.validation.departmentRequired")
    }

    if (formState.duration < 15 || formState.duration > 120) {
      newErrors.duration = t("interviewTemplates.validation.durationRange")
    }

    // Check interviewer slots are configured
    const slotsConfigured = formState.interviewerSlots.every(
      (slot) =>
        (slot.type === "POOL" && slot.poolId) || (slot.type === "SPECIFIC" && slot.interviewerId)
    )
    if (!slotsConfigured) {
      newErrors.interviewerSlots = t("interviewTemplates.validation.slotsRequired")
    }

    if (!formState.emailTemplateId) {
      newErrors.emailTemplateId = t("interviewTemplates.validation.emailTemplateRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formState, t])

  const handleSubmit = useCallback(async () => {
    if (!currentOrganization) return
    if (!validate()) return

    setIsCreating(true)
    setErrors({})

    try {
      const createDto: CreateInterviewTemplateDto = {
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        departmentId: formState.departmentId || undefined,
        duration: formState.duration,
        format: formState.format,
        interviewerCount: formState.interviewerCount,
        interviewerSlots: formState.interviewerSlots,
        enableSelfScheduling: formState.enableSelfScheduling,
        schedulingWindowDays: formState.schedulingWindowDays,
        bufferMinutes: formState.bufferMinutes,
        allowReschedule: formState.allowReschedule,
        maxReschedules: formState.maxReschedules,
        rescheduleDeadlineHours: formState.rescheduleDeadlineHours,
        reminders: formState.reminders,
        meetingDescription: formState.meetingDescription.trim() || undefined,
        emailTemplateId: formState.emailTemplateId || undefined,
        emailSenderAccountId: formState.emailSenderAccountId || undefined,
      }

      const newTemplate = await apiClient.createInterviewTemplate(currentOrganization.id, createDto)

      onCreated(newTemplate)
      resetForm()
    } catch (err) {
      console.error("Failed to create interview template:", err)
      setErrors({
        general: err instanceof Error ? err.message : t("interviewTemplates.createError"),
      })
    } finally {
      setIsCreating(false)
    }
  }, [currentOrganization, formState, validate, onCreated, resetForm, t])

  // Update a specific slot
  const handleSlotUpdate = (index: number, slot: InterviewerSlotAssignment) => {
    const newSlots = [...formState.interviewerSlots]
    newSlots[index] = slot
    setFormState((prev) => ({ ...prev, interviewerSlots: newSlots }))
  }

  // Options for dropdowns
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
    { value: "90", label: t("journeys.stepTypes.scheduleInterview.durations.90min") },
    { value: "120", label: t("journeys.stepTypes.scheduleInterview.durations.120min") },
  ]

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

  // Only show templates that contain the booking link variable (supports both token variants)
  const bookingTemplates = emailTemplates.filter(
    (tpl) => tpl.body.includes("{{bookingLink}}") || tpl.body.includes("{{interviewBookingLink}}")
  )

  const emailTemplateOptions = [
    { value: "", label: t("interviewTemplates.form.selectTemplate") },
    ...bookingTemplates.map((tpl) => ({
      value: tpl.id,
      label: tpl.name,
      icon: <MailIcon size="xs" />,
    })),
  ]

  // Color palette for interviewer slots
  const slotColors = [
    { bg: "bg-purple-100", text: "text-purple-700" },
    { bg: "bg-blue-100", text: "text-blue-700" },
    { bg: "bg-green-100", text: "text-green-700" },
    { bg: "bg-amber-100", text: "text-amber-700" },
    { bg: "bg-rose-100", text: "text-rose-700" },
  ]

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t("interviewTemplates.create")} size="3xl">
      <ModalBody className="max-h-[70vh] overflow-y-auto overscroll-contain pr-4">
        <p className="mb-4 text-sm text-gray-500">{t("interviewTemplates.createSubtitle")}</p>

        {errors.general && (
          <div className="mb-4 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {errors.general}
          </div>
        )}

        <div className="divide-y divide-gray-100">
          {/* Template Name */}
          <FormRow
            label={t("interviewTemplates.name")}
            required
            help={t("interviewTemplates.help.name")}
            error={errors.name}
          >
            <Input
              value={formState.name}
              onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
              placeholder={t("interviewTemplates.namePlaceholder")}
              error={!!errors.name}
              disabled={isCreating}
              autoFocus
            />
          </FormRow>

          {/* Department */}
          <FormRow
            label={t("interviewTemplates.department")}
            required
            help={t("interviewTemplates.help.department")}
            error={errors.departmentId}
          >
            <DepartmentSelector
              value={formState.departmentId}
              onChange={(departmentId) =>
                setFormState((prev) => ({ ...prev, departmentId: departmentId || undefined }))
              }
              showLabel={false}
              disabled={isCreating}
            />
          </FormRow>

          {/* Divider */}
          <div className="border-t border-gray-200" />

          {/* Duration */}
          <FormRow
            label={t("interviewTemplates.duration")}
            help={t("interviewTemplates.help.duration")}
            error={errors.duration}
          >
            <Dropdown
              options={durationOptions}
              value={String(formState.duration)}
              onChange={(value) =>
                setFormState((prev) => ({ ...prev, duration: parseInt(value) || 45 }))
              }
              size="md"
              fullWidth
              disabled={isCreating}
            />
          </FormRow>

          {/* Format */}
          <FormRow
            label={t("interviewTemplates.format")}
            help={t("interviewTemplates.help.format")}
          >
            <Dropdown
              options={formatOptions}
              value={formState.format}
              onChange={(value) =>
                setFormState((prev) => ({ ...prev, format: value as InterviewFormat }))
              }
              size="md"
              fullWidth
              disabled={isCreating}
            />
          </FormRow>

          {/* Meeting Description with Rich Text Editor */}
          <FormRow
            label={t("interviewTemplates.meetingDescription")}
            help={t("interviewTemplates.help.meetingDescription")}
          >
            <SimpleRichTextEditor
              value={formState.meetingDescription}
              onChange={(html) => setFormState((prev) => ({ ...prev, meetingDescription: html }))}
              variables={INTERVIEW_DESCRIPTION_VARIABLES}
              placeholder={t("interviewTemplates.meetingDescriptionPlaceholder")}
              disabled={isCreating}
              minHeight="360px"
            />
          </FormRow>

          {/* Divider */}
          <div className="border-t border-gray-200" />

          {/* Number of Interviewers */}
          <FormRow
            label={t("interviewTemplates.interviewerCount")}
            help={t("interviewTemplates.help.interviewerCount")}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <Slider
                  value={formState.interviewerCount}
                  onChange={(count) =>
                    setFormState((prev) => ({ ...prev, interviewerCount: count }))
                  }
                  min={1}
                  max={5}
                  disabled={isCreating}
                  className="flex-1"
                />
                <span className="w-8 text-center text-lg font-medium text-gray-700">
                  {formState.interviewerCount}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {formState.interviewerCount === 1
                  ? t("interviewTemplates.form.oneOnOne")
                  : t("interviewTemplates.form.panel", { count: formState.interviewerCount })}
              </p>
            </div>
          </FormRow>

          {/* Interviewer Slots - Full width for two dropdowns */}
          <div className="py-3">
            <Label className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
              {t("interviewTemplates.interviewers")}
              <span className="text-red-500">*</span>
            </Label>
            {errors.interviewerSlots && (
              <p className="mb-2 text-xs text-red-500">{errors.interviewerSlots}</p>
            )}
            <div className="space-y-2">
              {formState.interviewerSlots.map((slot, index) => {
                const color = slotColors[index % slotColors.length]
                const hasSelection =
                  (slot.type === "POOL" && slot.poolId) ||
                  (slot.type === "SPECIFIC" && slot.interviewerId)

                return (
                  <div
                    key={`slot-${index}`}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border bg-white p-3 transition-all",
                      hasSelection
                        ? "border-purple-200 bg-purple-50/30"
                        : "border-dashed border-gray-300"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        color.bg,
                        color.text
                      )}
                    >
                      {index + 1}
                    </div>

                    <div className="w-32 shrink-0">
                      <Dropdown
                        options={[
                          {
                            value: "POOL",
                            label: t("interviewTemplates.assignFromPool"),
                            icon: <UsersIcon size="xs" />,
                          },
                          {
                            value: "SPECIFIC",
                            label: t("interviewTemplates.assignSpecific"),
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
                        disabled={isCreating}
                      />
                    </div>

                    <div className="flex-1">
                      {isLoadingData ? (
                        <div className="h-9 animate-pulse rounded-md bg-gray-200" />
                      ) : (
                        <Dropdown
                          options={slot.type === "POOL" ? poolOptions : userOptions}
                          value={
                            slot.type === "POOL" ? slot.poolId || "" : slot.interviewerId || ""
                          }
                          onChange={(id) =>
                            handleSlotUpdate(
                              index,
                              slot.type === "POOL"
                                ? { ...slot, poolId: id }
                                : { ...slot, interviewerId: id }
                            )
                          }
                          placeholder={t("interviewTemplates.selectInterviewer")}
                          size="sm"
                          fullWidth
                          disabled={isCreating}
                        />
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200" />

          {/* Email Template */}
          <FormRow
            label={t("interviewTemplates.bookingEmailTemplate")}
            required
            help={t("interviewTemplates.help.bookingEmailTemplate")}
            error={errors.emailTemplateId}
          >
            {isLoadingData ? (
              <div className="h-10 animate-pulse rounded-md bg-gray-200" />
            ) : (
              <>
                <Dropdown
                  options={emailTemplateOptions}
                  value={formState.emailTemplateId || ""}
                  onChange={(value) =>
                    setFormState((prev) => ({
                      ...prev,
                      emailTemplateId: value || undefined,
                    }))
                  }
                  size="md"
                  fullWidth
                  disabled={isCreating}
                  position="top"
                />
                <p className="mt-1 text-xs text-gray-500">
                  {t("interviewTemplates.bookingEmailTemplateHint")}
                </p>
              </>
            )}
          </FormRow>

          {/* Divider */}
          <div className="border-t border-gray-200" />

          {/* Advanced Settings Toggle */}
          <div className="py-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex w-full items-center justify-start gap-2 px-0 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              <ChevronDownIcon
                size="sm"
                className={cn("transition-transform duration-200", showAdvanced && "rotate-180")}
              />
              {t("interviewTemplates.advancedSettings")}
            </Button>

            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-2 space-y-1 rounded-lg border border-gray-200 bg-gray-50/50 p-4"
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
                      max={60}
                      value={formState.schedulingWindowDays}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          schedulingWindowDays: parseInt(e.target.value) || 14,
                        }))
                      }
                      disabled={isCreating}
                      className="w-20"
                    />
                    <span className="text-sm text-gray-500">{t("interviewTemplates.days")}</span>
                  </div>
                </FormRow>

                {/* Allow Reschedule */}
                <FormRow
                  label={t("interviewTemplates.allowReschedule")}
                  help={t("interviewTemplates.help.allowReschedule")}
                >
                  <Switch
                    checked={formState.allowReschedule}
                    onChange={(checked) =>
                      setFormState((prev) => ({ ...prev, allowReschedule: checked }))
                    }
                    size="md"
                    disabled={isCreating}
                  />
                </FormRow>

                {/* Max Reschedules */}
                {formState.allowReschedule && (
                  <FormRow
                    label={t("interviewTemplates.maxReschedules")}
                    help={t("interviewTemplates.help.maxReschedules")}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-32">
                        <Slider
                          value={formState.maxReschedules}
                          onChange={(val) =>
                            setFormState((prev) => ({ ...prev, maxReschedules: val }))
                          }
                          min={1}
                          max={5}
                          showLabels={false}
                          showValue={false}
                          disabled={isCreating}
                        />
                      </div>
                      <span className="text-sm text-gray-700">
                        {t("common.countTimes", { count: formState.maxReschedules })}
                      </span>
                    </div>
                  </FormRow>
                )}

                {/* Reschedule Deadline */}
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
                          setFormState((prev) => ({
                            ...prev,
                            rescheduleDeadlineHours: parseInt(e.target.value) || 24,
                          }))
                        }
                        disabled={isCreating}
                        className="w-20"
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
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isCreating}>
          {t("common.cancel")}
        </Button>
        <Button onClick={handleSubmit} disabled={isCreating || !isFormComplete}>
          {isCreating ? t("interviewTemplates.creating") : t("common.create")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
