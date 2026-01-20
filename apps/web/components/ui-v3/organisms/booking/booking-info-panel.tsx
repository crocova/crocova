"use client"

import * as React from "react"
import NextImage from "next/image"

import { Avatar } from "@/components/ui-v3/atoms/avatar"
import { Heading } from "@/components/ui-v3/atoms/heading"
import { ClockIcon } from "@/components/ui-v3/atoms/icons"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

interface Interviewer {
  name: string
  email: string
  image?: string | null
}

interface BookingInfoPanelProps {
  /** Interview title */
  readonly title: string
  /** Interview duration in minutes */
  readonly duration: number
  /** Interview format */
  readonly format: "VIDEO_CALL" | "PHONE" | "IN_PERSON"
  /** Interview description */
  readonly description?: string | null
  /** Candidate name (who is booking) */
  readonly candidateName: string
  /** Interviewer information */
  readonly interviewer?: Interviewer | null
  /** Organization name */
  readonly organizationName?: string | null
  /** Organization logo URL */
  readonly organizationLogo?: string | null
  /** Additional class names */
  readonly className?: string
}

/**
 * BookingInfoPanel displays the meeting information in a vertical left panel.
 * Shows company logo, interviewer, title, duration, format, and description.
 */
export function BookingInfoPanel({
  title,
  duration,
  format: _format,
  description,
  candidateName: _candidateName,
  interviewer,
  organizationName,
  organizationLogo,
  className,
}: BookingInfoPanelProps) {
  const t = useTranslations()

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
    // Defensive check for empty or whitespace-only names
    if (!name || name.trim().length === 0) {
      return "??"
    }
    const parts = name.trim().split(" ")
    if (parts.length >= 2 && parts[0].length > 0 && parts[1].length > 0) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return name.trim().slice(0, 2).toUpperCase() || "??"
  }

  return (
    <div className={cn("flex flex-col", className)}>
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
