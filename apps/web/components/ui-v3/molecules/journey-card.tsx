"use client"

import { useEffect, useRef } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { JourneyStatus, JourneyTriggerType } from "@/types/journey"
import { JOURNEY_STATUS_META, TRIGGER_TYPE_META } from "@/types/journey"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import {
  BellIcon,
  BriefcaseIcon,
  CalendarIcon,
  EditIcon,
  ExecutionIcon,
  JourneyIcon,
  LayersIcon,
  TrashIcon,
  TriggerIcon,
} from "../atoms/icons"
import { TableCell, TableRow } from "../atoms/table"
import { CardContainer } from "./card-container"

// Animation for highlighted card glow effect
const highlightGlowVariants: Variants = {
  initial: {},
  animate: {
    boxShadow: [
      "0 0 0 0 rgba(168, 0, 183, 0)",
      "0 0 0 8px rgba(168, 0, 183, 0.25)",
      "0 0 0 0 rgba(168, 0, 183, 0)",
    ],
    transition: {
      duration: 1,
      repeat: 3,
      ease: "easeInOut",
    },
  },
}

// Job posting in journey summary
export interface JourneyJobPosting {
  id: string
  title: string
}

// Journey summary for list display
export interface JourneySummary {
  id: string
  name: string
  description?: string
  status: JourneyStatus
  triggerType: JourneyTriggerType
  stepsCount: number
  notificationCount: number
  executionCount: number
  jobPostings: JourneyJobPosting[]
  createdAt: string | Date
  updatedAt: string | Date
}

interface JourneyCardProps {
  readonly journey: JourneySummary
  readonly onView: () => void
  readonly onEdit: () => void
  readonly onDelete: () => void
  readonly canManage: boolean
  readonly isHighlighted?: boolean
}

const statusVariantMap: Record<JourneyStatus, "success" | "warning" | "error" | "neutral"> = {
  DRAFT: "warning",
  ACTIVE: "success",
  PAUSED: "neutral",
  ARCHIVED: "error",
}

export function JourneyCard({
  journey,
  onView,
  onEdit,
  onDelete,
  canManage,
  isHighlighted = false,
}: JourneyCardProps) {
  const t = useTranslations()
  const statusMeta = JOURNEY_STATUS_META[journey.status]
  const triggerMeta = TRIGGER_TYPE_META[journey.triggerType]
  const cardRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to card when highlighted
  useEffect(() => {
    if (isHighlighted && cardRef.current) {
      setTimeout(() => {
        cardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })
      }, 100)
    }
  }, [isHighlighted])

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <motion.div
      ref={cardRef}
      variants={highlightGlowVariants}
      initial="initial"
      animate={isHighlighted ? "animate" : "initial"}
      className="rounded-sm"
    >
      <CardContainer
        padding="md"
        shadow="sm"
        className={cn(
          "group cursor-pointer transition-all hover:shadow-md",
          isHighlighted && "ring-2 ring-purple-400 ring-offset-2"
        )}
      >
        <div
          tabIndex={0}
          onClick={onView}
          onKeyDown={(e) => e.key === "Enter" && onView()}
          className="flex h-auto w-full cursor-pointer flex-col items-stretch space-y-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
        >
          {/* Header with Status */}
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-purple-100 text-[#a800b7]">
              <JourneyIcon size="md" />
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={statusVariantMap[journey.status]}>{statusMeta.label}</Badge>
              {canManage && (
                <div
                  className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onEdit}
                    className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    title={t("common.edit")}
                  >
                    <EditIcon size="sm" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDelete}
                    className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    title={t("common.delete")}
                  >
                    <TrashIcon size="sm" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Title & Info */}
          <div>
            <Heading level={3} size="md" className="transition-colors group-hover:text-purple-700">
              {journey.name}
            </Heading>
            {journey.description && (
              <p className="mt-1 line-clamp-2 text-sm text-gray-500">{journey.description}</p>
            )}
          </div>

          {/* Stats Row */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
            <div className="flex items-center gap-1.5">
              <TriggerIcon size="xs" className="text-purple-500" />
              <span>{triggerMeta.label}</span>
            </div>
            <span className="text-gray-300">•</span>
            <div className="flex items-center gap-1.5">
              <LayersIcon size="xs" className="text-blue-500" />
              <span>
                {journey.stepsCount}{" "}
                {journey.stepsCount === 1 ? t("journeys.step") : t("journeys.steps")}
              </span>
            </div>
            {journey.notificationCount > 0 && (
              <>
                <span className="text-gray-300">•</span>
                <div className="flex items-center gap-1.5">
                  <BellIcon size="xs" className="text-amber-500" />
                  <span>
                    {journey.notificationCount}{" "}
                    {journey.notificationCount === 1
                      ? t("journeys.notification")
                      : t("journeys.notificationsPlural")}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Job Postings */}
          {journey.jobPostings.length > 0 && (
            <div className="flex items-start gap-2 text-sm text-gray-500">
              <BriefcaseIcon size="xs" className="mt-0.5 shrink-0 text-green-500" />
              <span className="line-clamp-1">
                {journey.jobPostings.length === 1
                  ? journey.jobPostings[0].title
                  : `${journey.jobPostings.length} ${t("journeys.jobPositions")}`}
              </span>
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-gray-100 pt-3" />

          {/* Footer - Dates */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <CalendarIcon size="xs" />
            <span>
              {t("jobPostings.created")} {formatDate(journey.createdAt)}
              {new Date(journey.updatedAt).getTime() !== new Date(journey.createdAt).getTime() && (
                <span>
                  {" "}
                  • {t("journeys.updated")} {formatDate(journey.updatedAt)}
                </span>
              )}
            </span>
          </div>
        </div>
      </CardContainer>
    </motion.div>
  )
}

// Add New Journey Card (Dashed)
interface AddJourneyCardProps {
  readonly onClick: () => void
}

export function AddJourneyCard({ onClick }: AddJourneyCardProps) {
  const t = useTranslations()
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={cn(
        "flex h-auto min-h-[240px] flex-col items-center justify-center",
        "rounded-sm border-2 border-dashed border-gray-300 bg-gray-50 p-6",
        "text-gray-500 transition-colors",
        "hover:border-[#a800b7] hover:bg-purple-50 hover:text-[#a800b7]"
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm bg-gray-200">
        <JourneyIcon size="md" />
      </div>
      <span className="text-sm font-medium">{t("journeys.createNew")}</span>
    </Button>
  )
}

// Journey List Row (for table/list view)
interface JourneyListRowProps {
  readonly journey: JourneySummary
  readonly onView: () => void
  readonly onEdit: () => void
  readonly onDelete: () => void
  readonly canManage: boolean
}

export function JourneyListRow({
  journey,
  onView,
  onEdit,
  onDelete,
  canManage,
}: JourneyListRowProps) {
  const t = useTranslations()
  const statusMeta = JOURNEY_STATUS_META[journey.status]
  const triggerMeta = TRIGGER_TYPE_META[journey.triggerType]

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <TableRow className="group">
      {/* Name & Description */}
      <TableCell className="py-3">
        <Button
          variant="ghost"
          onClick={onView}
          className="h-auto w-full justify-start p-0 text-left"
        >
          <div className="min-w-0">
            <span className="block font-medium text-gray-900 transition-colors group-hover:text-purple-700">
              {journey.name}
            </span>
            {journey.description && (
              <span className="block truncate text-sm text-gray-500">{journey.description}</span>
            )}
          </div>
        </Button>
      </TableCell>

      {/* Status */}
      <TableCell className="py-3">
        <Badge variant={statusVariantMap[journey.status]}>{statusMeta.label}</Badge>
      </TableCell>

      {/* Trigger */}
      <TableCell className="py-3">
        <div className="flex items-center gap-1.5 text-sm text-gray-600">
          <TriggerIcon size="xs" className="text-purple-500" />
          <span>{triggerMeta.label}</span>
        </div>
      </TableCell>

      {/* Steps */}
      <TableCell align="center" className="py-3">
        <div className="flex items-center justify-center gap-1.5 text-sm text-gray-600">
          <LayersIcon size="xs" className="text-blue-500" />
          <span>{journey.stepsCount}</span>
        </div>
      </TableCell>

      {/* Notifications */}
      <TableCell align="center" className="py-3">
        <div className="flex items-center justify-center gap-1.5 text-sm text-gray-600">
          <BellIcon size="xs" className="text-amber-500" />
          <span>{journey.notificationCount}</span>
        </div>
      </TableCell>

      {/* Executions */}
      <TableCell align="center" className="py-3">
        <div className="flex items-center justify-center gap-1.5 text-sm text-gray-600">
          <ExecutionIcon size="xs" className="text-cyan-500" />
          <span>{journey.executionCount}</span>
        </div>
      </TableCell>

      {/* Job Postings */}
      <TableCell className="max-w-[200px] py-3">
        {journey.jobPostings.length > 0 ? (
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <BriefcaseIcon size="xs" className="shrink-0 text-green-500" />
            <span className="truncate">
              {journey.jobPostings.length === 1
                ? journey.jobPostings[0].title
                : `${journey.jobPostings.length} ${t("journeys.positions")}`}
            </span>
          </div>
        ) : (
          <span className="text-sm text-gray-400">—</span>
        )}
      </TableCell>

      {/* Dates */}
      <TableCell className="py-3">
        <div className="text-sm text-gray-500">
          <div>{formatDate(journey.createdAt)}</div>
          {new Date(journey.updatedAt).getTime() !== new Date(journey.createdAt).getTime() && (
            <div className="text-xs text-gray-400">
              {t("journeys.updated")} {formatDate(journey.updatedAt)}
            </div>
          )}
        </div>
      </TableCell>

      {/* Actions */}
      {canManage && (
        <TableCell align="right" className="py-3">
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              title={t("common.edit")}
            >
              <EditIcon size="sm" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
              title={t("common.delete")}
            >
              <TrashIcon size="sm" />
            </Button>
          </div>
        </TableCell>
      )}
    </TableRow>
  )
}
