"use client"

import { useEffect, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { InterviewerPoolFormState, PoolSelectionMode } from "@/types/interview-template"

import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import { EditIcon } from "../atoms/icons"
import { Image } from "../atoms/image"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Textarea } from "../atoms/textarea"
import { CardContainer } from "../molecules/card-container"
import { FormField } from "../molecules/form-field"

// Selection mode options
const SELECTION_MODES: { value: PoolSelectionMode; labelKey: string; descKey: string }[] = [
  { value: "ROUND_ROBIN", labelKey: "ROUND_ROBIN", descKey: "ROUND_ROBIN_DESC" },
  { value: "LOAD_BALANCED", labelKey: "LOAD_BALANCED", descKey: "LOAD_BALANCED_DESC" },
  { value: "RANDOM", labelKey: "RANDOM", descKey: "RANDOM_DESC" },
  { value: "MANUAL", labelKey: "MANUAL", descKey: "MANUAL_DESC" },
]

// Mock interviewers for animation preview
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

// Size class mappings for PreviewAvatar
const SIZE_CLASSES = {
  lg: "h-12 w-12",
  md: "h-10 w-10",
  sm: "h-8 w-8",
  xs: "h-6 w-6",
} as const

const TEXT_SIZE_CLASSES = {
  lg: "text-sm",
  md: "text-xs",
  sm: "text-[10px]",
  xs: "text-[8px]",
} as const

// Avatar component with photo and fallback for preview
function PreviewAvatar({
  person,
  isActive,
  size = "sm",
  activeRingColor = "ring-purple-300",
}: {
  readonly person: (typeof PREVIEW_INTERVIEWERS)[0]
  readonly isActive: boolean
  readonly size?: "xs" | "sm" | "md" | "lg"
  readonly activeRingColor?: string
}) {
  const [imgError, setImgError] = useState(false)
  const sizeClasses = SIZE_CLASSES[size]
  const textSize = TEXT_SIZE_CLASSES[size]
  const ringSize = size === "lg" ? "ring-4" : "ring-2"

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-full shadow-sm transition-all duration-300",
        sizeClasses,
        isActive ? `scale-110 ${ringSize} ${activeRingColor}` : "opacity-60"
      )}
    >
      {!imgError ? (
        <Image
          src={person.photo}
          alt={person.name}
          fill
          sizes="64px"
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center font-medium text-white",
            person.fallbackColor,
            textSize
          )}
        >
          {person.initials}
        </div>
      )}
    </div>
  )
}

// Animation preview for selection modes
function MiniModePreview({
  mode,
  isActive,
  size = "lg",
}: {
  readonly mode: PoolSelectionMode
  readonly isActive: boolean
  readonly size?: "sm" | "lg"
}) {
  const [activeIndex, setActiveIndex] = useState(2)
  const t = useTranslations()
  const isLarge = size === "lg"

  const avatarSize = isLarge ? "lg" : "sm"
  const containerGap = isLarge ? "gap-6" : "gap-3"
  const nameClass = isLarge ? "text-sm max-w-[70px]" : "text-[10px] max-w-[50px]"
  const hintClass = isLarge ? "text-xs" : "text-[10px]"
  const containerHeight = isLarge ? "h-[160px]" : "h-[100px]"
  const workloadBarSize = isLarge ? "h-10 w-10" : "h-6 w-6"
  const workloadBarMargin = isLarge ? "mb-4" : "mb-2"
  const sparkleSize = isLarge ? "text-lg" : "text-xs"

  const workloads = [
    { ...PREVIEW_INTERVIEWERS[0], value: 8, max: 10 },
    { ...PREVIEW_INTERVIEWERS[1], value: 3, max: 10 },
    { ...PREVIEW_INTERVIEWERS[2], value: 6, max: 10 },
  ]
  const leastBusyIndex = 1

  useEffect(() => {
    if (mode === "LOAD_BALANCED") {
      setActiveIndex(leastBusyIndex)
    } else if (mode === "ROUND_ROBIN") {
      setActiveIndex(0)
    } else {
      setActiveIndex(2)
    }
  }, [mode])

  useEffect(() => {
    if (!isActive) return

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

  if (mode === "ROUND_ROBIN") {
    return (
      <div className={cn(containerHeight, "flex flex-col items-center justify-center")}>
        <div className={cn("flex items-center justify-center", containerGap)}>
          {PREVIEW_INTERVIEWERS.map((person, idx) => (
            <div key={person.name} className="flex flex-col items-center gap-1">
              <PreviewAvatar
                person={person}
                isActive={isActive && idx === activeIndex}
                size={avatarSize}
                activeRingColor="ring-purple-300"
              />
              <span className={cn("truncate text-gray-500", nameClass)}>
                {person.name.split(" ")[0]}
              </span>
            </div>
          ))}
        </div>
        <p className={cn("mt-2 text-center text-gray-400", hintClass)}>
          {t("interviewerPools.selectionModes.ROUND_ROBIN_HINT")}
        </p>
      </div>
    )
  }

  if (mode === "LOAD_BALANCED") {
    return (
      <div className={cn(containerHeight, "flex flex-col items-center justify-center")}>
        <div className={cn("flex items-end justify-center", containerGap)}>
          {workloads.map((person, idx) => (
            <div key={person.name} className="flex flex-col items-center">
              <div
                className={cn(
                  "relative overflow-hidden rounded bg-gray-200",
                  workloadBarSize,
                  workloadBarMargin
                )}
              >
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
                size={avatarSize}
                activeRingColor="ring-green-300"
              />
              <span className={cn("mt-1 truncate text-gray-500", nameClass)}>
                {person.name.split(" ")[0]}
              </span>
            </div>
          ))}
        </div>
        <p className={cn("mt-2 text-center text-gray-400", hintClass)}>
          {t("interviewerPools.selectionModes.LOAD_BALANCED_HINT")}
        </p>
      </div>
    )
  }

  if (mode === "MANUAL") {
    return (
      <div className={cn(containerHeight, "flex flex-col items-center justify-center")}>
        <div className={cn("flex items-center justify-center", containerGap)}>
          {PREVIEW_INTERVIEWERS.map((person, idx) => (
            <div key={person.name} className="flex flex-col items-center gap-1">
              <div className="relative">
                <PreviewAvatar
                  person={person}
                  isActive={false}
                  size={avatarSize}
                  activeRingColor="ring-blue-300"
                />
                {idx === 1 && (
                  /* eslint-disable-next-line crocova/no-hardcoded-text -- Decorative emoji */
                  <span className={cn("absolute -right-1 -bottom-1", sparkleSize)}>&#128070;</span>
                )}
              </div>
              <span className={cn("truncate text-gray-500", nameClass)}>
                {person.name.split(" ")[0]}
              </span>
            </div>
          ))}
        </div>
        <p className={cn("mt-2 text-center text-gray-400", hintClass)}>
          {t("interviewerPools.selectionModes.MANUAL_HINT")}
        </p>
      </div>
    )
  }

  // Random
  return (
    <div className={cn(containerHeight, "flex flex-col items-center justify-center")}>
      <div className={cn("flex items-center justify-center", containerGap)}>
        {PREVIEW_INTERVIEWERS.map((person, idx) => (
          <div key={person.name} className="flex flex-col items-center gap-1">
            <div className="relative">
              <PreviewAvatar
                person={person}
                isActive={isActive && idx === activeIndex}
                size={avatarSize}
                activeRingColor="ring-amber-300"
              />
              {isActive && idx === activeIndex && (
                <span className={cn("absolute -top-1 -right-1", sparkleSize)}>&#10024;</span>
              )}
            </div>
            <span className={cn("truncate text-gray-500", nameClass)}>
              {person.name.split(" ")[0]}
            </span>
          </div>
        ))}
      </div>
      <p className={cn("mt-2 text-center text-gray-400", hintClass)}>
        {t("interviewerPools.selectionModes.RANDOM_HINT")}
      </p>
    </div>
  )
}

// Selection mode picker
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
      <Label className="text-sm font-medium text-gray-700">
        {t("interviewerPools.selectionMode")}
      </Label>

      <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-1">
        {SELECTION_MODES.map((mode) => (
          <Button
            key={mode.value}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => !disabled && onChange(mode.value)}
            disabled={disabled}
            className={cn(
              "flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-all",
              value === mode.value
                ? "bg-white text-purple-700 shadow-sm"
                : "text-gray-600 hover:text-gray-900",
              disabled && "cursor-not-allowed opacity-50"
            )}
          >
            {t(`interviewerPools.selectionModes.${mode.value}`)}
          </Button>
        ))}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <p className="mb-3 text-xs text-gray-500">
          {t(`interviewerPools.selectionModes.${value}_DESC`)}
        </p>
        <div className="rounded-lg bg-gray-50 p-4">
          <MiniModePreview mode={value} isActive={true} size="lg" />
        </div>
      </div>
    </div>
  )
}

interface PoolEditCardProps {
  readonly formState: InterviewerPoolFormState
  readonly onFieldChange: (field: keyof InterviewerPoolFormState, value: string) => void
  readonly isSaving?: boolean
  readonly className?: string
}

export function PoolEditCard({
  formState,
  onFieldChange,
  isSaving = false,
  className,
}: PoolEditCardProps) {
  const t = useTranslations()

  return (
    <CardContainer
      padding="lg"
      shadow="sm"
      className={cn("border-purple-100 bg-purple-50/30", className)}
    >
      {/* Edit Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
          <EditIcon size="sm" className="text-purple-600" />
        </div>
        <Heading level={2} size="md" className="text-gray-900">
          {t("interviewerPools.edit")}
        </Heading>
      </div>

      {/* Form Fields */}
      <Form spacing="md">
        <FormField label={t("interviewerPools.name")} required>
          <Input
            type="text"
            value={formState.name}
            onChange={(e) => onFieldChange("name", e.target.value)}
            placeholder={t("interviewerPools.namePlaceholder")}
            disabled={isSaving}
          />
        </FormField>

        <FormField label={t("interviewerPools.description")}>
          <Textarea
            value={formState.description}
            onChange={(e) => onFieldChange("description", e.target.value)}
            placeholder={t("interviewerPools.descriptionPlaceholder")}
            className="min-h-[80px]"
            disabled={isSaving}
          />
        </FormField>

        <SelectionModeSelector
          value={formState.selectionMode}
          onChange={(mode) => onFieldChange("selectionMode", mode)}
          disabled={isSaving}
        />
      </Form>
    </CardContainer>
  )
}
