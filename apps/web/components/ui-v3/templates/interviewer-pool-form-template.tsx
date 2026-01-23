"use client"

import React, { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  InterviewerPoolFormErrors,
  InterviewerPoolFormState,
  PoolSelectionMode,
  UserSummaryDto,
} from "@/types/interview-template"

import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import { CheckIcon } from "../atoms/icons"
import { Image } from "../atoms/image"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { FormField } from "../molecules/form-field"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { PoolMemberSelector } from "../molecules/pool-member-selector"
import { EditorHeader } from "../organisms/editor-header"

// Selection mode options with descriptions
const SELECTION_MODES: { value: PoolSelectionMode; labelKey: string; descKey: string }[] = [
  { value: "ROUND_ROBIN", labelKey: "ROUND_ROBIN", descKey: "ROUND_ROBIN_DESC" },
  { value: "LOAD_BALANCED", labelKey: "LOAD_BALANCED", descKey: "LOAD_BALANCED_DESC" },
  { value: "RANDOM", labelKey: "RANDOM", descKey: "RANDOM_DESC" },
  { value: "MANUAL", labelKey: "MANUAL", descKey: "MANUAL_DESC" },
]

// Mock interviewers for animation preview (realistic Google Workspace style)
const PREVIEW_INTERVIEWERS = [
  {
    name: "Sarah Chen",
    initials: "SC",
    photo: "/avatars/avatar-woman-1.jpg",
    fallbackColor: "bg-pink-500",
  },
  {
    name: "Mike Johnson",
    initials: "MJ",
    photo: "/avatars/avatar-men-1.jpg",
    fallbackColor: "bg-blue-500",
  },
  {
    name: "Lisa Park",
    initials: "LP",
    photo: "/avatars/avatar-woman-2.jpg",
    fallbackColor: "bg-emerald-500",
  },
]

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

// Avatar component with photo and fallback
function PreviewAvatar({
  person,
  isActive,
  size = "md",
  activeRingColor = "ring-purple-300",
}: {
  readonly person: (typeof PREVIEW_INTERVIEWERS)[0]
  readonly isActive: boolean
  readonly size?: "sm" | "md"
  readonly activeRingColor?: string
}) {
  const [imgError, setImgError] = useState(false)
  const sizeClasses = size === "md" ? "h-12 w-12" : "h-10 w-10"
  const textSize = size === "md" ? "text-sm" : "text-xs"

  return (
    <div
      className={`relative ${sizeClasses} overflow-hidden rounded-full shadow-md transition-all duration-300 ${
        isActive ? `scale-110 ring-4 ${activeRingColor}` : "opacity-60"
      }`}
    >
      {!imgError ? (
        <Image
          src={person.photo}
          alt={person.name}
          fill
          sizes="128px"
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center ${person.fallbackColor} ${textSize} font-medium text-white`}
        >
          {person.initials}
        </div>
      )}
    </div>
  )
}

// Card-based selection mode picker
function SelectionModeSelector({
  value,
  onChange,
  disabled,
}: {
  readonly value: PoolSelectionMode
  readonly onChange: (mode: PoolSelectionMode) => void
  readonly disabled?: boolean
}) {
  const t = useTranslations()

  return (
    <div className="space-y-3">
      <div>
        <Label className="text-sm font-medium text-gray-700">
          {t("interviewerPools.selectionMode")}
          <span className="ml-1 text-red-600">*</span>
        </Label>
        <p className="font-secondary mt-0.5 text-xs text-gray-500">
          {t("interviewerPools.selectionModeHint")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SELECTION_MODES.map((mode) => (
          <SelectionModeCard
            key={mode.value}
            mode={mode.value}
            selected={value === mode.value}
            onClick={() => !disabled && onChange(mode.value)}
            disabled={disabled}
          />
        ))}
      </div>
    </div>
  )
}

// Individual selection mode card with animation
function SelectionModeCard({
  mode,
  selected,
  onClick,
  disabled,
}: {
  readonly mode: PoolSelectionMode
  readonly selected: boolean
  readonly onClick: () => void
  readonly disabled?: boolean
}) {
  const t = useTranslations()

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative flex h-auto flex-col rounded-lg border-2 p-4 text-left transition-all",
        "hover:border-purple-300 hover:bg-purple-50/50",
        selected
          ? "border-purple-500 bg-purple-50/50 ring-1 ring-purple-500"
          : "border-gray-200 bg-white",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      {/* Selection indicator */}
      {selected && (
        <div className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-purple-500">
          <CheckIcon size="xs" className="text-white" />
        </div>
      )}

      {/* Mode name and description */}
      <div className="mb-3">
        <Heading
          level={4}
          size="sm"
          className={cn("mb-1", selected ? "text-purple-700" : "text-gray-900")}
        >
          {t(`interviewerPools.selectionModes.${mode}`)}
        </Heading>
        <p className="text-xs text-gray-500">{t(`interviewerPools.selectionModes.${mode}_DESC`)}</p>
      </div>

      {/* Mini animation preview */}
      <div className="rounded-md bg-gray-50 p-3">
        <MiniModePreview mode={mode} isActive={selected} />
      </div>
    </Button>
  )
}

// Compact animation preview for cards
function MiniModePreview({
  mode,
  isActive,
}: {
  readonly mode: PoolSelectionMode
  readonly isActive: boolean
}) {
  const [activeIndex, setActiveIndex] = useState(2) // Start on last avatar
  const t = useTranslations()

  // Workload data for Load Balanced visualization
  const workloads = [
    { ...PREVIEW_INTERVIEWERS[0], value: 8, max: 10 },
    { ...PREVIEW_INTERVIEWERS[1], value: 3, max: 10 },
    { ...PREVIEW_INTERVIEWERS[2], value: 6, max: 10 },
  ]
  const leastBusyIndex = 1 // Mike has the least (3)

  // Reset activeIndex when mode changes
  useEffect(() => {
    if (mode === "LOAD_BALANCED") {
      setActiveIndex(leastBusyIndex)
    } else if (mode === "ROUND_ROBIN") {
      setActiveIndex(0) // Start on first avatar
    } else {
      setActiveIndex(2) // Start on last avatar for RANDOM, MANUAL
    }
  }, [mode])

  useEffect(() => {
    if (!isActive) return // Only animate when card is selected

    let interval: NodeJS.Timeout

    if (mode === "ROUND_ROBIN") {
      interval = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % 3)
      }, 1000)
    } else if (mode === "RANDOM") {
      interval = setInterval(() => {
        setActiveIndex(Math.floor(Math.random() * 3))
      }, 800)
    }

    return () => clearInterval(interval)
  }, [mode, isActive])

  // Take Turns
  if (mode === "ROUND_ROBIN") {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-center gap-3">
          {PREVIEW_INTERVIEWERS.map((person, idx) => (
            <div key={person.name} className="flex flex-col items-center gap-1">
              <PreviewAvatar
                person={person}
                isActive={isActive && idx === activeIndex}
                size="sm"
                activeRingColor="ring-purple-300"
              />
              <span className="max-w-[50px] truncate text-[10px] text-gray-500">
                {person.name.split(" ")[0]}
              </span>
            </div>
          ))}
        </div>
        <p className="text-center text-[10px] text-gray-400">
          {t("interviewerPools.selectionModes.ROUND_ROBIN_HINT")}
        </p>
      </div>
    )
  }

  // Least Busy
  if (mode === "LOAD_BALANCED") {
    return (
      <div className="space-y-2">
        <div className="flex items-end justify-center gap-3">
          {workloads.map((person, idx) => (
            <div key={person.name} className="flex flex-col items-center">
              <div className="relative mb-2 h-6 w-6 overflow-hidden rounded bg-gray-200">
                <div
                  className={cn(
                    "absolute bottom-0 w-full transition-all duration-500",
                    isActive && idx === leastBusyIndex ? "bg-green-400" : "bg-gray-300"
                  )}
                  style={{ height: `${(person.value / person.max) * 100}%` }}
                />
              </div>
              <PreviewAvatar
                person={person}
                isActive={isActive && idx === leastBusyIndex}
                size="sm"
                activeRingColor="ring-green-300"
              />
              <span className="mt-1 max-w-[50px] truncate text-[10px] text-gray-500">
                {person.name.split(" ")[0]}
              </span>
            </div>
          ))}
        </div>
        <p className="text-center text-[10px] text-gray-400">
          {t("interviewerPools.selectionModes.LOAD_BALANCED_HINT")}
        </p>
      </div>
    )
  }

  // Manual
  if (mode === "MANUAL") {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-center gap-3">
          {PREVIEW_INTERVIEWERS.map((person, idx) => (
            <div key={person.name} className="flex flex-col items-center gap-1">
              <div className="relative">
                <PreviewAvatar
                  person={person}
                  isActive={false}
                  size="sm"
                  activeRingColor="ring-blue-300"
                />
                {/* Cursor pointer on middle avatar */}
                {/* eslint-disable-next-line crocova/no-hardcoded-text -- Decorative emoji */}
                {idx === 1 && <span className="absolute -right-1 -bottom-1 text-xs">👆</span>}
              </div>
              <span className="max-w-[50px] truncate text-[10px] text-gray-500">
                {person.name.split(" ")[0]}
              </span>
            </div>
          ))}
        </div>
        <p className="text-center text-[10px] text-gray-400">
          {t("interviewerPools.selectionModes.MANUAL_HINT")}
        </p>
      </div>
    )
  }

  // Random
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-center gap-3">
        {PREVIEW_INTERVIEWERS.map((person, idx) => (
          <div key={person.name} className="flex flex-col items-center gap-1">
            <div className="relative">
              <PreviewAvatar
                person={person}
                isActive={isActive && idx === activeIndex}
                size="sm"
                activeRingColor="ring-amber-300"
              />
              {isActive && idx === activeIndex && (
                <span className="absolute -top-1 -right-1 text-xs">✨</span>
              )}
            </div>
            <span className="max-w-[50px] truncate text-[10px] text-gray-500">
              {person.name.split(" ")[0]}
            </span>
          </div>
        ))}
      </div>
      <p className="text-center text-[10px] text-gray-400">
        {t("interviewerPools.selectionModes.RANDOM_HINT")}
      </p>
    </div>
  )
}

interface InterviewerPoolFormTemplateProps {
  // Mode
  readonly mode: "create" | "edit"
  readonly poolId?: string

  // Form state
  readonly formState: InterviewerPoolFormState
  readonly errors: InterviewerPoolFormErrors

  // Members for selection
  readonly availableMembers: UserSummaryDto[]
  readonly isMembersLoading?: boolean

  // Loading states
  readonly isLoading: boolean
  readonly isSaving: boolean

  // Handlers
  readonly onFieldChange: (field: keyof InterviewerPoolFormState, value: string) => void
  readonly onMemberIdsChange: (memberIds: string[]) => void
  readonly onSubmit: (e: React.FormEvent) => void
  readonly onCancel: () => void
}

export function InterviewerPoolFormTemplate({
  mode,
  formState,
  errors,
  availableMembers,
  isMembersLoading,
  isLoading,
  isSaving,
  onFieldChange,
  onMemberIdsChange,
  onSubmit,
  onCancel,
}: InterviewerPoolFormTemplateProps) {
  const t = useTranslations()

  const isCreateMode = mode === "create"
  const title = isCreateMode ? t("interviewerPools.createNew") : t("interviewerPools.edit")
  const subtitle = isCreateMode
    ? t("interviewerPools.createNewSubtitle")
    : t("interviewerPools.editSubtitle")

  // Helper to get save button label
  function getSaveButtonLabel() {
    if (isSaving) return t("interviewerPools.saving")
    if (isCreateMode) return t("interviewerPools.create")
    return t("common.save")
  }

  // Form validation - check if required fields are filled
  const isValid = formState.name.trim().length > 0

  return (
    <>
      {/* EditorHeader - sticky at top */}
      <EditorHeader
        title={title}
        subtitle={subtitle}
        onBack={onCancel}
        cancelAction={{
          label: t("common.cancel"),
          onClick: onCancel,
          disabled: isLoading || isSaving,
          variant: "ghost",
          className: "text-gray-600 hover:text-gray-900",
        }}
        saveAction={{
          label: isCreateMode ? t("interviewerPools.create") : t("common.save"),
          loadingLabel: isCreateMode
            ? t("interviewerPools.creating")
            : t("interviewerPools.saving"),
          onClick: () => onSubmit({ preventDefault: () => {} } as React.FormEvent),
          disabled: isLoading || isSaving || !isValid,
          isLoading: isSaving,
          variant: "default",
          className: "bg-[#a801b7] hover:bg-[#8a0196] text-white",
        }}
      />

      {/* Content */}
      <div className="p-8">
        {/* Form */}
        <CardContainer padding="lg" shadow="sm" className="max-w-2xl">
          <Form onSubmit={onSubmit}>
            <motion.div
              className="space-y-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Pool Name */}
              <motion.div variants={sectionVariants}>
                <FormField
                  label={t("interviewerPools.name")}
                  required
                  error={errors.name}
                  hint={t("interviewerPools.nameHint")}
                >
                  {isLoading ? (
                    <SkeletonBox className="h-10 w-full rounded-md" />
                  ) : (
                    <Input
                      type="text"
                      value={formState.name}
                      onChange={(e) => onFieldChange("name", e.target.value)}
                      placeholder={t("interviewerPools.namePlaceholder")}
                      error={!!errors.name}
                      disabled={isSaving}
                    />
                  )}
                </FormField>
              </motion.div>

              {/* Description */}
              <motion.div variants={sectionVariants}>
                <FormField
                  label={t("interviewerPools.description")}
                  hint={t("interviewerPools.descriptionHint")}
                >
                  {isLoading ? (
                    <SkeletonBox className="h-24 w-full rounded-md" />
                  ) : (
                    <Textarea
                      value={formState.description}
                      onChange={(e) => onFieldChange("description", e.target.value)}
                      placeholder={t("interviewerPools.descriptionPlaceholder")}
                      className="min-h-[100px]"
                      disabled={isSaving}
                    />
                  )}
                </FormField>
              </motion.div>

              {/* Selection Mode Cards */}
              <motion.div variants={sectionVariants}>
                <SelectionModeSelector
                  value={formState.selectionMode}
                  onChange={(mode) => onFieldChange("selectionMode", mode)}
                  disabled={isLoading || isSaving}
                />
              </motion.div>

              {/* Member Selection */}
              <motion.div variants={sectionVariants}>
                <PoolMemberSelector
                  members={availableMembers}
                  selectedIds={formState.memberIds}
                  onChange={onMemberIdsChange}
                  disabled={isLoading || isSaving}
                  isLoading={isMembersLoading}
                />
              </motion.div>

              {/* Member Defaults - only show when members are selected and not loading */}
              {!isLoading && formState.memberIds.length > 0 && (
                <motion.div
                  variants={sectionVariants}
                  className="space-y-4 border-t border-gray-100 pt-6"
                >
                  <div>
                    <Label className="text-sm font-medium text-gray-700">
                      {t("interviewerPools.memberDefaults")}
                    </Label>
                    <p className="font-secondary mt-0.5 text-xs text-gray-500">
                      {t("interviewerPools.memberDefaultsHint")}
                    </p>
                    <p className="font-secondary mt-0.5 text-xs text-gray-400">
                      {t("interviewerPools.memberDefaultsPoolNote")}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      label={t("interviewerPools.maxPerDay")}
                      hint={t("interviewerPools.maxPerDayHint")}
                    >
                      <Input
                        type="number"
                        min={1}
                        max={20}
                        value={formState.defaultMaxPerDay}
                        onChange={(e) => onFieldChange("defaultMaxPerDay", e.target.value)}
                        disabled={isSaving}
                      />
                    </FormField>

                    <FormField
                      label={t("interviewerPools.maxPerWeek")}
                      hint={t("interviewerPools.maxPerWeekHint")}
                    >
                      <Input
                        type="number"
                        min={1}
                        max={50}
                        value={formState.defaultMaxPerWeek}
                        onChange={(e) => onFieldChange("defaultMaxPerWeek", e.target.value)}
                        disabled={isSaving}
                      />
                    </FormField>
                  </div>
                </motion.div>
              )}

              {/* Actions */}
              <motion.div
                variants={sectionVariants}
                className="flex justify-end gap-3 border-t border-gray-100 pt-6"
              >
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isLoading || isSaving}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={isLoading || isSaving || !formState.name.trim()}>
                  {getSaveButtonLabel()}
                </Button>
              </motion.div>
            </motion.div>
          </Form>
        </CardContainer>
      </div>
    </>
  )
}
