"use client"

import { useEffect, useState } from "react"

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
import { CheckIcon, ChevronLeftIcon } from "../atoms/icons"
import { Image } from "../atoms/image"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { FormField } from "../molecules/form-field"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { PageHeader } from "../molecules/page-header"
import { PoolMemberSelector } from "../molecules/pool-member-selector"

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

  // Loading skeleton - matches final form structure
  if (isLoading) {
    return (
      <div className="p-8">
        {/* Back button */}
        <SkeletonBox className="mb-6 h-8 w-16" />

        {/* Page header */}
        <div className="mb-8">
          <SkeletonBox className="h-8 w-48" />
          <SkeletonBox className="mt-2 h-4 w-64" />
        </div>

        {/* Form card */}
        <div className="max-w-2xl rounded-sm border border-gray-200 bg-white p-8 shadow-sm">
          {/* Name field */}
          <div className="mb-6">
            <SkeletonBox className="mb-1 h-4 w-24" />
            <SkeletonBox className="mb-2 h-3 w-48" />
            <SkeletonBox className="h-10 w-full rounded" />
          </div>

          {/* Description field */}
          <div className="mb-6">
            <SkeletonBox className="mb-1 h-4 w-28" />
            <SkeletonBox className="mb-2 h-3 w-52" />
            <SkeletonBox className="h-24 w-full rounded" />
          </div>

          {/* Selection mode - 2x2 grid */}
          <div className="mb-6">
            <SkeletonBox className="mb-1 h-4 w-32" />
            <SkeletonBox className="mb-3 h-3 w-56" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <SkeletonBox className="h-32 rounded-lg" />
              <SkeletonBox className="h-32 rounded-lg" />
              <SkeletonBox className="h-32 rounded-lg" />
              <SkeletonBox className="h-32 rounded-lg" />
            </div>
          </div>

          {/* Member selector */}
          <div className="mb-6">
            <SkeletonBox className="mb-1 h-4 w-20" />
            <SkeletonBox className="mb-2 h-3 w-40" />
            <SkeletonBox className="h-10 w-full rounded" />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-6">
            <SkeletonBox className="h-10 w-20 rounded" />
            <SkeletonBox className="h-10 w-24 rounded" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={onCancel}
        className="mb-6 -ml-2 text-gray-600 hover:text-gray-900"
      >
        <ChevronLeftIcon size="sm" className="mr-1" />
        {t("common.back")}
      </Button>

      {/* Header */}
      <PageHeader title={title} subtitle={subtitle} />

      {/* Form */}
      <CardContainer padding="lg" shadow="sm" className="mt-6 max-w-2xl">
        <Form onSubmit={onSubmit} spacing="lg">
          {/* Pool Name */}
          <FormField
            label={t("interviewerPools.name")}
            required
            error={errors.name}
            hint={t("interviewerPools.nameHint")}
          >
            <Input
              type="text"
              value={formState.name}
              onChange={(e) => onFieldChange("name", e.target.value)}
              placeholder={t("interviewerPools.namePlaceholder")}
              error={!!errors.name}
              disabled={isSaving}
            />
          </FormField>

          {/* Description */}
          <FormField
            label={t("interviewerPools.description")}
            hint={t("interviewerPools.descriptionHint")}
          >
            <Textarea
              value={formState.description}
              onChange={(e) => onFieldChange("description", e.target.value)}
              placeholder={t("interviewerPools.descriptionPlaceholder")}
              className="min-h-[100px]"
              disabled={isSaving}
            />
          </FormField>

          {/* Selection Mode Cards */}
          <SelectionModeSelector
            value={formState.selectionMode}
            onChange={(mode) => onFieldChange("selectionMode", mode)}
            disabled={isSaving}
          />

          {/* Member Selection */}
          <PoolMemberSelector
            members={availableMembers}
            selectedIds={formState.memberIds}
            onChange={onMemberIdsChange}
            disabled={isSaving}
            isLoading={isMembersLoading}
          />

          {/* Member Defaults - only show when members are selected */}
          {formState.memberIds.length > 0 && (
            <div className="space-y-4 border-t border-gray-100 pt-6">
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
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-6">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isSaving || !formState.name.trim()}>
              {getSaveButtonLabel()}
            </Button>
          </div>
        </Form>
      </CardContainer>
    </div>
  )
}
