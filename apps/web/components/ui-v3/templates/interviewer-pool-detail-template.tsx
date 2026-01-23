"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  CalendarInterview,
  CreateAvailabilityDto,
  InterviewerPoolFormState,
  InterviewerPoolMemberWithUserDto,
  InterviewerPoolWithMembersDto,
  MemberAvailabilityDto,
  PoolSelectionMode,
  UpdatePoolMemberDto,
  UserSummaryDto,
} from "@/types/interview-template"
import { getWorkloadColor, getWorkloadPercentage } from "@/types/interview-template"
import type { TimezoneDto } from "@/types/timezone"

import { Avatar } from "../atoms/avatar"
import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  EditIcon,
  InterviewersIcon,
  PlusIcon,
  SettingsIcon,
  TrashIcon,
} from "../atoms/icons"
import { Image } from "../atoms/image"
import { Input } from "../atoms/input"
import { CardContainer } from "../molecules/card-container"
import { EmptyState } from "../molecules/empty-state"
import { FormField } from "../molecules/form-field"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { PageHeader } from "../molecules/page-header"
import { PoolMemberSelector } from "../molecules/pool-member-selector"
import { CalendarCompact } from "../organisms/interview-calendar/calendar-compact"
import { getInterviewerColor } from "../organisms/interview-calendar/constants"
import { AvailabilityEditor } from "../organisms/interviewer-availability"
import { PoolEditCard } from "../organisms/pool-edit-card"
import { PoolStatsRow } from "../organisms/pool-stats-card"

// Helper function to get timezone abbreviation (e.g., "America/New_York" → "EST")
function getTimezoneAbbr(timezone: string): string {
  try {
    const formatter = new Intl.DateTimeFormat("en", {
      timeZone: timezone,
      timeZoneName: "short",
    })
    const parts = formatter.formatToParts(new Date())
    const tzPart = parts.find((p) => p.type === "timeZoneName")
    return tzPart?.value || timezone.split("/").pop()?.replace(/_/g, " ") || timezone
  } catch {
    return timezone.split("/").pop()?.replace(/_/g, " ") || timezone
  }
}

// Selection mode options - reserved for future edit functionality
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _SELECTION_MODES: { value: PoolSelectionMode; labelKey: string; descKey: string }[] = [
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

// Animation preview for selection modes (supports small and large sizes)
// Reserved for future edit functionality when selection mode selector is added
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function MiniModePreview({
  mode,
  isActive,
  size = "sm",
}: {
  readonly mode: PoolSelectionMode
  readonly isActive: boolean
  readonly size?: "sm" | "lg"
}) {
  const [activeIndex, setActiveIndex] = useState(2) // Start on last avatar
  const t = useTranslations()
  const isLarge = size === "lg"

  // Size-based styling
  const avatarSize = isLarge ? "lg" : "sm"
  const containerGap = isLarge ? "gap-6" : "gap-3"
  const nameClass = isLarge ? "text-sm max-w-[70px]" : "text-[10px] max-w-[50px]"
  const hintClass = isLarge ? "text-xs" : "text-[10px]"
  const containerHeight = isLarge ? "h-[160px]" : "h-[100px]" // Fixed height for all modes
  const workloadBarSize = isLarge ? "h-10 w-10" : "h-6 w-6"
  const workloadBarMargin = isLarge ? "mb-4" : "mb-2" // Account for scale-110 + ring on active avatar
  const sparkleSize = isLarge ? "text-lg" : "text-xs"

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

  // Take Turns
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

  // Least Busy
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

  // Manual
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
                {/* Cursor pointer on middle avatar */}
                {idx === 1 && (
                  // eslint-disable-next-line crocova/no-hardcoded-text -- Decorative emoji
                  <span className={cn("absolute -right-1 -bottom-1", sparkleSize)}>👆</span>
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
                <span className={cn("absolute -top-1 -right-1", sparkleSize)}>✨</span>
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

// Stats row with skeleton values - shows full structure, only values are skeletons
interface PoolStatsRowWithSkeletonProps {
  readonly isLoading: boolean
  readonly pool: InterviewerPoolWithMembersDto | null
}

interface StatCardProps {
  readonly icon: React.ReactNode
  readonly value: number | undefined
  readonly label: string
  readonly color: "purple" | "green" | "blue"
  readonly isLoading: boolean
}

const colorClasses = {
  purple: "from-purple-50 to-purple-100/50 text-purple-600",
  green: "from-green-50 to-green-100/50 text-green-600",
  blue: "from-blue-50 to-blue-100/50 text-blue-600",
}

const iconColorClasses = {
  purple: "text-purple-500",
  green: "text-green-500",
  blue: "text-blue-500",
}

function StatCard({ icon, value, label, color, isLoading }: StatCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-sm bg-gradient-to-br p-3 transition-all duration-200 hover:scale-105",
        colorClasses[color]
      )}
    >
      <div className={cn("mb-0.5", iconColorClasses[color])}>{icon}</div>
      {isLoading || value === undefined ? (
        <SkeletonBox className="my-0.5 h-6 w-8 rounded" />
      ) : (
        <span className="text-xl font-bold">{value}</span>
      )}
      <span className="text-[10px] font-medium opacity-70">{label}</span>
    </div>
  )
}

function PoolStatsRowWithSkeleton({ isLoading, pool }: PoolStatsRowWithSkeletonProps) {
  const t = useTranslations()

  return (
    <div className="grid grid-cols-3 gap-2">
      <StatCard
        icon={<InterviewersIcon size="xs" />}
        value={pool?.memberCount}
        label={t("interviewerPools.stats.members")}
        color="purple"
        isLoading={isLoading}
      />
      <StatCard
        icon={<CheckIcon size="xs" />}
        value={pool?.availableMemberCount}
        label={t("interviewerPools.stats.active")}
        color="green"
        isLoading={isLoading}
      />
      <StatCard
        icon={<CalendarIcon size="xs" />}
        value={pool?.scheduledThisWeek}
        label={t("interviewerPools.stats.scheduled")}
        color="blue"
        isLoading={isLoading}
      />
    </div>
  )
}

// Member row skeleton for loading state
function MemberRowSkeleton() {
  return (
    <div className="flex items-center gap-3 border-b border-gray-100 py-3 last:border-0">
      <SkeletonBox className="h-3 w-3 rounded-full" />
      <SkeletonBox className="h-8 w-8 rounded-full" />
      <div className="min-w-0 flex-1 space-y-1">
        <SkeletonBox className="h-4 w-32" />
        <SkeletonBox className="h-3 w-24" />
      </div>
      <SkeletonBox className="h-4 w-28" />
      <SkeletonBox className="h-6 w-6 rounded" />
    </div>
  )
}

// Helper component for stats section (view mode) - always shows structure
interface StatsSectionProps {
  readonly isLoading: boolean
  readonly pool: InterviewerPoolWithMembersDto | null
}

function StatsSection({ isLoading, pool }: StatsSectionProps) {
  // When data is available, use the real PoolStatsRow
  // When loading, show the skeleton version with structure visible
  if (!isLoading && pool) {
    return <PoolStatsRow pool={pool} />
  }
  return <PoolStatsRowWithSkeleton isLoading={isLoading} pool={pool} />
}

// Helper component for members list content (view mode)
interface MembersListContentProps {
  readonly isLoading: boolean
  readonly pool: InterviewerPoolWithMembersDto | null
  readonly selectedMemberIds: string[]
  readonly onToggleMember: (userId: string) => void
  readonly onOpenMemberSettings: (member: InterviewerPoolMemberWithUserDto) => void
}

function MembersListContent({
  isLoading,
  pool,
  selectedMemberIds,
  onToggleMember,
  onOpenMemberSettings,
}: MembersListContentProps) {
  const t = useTranslations()

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto">
        <MemberRowSkeleton />
        <MemberRowSkeleton />
        <MemberRowSkeleton />
        <MemberRowSkeleton />
      </div>
    )
  }

  if (!pool || pool.members.length === 0) {
    return (
      <EmptyState
        icon={<InterviewersIcon size="lg" />}
        title={t("interviewerPools.noMembers")}
        description={t("interviewerPools.noMembersDescriptionView")}
      />
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {pool.members.map((member, index) => (
        <CompactMemberRow
          key={member.id}
          member={member}
          colorIndex={index}
          isSelected={selectedMemberIds.includes(member.userId)}
          onToggle={() => onToggleMember(member.userId)}
          onOpenSettings={() => onOpenMemberSettings(member)}
        />
      ))}
    </div>
  )
}

// Compact member row for sidebar (view mode) - clickable for calendar filtering
interface CompactMemberRowProps {
  readonly member: InterviewerPoolMemberWithUserDto
  readonly colorIndex: number
  readonly isSelected: boolean
  readonly onToggle: () => void
  readonly onOpenSettings: () => void
}

function CompactMemberRow({
  member,
  colorIndex,
  isSelected,
  onToggle,
  onOpenSettings,
}: CompactMemberRowProps) {
  const t = useTranslations()
  const percentage = getWorkloadPercentage(member.currentWeekLoad, member.maxInterviewsPerWeek)
  const workloadColor = getWorkloadColor(percentage)
  const interviewerColor = getInterviewerColor(colorIndex)

  const barColorClasses = {
    green: "bg-green-500",
    yellow: "bg-yellow-500",
    red: "bg-red-500",
  }

  return (
    <div
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-3 border-b border-gray-100 py-3 last:border-0",
        "cursor-pointer text-left transition-all duration-200 hover:bg-gray-50",
        !isSelected && "opacity-50"
      )}
    >
      {/* Color indicator dot - matches calendar event color */}
      <div
        className={cn(
          "h-3 w-3 shrink-0 rounded-full border-2 transition-colors",
          isSelected
            ? cn(interviewerColor.dot, "border-transparent")
            : "border-gray-300 bg-transparent"
        )}
      />

      {/* Avatar */}
      <Avatar
        src={member.user.image}
        fallback={member.user.name?.[0] || member.user.email[0]}
        size="sm"
        className="shrink-0"
      />

      {/* Name, Status, and Timezone */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-medium text-gray-900">
            {member.user.name || member.user.email}
          </span>
          {!member.isAvailable && (
            <Badge variant="warning" size="sm">
              {t("common.inactive")}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          {member.user.title && <span className="truncate">{member.user.title}</span>}
          {member.user.timezone && (
            <span className="shrink-0 text-gray-400">
              ({getTimezoneAbbr(member.user.timezone)})
            </span>
          )}
        </div>
      </div>

      {/* Weekly Interviews Indicator */}
      <div className="w-28 shrink-0">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className={cn("h-full transition-all", barColorClasses[workloadColor])}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="mt-1 text-left text-[10px] text-gray-500">
          <span className="font-medium tabular-nums">
            {member.currentWeekLoad}/{member.maxInterviewsPerWeek}
          </span>
          <span className="text-gray-400"> {t("interviewerPools.stats.weeklyInterviews")}</span>
        </div>
      </div>

      {/* Settings Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation()
          onOpenSettings()
        }}
        className="shrink-0 rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
        title={t("common.settings")}
      >
        <SettingsIcon size="sm" />
      </Button>
    </div>
  )
}

// Workload bar component
function WorkloadBar({ current, max }: { readonly current: number; readonly max: number }) {
  const percentage = getWorkloadPercentage(current, max)
  const color = getWorkloadColor(percentage)

  const colorClasses = {
    green: "bg-green-500",
    yellow: "bg-yellow-500",
    red: "bg-red-500",
  }

  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-20 overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-full ${colorClasses[color]} transition-all`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="w-10 text-right text-sm text-gray-600">
        {current}/{max}
      </span>
    </div>
  )
}

// Member row component
function MemberRow({
  member,
  onToggleAvailability: _onToggleAvailability,
  onOpenSettings,
  onRemove,
  showActions = true,
}: {
  readonly member: InterviewerPoolMemberWithUserDto
  readonly onToggleAvailability: () => void
  readonly onOpenSettings: () => void
  readonly onRemove: () => void
  readonly showActions?: boolean
}) {
  const t = useTranslations()

  return (
    <div className="flex items-center justify-between border-b border-gray-100 py-4 last:border-0">
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <Avatar
          src={member.user.image}
          fallback={member.user.name?.[0] || member.user.email[0]}
          size="md"
        />

        {/* Name, Title, and Timezone */}
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">
              {member.user.name || member.user.email}
            </span>
            {!member.isAvailable && (
              <Badge variant="warning" size="sm">
                {t("common.inactive")}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            {member.user.title && <span>{member.user.title}</span>}
            {member.user.title && member.user.timezone && <span>•</span>}
            {member.user.timezone && (
              <span className="flex items-center gap-1">
                <ClockIcon size="xs" className="text-gray-400" />
                {getTimezoneAbbr(member.user.timezone)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Workload */}
        <div className="hidden w-32 shrink-0 sm:block">
          <p className="mb-1 text-xs text-gray-500">{t("interviewerPools.workload")}</p>
          <WorkloadBar current={member.currentWeekLoad} max={member.maxInterviewsPerWeek} />
        </div>

        {/* Expertise Tags - Always render container with fixed width */}
        <div className="hidden w-44 shrink-0 lg:flex lg:flex-wrap lg:gap-1">
          {member.interviewTypes?.slice(0, 2).map((type) => (
            <span key={type} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
              {type}
            </span>
          ))}
          {member.interviewTypes && member.interviewTypes.length > 2 && (
            <span className="text-xs text-gray-400">+{member.interviewTypes.length - 2}</span>
          )}
        </div>

        {/* Actions - Only visible in edit mode */}
        {showActions && (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onOpenSettings}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              title={t("interviewerPools.memberSettings")}
            >
              <SettingsIcon size="sm" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
              title={t("interviewerPools.removeMember")}
            >
              <TrashIcon size="sm" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

interface InterviewerPoolDetailTemplateProps {
  // Data
  readonly pool: InterviewerPoolWithMembersDto | null
  readonly formState: InterviewerPoolFormState
  readonly interviews?: CalendarInterview[]

  // State
  readonly isLoading: boolean
  readonly isSaving: boolean
  readonly isDirty: boolean
  readonly isEditMode: boolean

  // Member modals
  readonly showAddMembersModal: boolean
  readonly memberToEdit: InterviewerPoolMemberWithUserDto | null
  readonly memberToRemove: InterviewerPoolMemberWithUserDto | null
  readonly memberSettings: UpdatePoolMemberDto

  // Availability modal (optional - for testing)
  readonly showAvailabilityModal?: boolean
  readonly memberAvailability?: MemberAvailabilityDto | null
  readonly isLoadingAvailability?: boolean
  readonly isSavingAvailability?: boolean

  // Handlers
  readonly onFieldChange: (field: keyof InterviewerPoolFormState, value: string) => void
  readonly onSave: () => void
  readonly onCancel: () => void
  readonly onEnterEditMode: () => void
  readonly onExitEditMode: () => void

  // Add members modal
  readonly availableMembers?: UserSummaryDto[]
  readonly isAddingMembers?: boolean
  readonly onOpenAddMembers: () => void
  readonly onCloseAddMembers: () => void
  readonly onAddMembers?: (memberIds: string[]) => Promise<void>
  readonly onToggleMemberAvailability: (member: InterviewerPoolMemberWithUserDto) => void
  readonly onOpenMemberSettings: (member: InterviewerPoolMemberWithUserDto) => void
  readonly onCloseMemberSettings: () => void
  readonly onMemberSettingChange: (
    field: keyof UpdatePoolMemberDto,
    value: number | boolean
  ) => void
  readonly onSaveMemberSettings: () => void
  readonly onRemoveMember: (member: InterviewerPoolMemberWithUserDto) => void
  readonly onConfirmRemoveMember: () => void
  readonly onCancelRemoveMember: () => void

  // Availability handlers (optional - for testing)
  readonly onOpenAvailability?: (member: InterviewerPoolMemberWithUserDto) => void
  readonly onCloseAvailability?: () => void
  readonly onSaveAvailability?: (data: CreateAvailabilityDto) => Promise<void>
  readonly onAddBlockedTime?: (startTime: string, endTime: string, reason?: string) => Promise<void>
  readonly onRemoveBlockedTime?: (id: string) => Promise<void>

  // Interview actions
  readonly onRescheduleInterview?: (interview: CalendarInterview) => void

  /** User's timezone from their profile - passed to AvailabilityEditor for defaults */
  readonly userTimezone?: TimezoneDto | null
}

export function InterviewerPoolDetailTemplate({
  pool,
  formState,
  interviews = [],
  isLoading,
  isSaving,
  isDirty,
  isEditMode,
  showAddMembersModal,
  memberToEdit,
  memberToRemove,
  memberSettings,
  // Availability props
  showAvailabilityModal,
  memberAvailability,
  isLoadingAvailability,
  isSavingAvailability,
  onFieldChange,
  onSave,
  onCancel,
  onEnterEditMode,
  onExitEditMode,
  availableMembers = [],
  isAddingMembers,
  onOpenAddMembers,
  onCloseAddMembers,
  onAddMembers,
  onToggleMemberAvailability,
  onOpenMemberSettings,
  onCloseMemberSettings,
  onMemberSettingChange,
  onSaveMemberSettings,
  onRemoveMember,
  onConfirmRemoveMember,
  onCancelRemoveMember,
  // Availability handlers
  onOpenAvailability: _onOpenAvailability,
  onCloseAvailability,
  onSaveAvailability,
  onAddBlockedTime,
  onRemoveBlockedTime,
  // Interview actions
  onRescheduleInterview,
  userTimezone,
}: InterviewerPoolDetailTemplateProps) {
  const t = useTranslations()

  // Generate mock interviews based on pool members if none provided
  // Use real interviews data directly (no more mock fallback)
  const calendarInterviews = interviews

  // Selected member IDs for calendar filtering (all selected by default)
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([])

  // Selected member IDs for the add members modal
  const [addMemberIds, setAddMemberIds] = useState<string[]>([])

  // Reset add member selection when modal opens/closes
  useEffect(() => {
    if (!showAddMembersModal) {
      setAddMemberIds([])
    }
  }, [showAddMembersModal])

  // Initialize with all members selected when pool loads
  useEffect(() => {
    if (pool?.members) {
      setSelectedMemberIds(pool.members.map((m) => m.userId))
    }
  }, [pool?.members])

  // Toggle member selection
  const handleToggleMember = useCallback((userId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    )
  }, [])

  // Select all members
  const handleSelectAll = useCallback(() => {
    setSelectedMemberIds(pool?.members.map((m) => m.userId) ?? [])
  }, [pool?.members])

  // Deselect all members
  const handleDeselectAll = useCallback(() => {
    setSelectedMemberIds([])
  }, [])

  // Filter available members to exclude already-added pool members
  const filteredAvailableMembers = useMemo(() => {
    const existingUserIds = new Set(pool?.members.map((m) => m.userId) ?? [])
    return availableMembers.filter((m) => !existingUserIds.has(m.id))
  }, [availableMembers, pool?.members])

  // Handle adding members
  const handleAddMembersSubmit = useCallback(async () => {
    if (onAddMembers && addMemberIds.length > 0) {
      await onAddMembers(addMemberIds)
    }
  }, [onAddMembers, addMemberIds])

  // Not found state (only after loading completes)
  if (!pool && !isLoading) {
    return (
      <div className="p-8">
        <EmptyState
          icon={<InterviewersIcon size="lg" />}
          title={t("common.notFound")}
          description={t("interviewerPools.notifications.fetchFailed")}
          action={{ label: t("common.back"), onClick: onCancel }}
        />
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header - use generic title during loading, real name when loaded */}
      <PageHeader
        title={pool?.name ?? t("interviewerPools.title")}
        subtitle={
          isEditMode ? t("interviewerPools.editSubtitle") : t("interviewerPools.viewSubtitle")
        }
        actions={
          isEditMode ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={onExitEditMode} disabled={isSaving}>
                {t("common.cancel")}
              </Button>
              <Button onClick={onSave} disabled={isSaving || !isDirty}>
                {isSaving ? t("interviewerPools.saving") : t("common.save")}
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={onEnterEditMode} disabled={isLoading}>
              <EditIcon size="sm" className="mr-2" />
              {t("common.edit")}
            </Button>
          )
        }
      />

      {/* Main Content - always visible, structure shown immediately */}
      <div className="mt-6 space-y-6">
        {/* View Mode: Two-Column Layout */}
        {!isEditMode && (
          <div className="grid h-[calc(100vh-220px)] gap-8 lg:grid-cols-3">
            {/* Left Column - Stats + Members (merged card, fixed height) */}
            <div className="flex h-full min-h-0 flex-col lg:col-span-1">
              <div className="flex h-full flex-col rounded-sm border border-gray-200 bg-white shadow-sm">
                {/* Stats Section - fixed height */}
                <div className="shrink-0 p-4">
                  <StatsSection isLoading={isLoading} pool={pool} />
                </div>

                {/* Divider */}
                <div className="mx-4 border-t border-gray-200" />

                {/* Members Section - grows to fill */}
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
                  <div className="mb-3 flex shrink-0 items-center justify-between">
                    <Heading level={3} size="sm">
                      {t("interviewerPools.members")}{" "}
                    </Heading>

                    {/* Quick toggle buttons - always visible, disabled during loading */}
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSelectAll}
                        disabled={isLoading}
                        className={cn(
                          "rounded px-2 py-0.5 text-xs transition-colors",
                          !isLoading && pool && selectedMemberIds.length === pool.members.length
                            ? "bg-primary/20 text-primary font-medium"
                            : "text-gray-400 hover:text-gray-600"
                        )}
                      >
                        {t("common.all")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleDeselectAll}
                        disabled={isLoading}
                        className={cn(
                          "rounded px-2 py-0.5 text-xs transition-colors",
                          !isLoading && selectedMemberIds.length === 0
                            ? "bg-gray-200 font-medium text-gray-600"
                            : "text-gray-400 hover:text-gray-600"
                        )}
                      >
                        {t("common.none")}
                      </Button>
                    </div>
                  </div>

                  <MembersListContent
                    isLoading={isLoading}
                    pool={pool}
                    selectedMemberIds={selectedMemberIds}
                    onToggleMember={handleToggleMember}
                    onOpenMemberSettings={onOpenMemberSettings}
                  />
                </div>
              </div>
            </div>

            {/* Right Column - Calendar (scrollable within fixed height) */}
            <div className="h-full min-h-0 overflow-hidden lg:col-span-2">
              <CalendarCompact
                interviews={calendarInterviews}
                selectedInterviewerIds={selectedMemberIds}
                defaultView="week"
                className="h-full"
                onEditInterview={(interview) => console.log("Edit interview:", interview.id)}
                onDeleteInterview={(interview) => console.log("Delete interview:", interview.id)}
                onRescheduleInterview={onRescheduleInterview}
              />
            </div>
          </div>
        )}

        {/* Edit Mode: Edit Card + Members (with actions) - NO Calendar */}
        {isEditMode && pool && (
          <div className="space-y-6">
            {/* Edit Card */}
            <PoolEditCard formState={formState} onFieldChange={onFieldChange} isSaving={isSaving} />

            {/* Members List (with actions) */}
            <CardContainer padding="lg" shadow="sm">
              <div className="mb-4 flex items-center justify-between">
                <Heading level={3} size="sm">
                  {t("interviewerPools.members")} ({pool.members.length})
                </Heading>
                <Button onClick={onOpenAddMembers} size="sm">
                  <PlusIcon size="sm" className="mr-1" />
                  {t("interviewerPools.addMembers")}
                </Button>
              </div>

              {pool.members.length === 0 ? (
                <EmptyState
                  icon={<InterviewersIcon size="lg" />}
                  title={t("interviewerPools.noMembers")}
                  description={t("interviewerPools.noMembersDescription")}
                  action={{ label: t("interviewerPools.addMembers"), onClick: onOpenAddMembers }}
                />
              ) : (
                <div>
                  {pool.members.map((member) => (
                    <MemberRow
                      key={member.id}
                      member={member}
                      onToggleAvailability={() => onToggleMemberAvailability(member)}
                      onOpenSettings={() => onOpenMemberSettings(member)}
                      onRemove={() => onRemoveMember(member)}
                      showActions={true}
                    />
                  ))}
                </div>
              )}
            </CardContainer>
          </div>
        )}
      </div>

      {/* Add Members Modal */}
      <Modal
        isOpen={showAddMembersModal}
        onClose={onCloseAddMembers}
        title={t("interviewerPools.addMembers")}
        size="md"
      >
        <div className="py-4">
          <p className="mb-4 text-gray-600">{t("interviewerPools.addMembersSubtitle")}</p>
          {filteredAvailableMembers.length === 0 ? (
            <p className="text-sm text-gray-500">{t("interviewerPools.allMembersAdded")}</p>
          ) : (
            <PoolMemberSelector
              members={filteredAvailableMembers}
              selectedIds={addMemberIds}
              onChange={setAddMemberIds}
              disabled={isAddingMembers}
            />
          )}
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={onCloseAddMembers} disabled={isAddingMembers}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleAddMembersSubmit}
            disabled={addMemberIds.length === 0 || isAddingMembers}
          >
            {isAddingMembers ? t("common.saving") : t("interviewerPools.addMembers")}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Member Settings Modal */}
      <Modal
        isOpen={!!memberToEdit}
        onClose={onCloseMemberSettings}
        title={t("interviewerPools.memberSettings")}
        size="sm"
      >
        {memberToEdit && (
          <>
            <div className="py-4">
              <div className="mb-4 flex items-center gap-3">
                <Avatar
                  src={memberToEdit.user.image}
                  fallback={memberToEdit.user.name?.[0] || memberToEdit.user.email[0]}
                  size="md"
                />
                <div>
                  <p className="font-medium text-gray-900">
                    {memberToEdit.user.name || memberToEdit.user.email}
                  </p>
                  {memberToEdit.user.title && (
                    <p className="text-sm text-gray-500">{memberToEdit.user.title}</p>
                  )}
                </div>
              </div>

              <p className="font-secondary mb-4 text-xs text-gray-500">
                {t("interviewerPools.memberSettingsPoolNote")}
              </p>

              <Form spacing="md">
                <FormField
                  label={t("interviewerPools.maxPerDay")}
                  hint={t("interviewerPools.maxPerDayHint")}
                >
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={memberSettings.maxInterviewsPerDay || memberToEdit.maxInterviewsPerDay}
                    onChange={(e) =>
                      onMemberSettingChange("maxInterviewsPerDay", parseInt(e.target.value) || 3)
                    }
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
                    value={memberSettings.maxInterviewsPerWeek || memberToEdit.maxInterviewsPerWeek}
                    onChange={(e) =>
                      onMemberSettingChange("maxInterviewsPerWeek", parseInt(e.target.value) || 10)
                    }
                  />
                </FormField>
              </Form>
            </div>
            <ModalFooter>
              <Button variant="outline" onClick={onCloseMemberSettings}>
                {t("common.cancel")}
              </Button>
              <Button onClick={onSaveMemberSettings}>{t("common.save")}</Button>
            </ModalFooter>
          </>
        )}
      </Modal>

      {/* Remove Member Modal */}
      <Modal
        isOpen={!!memberToRemove}
        onClose={onCancelRemoveMember}
        title={t("interviewerPools.removeMember")}
        size="sm"
      >
        <div className="py-4">
          <p className="text-gray-600">
            {t("interviewerPools.removeMemberConfirm", {
              name: memberToRemove?.user.name || memberToRemove?.user.email || "",
            })}
          </p>
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={onCancelRemoveMember}>
            {t("common.cancel")}
          </Button>
          <Button onClick={onConfirmRemoveMember} className="bg-red-600 hover:bg-red-700">
            {t("interviewerPools.removeMember")}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Availability Editor Modal */}
      {onCloseAvailability && onSaveAvailability && onAddBlockedTime && onRemoveBlockedTime && (
        <Modal
          isOpen={!!showAvailabilityModal}
          onClose={onCloseAvailability}
          title={t("availability.title")}
          size="2xl"
        >
          <AvailabilityEditor
            memberAvailability={memberAvailability}
            isLoading={isLoadingAvailability}
            isSaving={isSavingAvailability}
            onSave={onSaveAvailability}
            onAddBlockedTime={onAddBlockedTime}
            onRemoveBlockedTime={onRemoveBlockedTime}
            userTimezone={userTimezone}
          />
        </Modal>
      )}
    </div>
  )
}
