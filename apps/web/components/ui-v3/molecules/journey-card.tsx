"use client"

import type { JourneyStatus, JourneyWithDetailsDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Avatar } from "../atoms/avatar"
import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { EditIcon, JourneyIcon, TrashIcon } from "../atoms/icons"
import { CardContainer } from "./card-container"

interface JourneyCardProps {
  journey: JourneyWithDetailsDto
  onEdit: () => void
  onDelete: () => void
  canManage: boolean
}

export function JourneyCard({ journey, onEdit, onDelete, canManage }: JourneyCardProps) {
  const t = useTranslations()

  const statusConfig: Record<
    JourneyStatus,
    { label: string; variant: "success" | "warning" | "error" | "info" | "neutral" }
  > = {
    DRAFT: { label: t("journeys.status.draft"), variant: "warning" },
    PUBLISHED: { label: t("journeys.status.published"), variant: "success" },
    CLOSED: { label: t("journeys.status.closed"), variant: "neutral" },
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const status = statusConfig[journey.status]

  return (
    <CardContainer
      padding="md"
      shadow="sm"
      className="group cursor-pointer transition-all hover:shadow-md"
    >
      <div onClick={onEdit} className="space-y-4">
        {/* Header with Status */}
        <div className="flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-purple-100 text-[#a800b7]">
            <JourneyIcon size="md" />
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={status.variant}>{status.label}</Badge>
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
            {journey.title}
          </Heading>
          <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            {journey.department && <span>{journey.department}</span>}
            {journey.department && journey.location && <span>•</span>}
            {journey.location && <span>{journey.location}</span>}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
          <div className="flex items-center gap-2">
            {journey.createdBy && (
              <>
                <Avatar
                  src={undefined}
                  fallback={journey.createdBy.name?.[0] || journey.createdBy.email[0]}
                  size="sm"
                />
                <span className="text-sm text-gray-600">
                  {journey.createdBy.name || journey.createdBy.email}
                </span>
              </>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">{t("journeys.applicants")}</p>
            <p className="text-sm font-semibold text-gray-900">{journey.applicantCount}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-gray-400">
          {t("journeys.created")} {formatDate(journey.createdAt)}
          {journey.updatedAt !== journey.createdAt && (
            <span>
              {" "}
              • {t("journeys.form.updated")} {formatDate(journey.updatedAt)}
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
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm bg-gray-200 group-hover:bg-purple-100">
        <JourneyIcon size="md" />
      </div>
      <span className="text-sm font-medium">{t("journeys.form.createNewJourney")}</span>
    </Button>
  )
}
