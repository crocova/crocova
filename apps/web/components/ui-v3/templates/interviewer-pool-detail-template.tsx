"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { addDays, setHours, setMinutes, startOfWeek } from "date-fns"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  CalendarInterview,
  InterviewerPoolFormState,
  InterviewerPoolMemberWithUserDto,
  InterviewerPoolWithMembersDto,
  PoolSelectionMode,
  UpdatePoolMemberDto,
} from "@/types/interview-template"
import { getWorkloadColor, getWorkloadPercentage } from "@/types/interview-template"

import { Avatar } from "../atoms/avatar"
import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Checkbox } from "../atoms/checkbox"
import { Form } from "../atoms/form"
import { Heading } from "../atoms/heading"
import {
  ChevronLeftIcon,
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
import { CalendarCompact } from "../organisms/interview-calendar/calendar-compact"
import { getInterviewerColor } from "../organisms/interview-calendar/constants"
import { PoolEditCard } from "../organisms/pool-edit-card"
import { PoolStatsRow } from "../organisms/pool-stats-card"

// Static mock interview schedule per member (deterministic, no randomness)
// Each member gets fixed interviews at specific times to ensure consistency
// Spread across 24 hours for global remote team (we work 24/7!)
/* eslint-disable crocova/no-hardcoded-text -- Mock data for demo/development */
const MOCK_INTERVIEW_SCHEDULE: Array<{
  dayOffset: number // 0=Mon, 1=Tue, etc.
  hour: number
  minute: number
  title: string
  applicant: string
  applicantEmail: string
  format: "VIDEO_CALL" | "IN_PERSON" | "PHONE"
  description: string
  meetingCode: string
  interviewType: string
  jobPosition: string
}> = [
  // Morning slots (early - APAC/Asia friendly)
  {
    dayOffset: 0,
    hour: 6,
    minute: 0,
    title: "Technical Screen",
    applicant: "Alex Johnson",
    applicantEmail: "alex.johnson@email.com",
    format: "VIDEO_CALL",
    description:
      "Initial technical assessment to evaluate coding fundamentals, problem-solving approach, and communication skills. Focus on data structures and algorithms.",
    meetingCode: "abc-defg-hij",
    interviewType: "Technical Interview",
    jobPosition: "Senior Software Engineer",
  },
  {
    dayOffset: 1,
    hour: 7,
    minute: 30,
    title: "System Design",
    applicant: "Yuki Tanaka",
    applicantEmail: "yuki.tanaka@email.com",
    format: "VIDEO_CALL",
    description:
      "System design discussion covering scalability, distributed systems, and architectural decision-making. Candidate will design a real-world system.",
    meetingCode: "klm-nopq-rst",
    interviewType: "System Design",
    jobPosition: "Staff Engineer",
  },
  // Standard business hours
  {
    dayOffset: 3,
    hour: 10,
    minute: 0,
    title: "Behavioral Interview",
    applicant: "Jordan Brown",
    applicantEmail: "jordan.brown@email.com",
    format: "VIDEO_CALL",
    description:
      "Behavioral interview using STAR method. Focus on leadership, conflict resolution, and collaboration experiences.",
    meetingCode: "uvw-xyza-bcd",
    interviewType: "Behavioral",
    jobPosition: "Engineering Manager",
  },
  {
    dayOffset: 0,
    hour: 14,
    minute: 0,
    title: "Coding Challenge",
    applicant: "Taylor Davis",
    applicantEmail: "taylor.davis@email.com",
    format: "VIDEO_CALL",
    description:
      "Live coding session with pair programming. Candidate will solve 2-3 problems while explaining their thought process.",
    meetingCode: "efg-hijk-lmn",
    interviewType: "Technical Interview",
    jobPosition: "Frontend Engineer",
  },
  {
    dayOffset: 2,
    hour: 11,
    minute: 0,
    title: "Culture Fit",
    applicant: "Morgan Miller",
    applicantEmail: "morgan.miller@email.com",
    format: "VIDEO_CALL",
    description:
      "Discussion about work style, team dynamics, and alignment with company values. Informal conversation about career goals.",
    meetingCode: "opq-rstu-vwx",
    interviewType: "Culture Fit",
    jobPosition: "Product Designer",
  },
  {
    dayOffset: 4,
    hour: 15,
    minute: 0,
    title: "Team Match",
    applicant: "Casey Wilson",
    applicantEmail: "casey.wilson@email.com",
    format: "VIDEO_CALL",
    description:
      "Meet potential team members. Discuss current projects, tech stack, and team culture. Two-way evaluation.",
    meetingCode: "yza-bcde-fgh",
    interviewType: "Team Interview",
    jobPosition: "Backend Engineer",
  },
  // Late afternoon/evening (Americas friendly)
  {
    dayOffset: 1,
    hour: 17,
    minute: 30,
    title: "Final Round",
    applicant: "Riley Moore",
    applicantEmail: "riley.moore@email.com",
    format: "VIDEO_CALL",
    description:
      "Final interview with senior leadership. Discussion about long-term career trajectory and strategic fit.",
    meetingCode: "ijk-lmno-pqr",
    interviewType: "Executive Interview",
    jobPosition: "VP of Engineering",
  },
  {
    dayOffset: 2,
    hour: 19,
    minute: 0,
    title: "Manager Interview",
    applicant: "Avery Taylor",
    applicantEmail: "avery.taylor@email.com",
    format: "VIDEO_CALL",
    description:
      "One-on-one with hiring manager. Deep dive into role expectations, growth opportunities, and team structure.",
    meetingCode: "stu-vwxy-zab",
    interviewType: "Hiring Manager",
    jobPosition: "DevOps Engineer",
  },
  // Evening/Night slots (LATAM/late US friendly)
  {
    dayOffset: 3,
    hour: 21,
    minute: 0,
    title: "Technical Deep Dive",
    applicant: "Quinn Parker",
    applicantEmail: "quinn.parker@email.com",
    format: "VIDEO_CALL",
    description:
      "Advanced technical discussion on specialized topics. May include code review or architecture critique.",
    meetingCode: "cde-fghi-jkl",
    interviewType: "Technical Deep Dive",
    jobPosition: "Platform Engineer",
  },
  {
    dayOffset: 0,
    hour: 20,
    minute: 30,
    title: "Portfolio Review",
    applicant: "Drew Martinez",
    applicantEmail: "drew.martinez@email.com",
    format: "VIDEO_CALL",
    description:
      "Review of candidate's past projects and contributions. Discussion of design decisions and technical trade-offs.",
    meetingCode: "mno-pqrs-tuv",
    interviewType: "Portfolio Review",
    jobPosition: "UX Designer",
  },
  // Early morning (APAC overlap)
  {
    dayOffset: 4,
    hour: 5,
    minute: 0,
    title: "Problem Solving",
    applicant: "Jamie Lee",
    applicantEmail: "jamie.lee@email.com",
    format: "VIDEO_CALL",
    description:
      "Collaborative problem-solving session. Focus on analytical thinking and approach to ambiguous challenges.",
    meetingCode: "wxy-zabc-def",
    interviewType: "Problem Solving",
    jobPosition: "Data Engineer",
  },
  {
    dayOffset: 2,
    hour: 8,
    minute: 30,
    title: "Architecture Review",
    applicant: "Blake Thompson",
    applicantEmail: "blake.thompson@email.com",
    format: "VIDEO_CALL",
    description:
      "Review of system architecture decisions. Discussion of microservices, APIs, and infrastructure choices.",
    meetingCode: "ghi-jklm-nop",
    interviewType: "Architecture Review",
    jobPosition: "Solutions Architect",
  },
]
/* eslint-enable crocova/no-hardcoded-text */

// Generate STATIC mock interviews based on pool members (deterministic - no Math.random!)
function generateMockInterviews(members: InterviewerPoolMemberWithUserDto[]): CalendarInterview[] {
  if (members.length === 0) return []

  const interviews: CalendarInterview[] = []
  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })

  // Each member gets 3 interviews at fixed, deterministic times
  members.forEach((member, memberIndex) => {
    // Pick 3 interview slots based on member index (deterministic)
    const slotIndices = [
      (memberIndex * 3) % MOCK_INTERVIEW_SCHEDULE.length,
      (memberIndex * 3 + 1) % MOCK_INTERVIEW_SCHEDULE.length,
      (memberIndex * 3 + 2) % MOCK_INTERVIEW_SCHEDULE.length,
    ]

    slotIndices.forEach((slotIndex, i) => {
      const slot = MOCK_INTERVIEW_SCHEDULE[slotIndex]
      const day = addDays(weekStart, slot.dayOffset)
      const startTime = setMinutes(setHours(day, slot.hour), slot.minute)
      const endTime = setMinutes(setHours(day, slot.hour + 1), slot.minute)

      const interview: CalendarInterview = {
        id: `mock-${member.userId}-${i}`,
        title: slot.title,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        status: "SCHEDULED",
        format: slot.format,
        description: slot.description,
        meetingLink: `https://meet.google.com/${slot.meetingCode}`,
        interviewer: {
          id: member.userId,
          name: member.user.name || member.user.email,
          avatarUrl: member.user.image ?? undefined,
          colorIndex: memberIndex,
          title: member.user.title ?? undefined,
        },
        applicant: {
          id: `applicant-${memberIndex}-${i}`,
          name: slot.applicant,
          email: slot.applicantEmail,
        },
        interviewType: slot.interviewType,
        jobPosition: slot.jobPosition,
      }

      interviews.push(interview)
    })
  })

  // Sort by start time
  return interviews.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  )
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

// Avatar component with photo and fallback for preview
function PreviewAvatar({
  person,
  isActive,
  size = "sm",
  activeRingColor = "ring-purple-300",
}: {
  person: (typeof PREVIEW_INTERVIEWERS)[0]
  isActive: boolean
  size?: "xs" | "sm" | "md" | "lg"
  activeRingColor?: string
}) {
  const [imgError, setImgError] = useState(false)
  const sizeClasses =
    size === "lg"
      ? "h-12 w-12"
      : size === "md"
        ? "h-10 w-10"
        : size === "sm"
          ? "h-8 w-8"
          : "h-6 w-6"
  const textSize =
    size === "lg"
      ? "text-sm"
      : size === "md"
        ? "text-xs"
        : size === "sm"
          ? "text-[10px]"
          : "text-[8px]"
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
  mode: PoolSelectionMode
  isActive: boolean
  size?: "sm" | "lg"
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

      {/* Avatar with availability dot */}
      <div className="relative shrink-0">
        <Avatar
          src={member.user.image}
          fallback={member.user.name?.[0] || member.user.email[0]}
          size="sm"
        />
        <div
          className={cn(
            "absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white",
            member.isAvailable ? "bg-green-500" : "bg-gray-400"
          )}
          title={member.isAvailable ? t("common.available") : t("common.unavailable")}
        />
      </div>

      {/* Name and Workload */}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-gray-900">
          {member.user.name || member.user.email}
        </div>
        {member.user.title && (
          <div className="truncate text-xs text-gray-500">{member.user.title}</div>
        )}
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
function WorkloadBar({ current, max }: { current: number; max: number }) {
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
  member: InterviewerPoolMemberWithUserDto
  onToggleAvailability: () => void
  onOpenSettings: () => void
  onRemove: () => void
  showActions?: boolean
}) {
  const t = useTranslations()

  return (
    <div className="flex items-center justify-between border-b border-gray-100 py-4 last:border-0">
      <div className="flex items-center gap-4">
        {/* Avatar with availability indicator */}
        <div className="relative">
          <Avatar
            src={member.user.image}
            fallback={member.user.name?.[0] || member.user.email[0]}
            size="md"
          />
          {/* Availability dot */}
          <div
            className={cn(
              "absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-white",
              member.isAvailable ? "bg-green-500" : "bg-gray-400"
            )}
            title={member.isAvailable ? t("common.available") : t("common.unavailable")}
          />
        </div>

        {/* Name and Title */}
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">
              {member.user.name || member.user.email}
            </span>
            {!member.isAvailable && (
              <Badge variant="warning" size="sm">
                {t("common.unavailable")}
              </Badge>
            )}
          </div>
          {member.user.title && <p className="text-sm text-gray-500">{member.user.title}</p>}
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

  // Handlers
  readonly onFieldChange: (field: keyof InterviewerPoolFormState, value: string) => void
  readonly onSave: () => void
  readonly onCancel: () => void
  readonly onEnterEditMode: () => void
  readonly onExitEditMode: () => void

  // Member handlers
  readonly onOpenAddMembers: () => void
  readonly onCloseAddMembers: () => void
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
  onFieldChange,
  onSave,
  onCancel,
  onEnterEditMode,
  onExitEditMode,
  onOpenAddMembers,
  onCloseAddMembers,
  onToggleMemberAvailability,
  onOpenMemberSettings,
  onCloseMemberSettings,
  onMemberSettingChange,
  onSaveMemberSettings,
  onRemoveMember,
  onConfirmRemoveMember,
  onCancelRemoveMember,
}: InterviewerPoolDetailTemplateProps) {
  const t = useTranslations()

  // Generate mock interviews based on pool members if none provided
  const calendarInterviews = useMemo(() => {
    if (interviews.length > 0) return interviews
    if (!pool?.members) return []
    return generateMockInterviews(pool.members)
  }, [interviews, pool?.members])

  // Selected member IDs for calendar filtering (all selected by default)
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([])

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

  // Loading skeleton - matches final two-column layout
  if (isLoading) {
    return (
      <div className="p-8">
        {/* Back button */}
        <SkeletonBox className="mb-6 h-8 w-16" />

        {/* Page header with action */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <SkeletonBox className="h-8 w-48" />
            <SkeletonBox className="mt-2 h-4 w-64" />
          </div>
          <SkeletonBox className="h-10 w-24 rounded" />
        </div>

        {/* Two-column layout */}
        <div className="grid gap-8 lg:grid-cols-3" style={{ height: "calc(100vh - 220px)" }}>
          {/* Left - Stats + Members */}
          <div className="lg:col-span-1">
            <div className="flex h-full flex-col rounded-sm border border-gray-200 bg-white shadow-sm">
              {/* Stats row */}
              <div className="shrink-0 p-4">
                <div className="grid grid-cols-3 gap-3">
                  <SkeletonBox className="h-14 rounded" />
                  <SkeletonBox className="h-14 rounded" />
                  <SkeletonBox className="h-14 rounded" />
                </div>
              </div>
              {/* Divider */}
              <div className="mx-4 border-t border-gray-200" />
              {/* Members section */}
              <div className="flex-1 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <SkeletonBox className="h-5 w-28" />
                  <SkeletonBox className="h-5 w-8" />
                </div>
                <div className="space-y-2">
                  <SkeletonBox className="h-12 rounded" />
                  <SkeletonBox className="h-12 rounded" />
                  <SkeletonBox className="h-12 rounded" />
                  <SkeletonBox className="h-12 rounded" />
                </div>
              </div>
            </div>
          </div>

          {/* Right - Calendar */}
          <div className="lg:col-span-2">
            <SkeletonBox className="h-full rounded-sm" />
          </div>
        </div>
      </div>
    )
  }

  // Not found state
  if (!pool) {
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
      <PageHeader
        title={pool.name}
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
            <Button variant="outline" onClick={onEnterEditMode}>
              <EditIcon size="sm" className="mr-2" />
              {t("common.edit")}
            </Button>
          )
        }
      />

      {/* Main Content */}
      <div className="mt-6 space-y-6">
        {/* View Mode: Two-Column Layout */}
        {!isEditMode && (
          <div className="grid h-[calc(100vh-220px)] gap-8 lg:grid-cols-3">
            {/* Left Column - Stats + Members (merged card, fixed height) */}
            <div className="flex h-full min-h-0 flex-col lg:col-span-1">
              <div className="flex h-full flex-col rounded-sm border border-gray-200 bg-white shadow-sm">
                {/* Stats Section - fixed height */}
                <div className="shrink-0 p-4">
                  <PoolStatsRow pool={pool} />
                </div>

                {/* Divider */}
                <div className="mx-4 border-t border-gray-200" />

                {/* Members Section - grows to fill */}
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
                  <div className="mb-3 flex shrink-0 items-center justify-between">
                    <Heading level={3} size="sm">
                      {t("interviewerPools.members")} ({pool.members.length})
                    </Heading>

                    {/* Quick toggle buttons for calendar filtering */}
                    {pool.members.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSelectAll}
                        className={cn(
                          "rounded px-2 py-0.5 text-xs transition-colors",
                          selectedMemberIds.length === pool.members.length
                            ? "bg-primary/20 text-primary font-medium"
                            : "text-gray-400 hover:text-gray-600"
                        )}
                      >
                        {t("common.all")}
                      </Button>
                    )}
                  </div>

                  {pool.members.length === 0 ? (
                    <EmptyState
                      icon={<InterviewersIcon size="lg" />}
                      title={t("interviewerPools.noMembers")}
                      description={t("interviewerPools.noMembersDescriptionView")}
                    />
                  ) : (
                    <div className="flex-1 overflow-y-auto">
                      {pool.members.map((member, index) => (
                        <CompactMemberRow
                          key={member.id}
                          member={member}
                          colorIndex={index}
                          isSelected={selectedMemberIds.includes(member.userId)}
                          onToggle={() => handleToggleMember(member.userId)}
                          onOpenSettings={() => onOpenMemberSettings(member)}
                        />
                      ))}
                    </div>
                  )}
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
                onRescheduleInterview={(interview) =>
                  console.log("Reschedule interview:", interview.id)
                }
              />
            </div>
          </div>
        )}

        {/* Edit Mode: Edit Card + Members (with actions) - NO Calendar */}
        {isEditMode && (
          <>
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
          </>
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
          <p className="text-gray-600">{t("interviewerPools.addMembersSubtitle")}</p>
          <p className="mt-4 text-sm text-gray-500">{t("interviewerPools.allMembersAdded")}</p>
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={onCloseAddMembers}>
            {t("common.close")}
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

                <FormField label={t("interviewerPools.availability")}>
                  <div className="flex cursor-pointer items-center gap-3">
                    <Checkbox
                      checked={memberSettings.isAvailable ?? memberToEdit.isAvailable}
                      onCheckedChange={(checked) => onMemberSettingChange("isAvailable", checked)}
                    />
                    <span className="text-sm text-gray-600">
                      {t("interviewerPools.availabilityHint")}
                    </span>
                  </div>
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
    </div>
  )
}
