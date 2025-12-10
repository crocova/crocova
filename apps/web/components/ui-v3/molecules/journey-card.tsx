"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { JourneyStatus, JourneyTriggerType } from "@/types/journey"
import { JOURNEY_STATUS_META, TRIGGER_TYPE_META } from "@/types/journey"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { EditIcon, JourneyIcon, TrashIcon, TriggerIcon } from "../atoms/icons"
import { CardContainer } from "./card-container"

// Journey summary for list display
export interface JourneySummary {
  id: string
  name: string
  description?: string
  status: JourneyStatus
  triggerType: JourneyTriggerType
  stepsCount: number
  createdAt: string | Date
  updatedAt: string | Date
}

interface JourneyCardProps {
  journey: JourneySummary
  onEdit: () => void
  onDelete: () => void
  canManage: boolean
}

const statusVariantMap: Record<JourneyStatus, "success" | "warning" | "error" | "neutral"> = {
  DRAFT: "warning",
  ACTIVE: "success",
  PAUSED: "neutral",
  ARCHIVED: "error",
}

export function JourneyCard({ journey, onEdit, onDelete, canManage }: JourneyCardProps) {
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
    <CardContainer
      padding="md"
      shadow="sm"
      className="group cursor-pointer transition-all hover:shadow-md"
    >
      <div
        onClick={onEdit}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onEdit()
          }
        }}
        role="button"
        tabIndex={0}
        className="space-y-4"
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

        {/* Trigger & Steps Info */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm text-gray-500">
            <TriggerIcon size="xs" className="text-purple-500" />
            <span>{triggerMeta.label}</span>
          </div>
          <span className="text-gray-300">•</span>
          <div className="text-sm text-gray-500">
            {journey.stepsCount}{" "}
            {journey.stepsCount === 1 ? t("journeys.step") : t("journeys.steps")}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 pt-4" />

        {/* Footer */}
        <div className="text-xs text-gray-400">
          {t("jobPostings.created")} {formatDate(journey.createdAt)}
          {new Date(journey.updatedAt).getTime() !== new Date(journey.createdAt).getTime() && (
            <span>
              {" "}
              • {t("journeys.updated")} {formatDate(journey.updatedAt)}
            </span>
          )}
        </div>
      </div>
    </CardContainer>
  )
}

// Add New Journey Card (Dashed)
interface AddJourneyCardProps {
  onClick: () => void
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
