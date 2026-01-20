"use client"

import NextImage from "next/image"

import { motion } from "framer-motion"

import type { ScheduledInterviewWithParticipantsDto } from "@/types/interview-template"

import { Avatar } from "../atoms/avatar"
import { Heading } from "../atoms/heading"
import { ClockIcon } from "../atoms/icons"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { BookingConfirmation } from "../organisms/booking"

interface BookingConfirmationTemplateProps {
  /** Interview data */
  readonly interview: ScheduledInterviewWithParticipantsDto | null
  /** Whether data is loading */
  readonly isLoading: boolean
  /** Error message if any */
  readonly error: string | null
  /** Current locale for links */
  readonly locale: string
  /** Booking token for reschedule link */
  readonly token: string
  /** Translation function */
  readonly t: (key: string) => string
}

// Skeleton for Info Panel
function InfoPanelSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="mb-8 flex justify-center">
        <SkeletonBox className="h-16 w-36" />
      </div>
      <SkeletonBox className="mb-6 h-8 w-48" />
      <div className="mb-6">
        <SkeletonBox className="mb-2 h-3 w-28" />
        <div className="flex items-center gap-3">
          <SkeletonBox className="h-10 w-10 rounded-full" />
          <div className="space-y-1.5">
            <SkeletonBox className="h-4 w-32" />
            <SkeletonBox className="h-3 w-24" />
          </div>
        </div>
      </div>
      <div className="mb-6">
        <SkeletonBox className="mb-2 h-3 w-16" />
        <div className="flex items-center gap-2">
          <SkeletonBox className="h-4 w-4 rounded" />
          <SkeletonBox className="h-4 w-16" />
        </div>
      </div>
      <div className="space-y-2">
        <SkeletonBox className="h-4 w-full" />
        <SkeletonBox className="h-4 w-5/6" />
      </div>
    </div>
  )
}

// Skeleton for Confirmation Content
function ConfirmationSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row lg:gap-0">
      {/* Center skeleton */}
      <div className="flex-1 border-b border-gray-100 p-6 lg:border-r lg:border-b-0">
        <div className="mb-6 flex items-center gap-3">
          <SkeletonBox className="h-10 w-10 rounded-full" />
          <div className="space-y-1.5">
            <SkeletonBox className="h-5 w-40" />
            <SkeletonBox className="h-4 w-32" />
          </div>
        </div>
        <SkeletonBox className="mb-6 h-24 w-full rounded-lg" />
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <SkeletonBox className="h-4 w-4 rounded" />
            <div className="space-y-1">
              <SkeletonBox className="h-3 w-16" />
              <SkeletonBox className="h-4 w-20" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <SkeletonBox className="h-4 w-4 rounded" />
            <div className="space-y-1">
              <SkeletonBox className="h-3 w-24" />
              <SkeletonBox className="h-4 w-32" />
            </div>
          </div>
        </div>
      </div>

      {/* Right skeleton */}
      <div className="flex flex-col p-6 lg:w-[260px]">
        <SkeletonBox className="mb-3 h-5 w-32" />
        <div className="space-y-2">
          <SkeletonBox className="h-12 w-full rounded-lg" />
          <SkeletonBox className="h-12 w-full rounded-lg" />
          <SkeletonBox className="h-12 w-full rounded-lg" />
        </div>
        <div className="mt-auto border-t border-gray-100 pt-6">
          <SkeletonBox className="mb-2 h-4 w-40" />
          <SkeletonBox className="h-4 w-28" />
        </div>
      </div>
    </div>
  )
}

// Info Panel Component (similar to BookingInfoPanel but simplified for confirmation)
function InfoPanel({
  title,
  duration,
  description,
  interviewer,
  organizationName,
  organizationLogo,
  formatDuration,
  getInterviewerInitials,
  t,
}: {
  readonly title: string
  readonly duration: number
  readonly description?: string | null
  readonly interviewer: { name: string; email: string; image: string | null } | null
  readonly organizationName?: string | null
  readonly organizationLogo?: string | null
  readonly formatDuration: (minutes: number) => string
  readonly getInterviewerInitials: (name: string) => string
  readonly t: (key: string) => string
}) {
  return (
    <div className="flex flex-col">
      {/* Company Logo */}
      {organizationLogo && (
        <div className="mb-8 flex justify-center">
          <div className="relative h-16 w-36 overflow-hidden">
            <NextImage
              src={organizationLogo}
              alt={organizationName || "Organization"}
              fill
              className="object-contain"
              unoptimized
            />
          </div>
        </div>
      )}

      {/* Interview Title */}
      <Heading level={1} size="xl" className="mb-6 text-gray-900">
        {title}
      </Heading>

      {/* Interviewer */}
      {interviewer && (
        <div className="mb-6">
          <p className="mb-2 text-xs font-medium tracking-wide text-gray-400 uppercase">
            {t("scheduling.booking.yourInterviewer")}
          </p>
          <div className="flex items-center gap-3">
            <Avatar
              src={interviewer.image}
              alt={interviewer.name}
              fallback={getInterviewerInitials(interviewer.name)}
              size="lg"
              className="h-10 w-10"
            />
            <div>
              <p className="text-sm font-medium text-gray-900">{interviewer.name}</p>
              {organizationName && <p className="text-xs text-gray-500">{organizationName}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Duration */}
      <div className="mb-6">
        <p className="mb-2 text-xs font-medium tracking-wide text-gray-400 uppercase">
          {t("scheduling.booking.duration")}
        </p>
        <div className="flex items-center gap-2 text-sm text-gray-900">
          <ClockIcon size="sm" className="text-gray-400" />
          <span>{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Description */}
      {description && <p className="text-sm leading-relaxed text-gray-500">{description}</p>}
    </div>
  )
}

// Helper function to render confirmation content based on loading state
function renderConfirmationContent({
  isLoading,
  interview,
  locale,
  token,
}: {
  readonly isLoading: boolean
  readonly interview: ScheduledInterviewWithParticipantsDto | null
  readonly locale: string
  readonly token: string
}) {
  if (isLoading) {
    return <ConfirmationSkeleton />
  }
  if (interview) {
    return <BookingConfirmation interview={interview} locale={locale} token={token} />
  }
  return null
}

/**
 * BookingConfirmationTemplate provides the page layout for the booking confirmation.
 * Uses the same visual structure as the booking page for continuity.
 */
export function BookingConfirmationTemplate({
  interview,
  isLoading,
  error,
  locale,
  token,
  t,
}: BookingConfirmationTemplateProps) {
  // Format duration for display
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (mins === 0) return `${hours} hr`
    return `${hours} hr ${mins} min`
  }

  // Get interviewer initials for avatar fallback
  const getInterviewerInitials = (name: string) => {
    const parts = name.split(" ")
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  }

  // Get interviewer from participants
  const interviewer = interview?.participants?.[0]?.user
    ? {
        name: interview.participants[0].user.name || interview.participants[0].user.email,
        email: interview.participants[0].user.email,
        image: interview.participants[0].user.image || null,
      }
    : null

  // Error state
  if (error && !isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="mx-auto max-w-md px-6 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <svg
              className="h-8 w-8 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <Heading level={1} size="xl" className="mb-2 text-gray-900">
            {t("scheduling.portal.error")}
          </Heading>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-2 py-4 sm:p-4 lg:p-8">
      <motion.div
        className="w-full max-w-5xl overflow-hidden rounded-lg bg-white shadow-xl"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr]">
          {/* Left: Info Panel (same as booking page) */}
          <div className="border-b border-gray-100 p-6 lg:border-r lg:border-b-0">
            {isLoading ? (
              <InfoPanelSkeleton />
            ) : (
              <InfoPanel
                title={interview?.title || t("scheduling.portal.title")}
                duration={interview?.duration || 30}
                description={interview?.description}
                interviewer={interviewer}
                organizationName={interview?.organizationName}
                organizationLogo={interview?.organizationLogo}
                formatDuration={formatDuration}
                getInterviewerInitials={getInterviewerInitials}
                t={t}
              />
            )}
          </div>

          {/* Right: Confirmation Details + Calendar Actions */}
          {renderConfirmationContent({ isLoading, interview, locale, token })}
        </div>
      </motion.div>
    </div>
  )
}
