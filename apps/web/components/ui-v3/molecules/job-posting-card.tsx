"use client"

import type { JobPostingStatus, JobPostingSummaryDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { BriefcaseIcon, EditIcon, TrashIcon } from "../atoms/icons"
import { CardContainer } from "./card-container"

interface JobPostingCardProps {
  jobPosting: JobPostingSummaryDto
  onEdit: () => void
  onDelete: () => void
  canManage: boolean
}

export function JobPostingCard({ jobPosting, onEdit, onDelete, canManage }: JobPostingCardProps) {
  const t = useTranslations()

  const statusConfig: Record<
    JobPostingStatus,
    { label: string; variant: "success" | "warning" | "error" | "info" | "neutral" }
  > = {
    DRAFT: { label: t("jobPostings.status.draft"), variant: "warning" },
    PUBLISHED: { label: t("jobPostings.status.published"), variant: "success" },
    CLOSED: { label: t("jobPostings.status.closed"), variant: "neutral" },
  }

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  // Format locations as a string
  const getLocationsDisplay = () => {
    if (!jobPosting.locations || jobPosting.locations.length === 0) return null
    return jobPosting.locations
      .map((loc) => {
        const parts: string[] = []
        if (loc.cityName) parts.push(loc.cityName)
        if (loc.countryName) parts.push(loc.countryName)
        if (loc.isRemote) parts.push(t("jobPostings.form.remote"))
        return parts.join(", ")
      })
      .join(" | ")
  }

  const status = statusConfig[jobPosting.status]
  const locationsDisplay = getLocationsDisplay()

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
            <BriefcaseIcon size="md" />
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
            {jobPosting.title}
          </Heading>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            {jobPosting.department && <span>{jobPosting.department.name}</span>}
            {jobPosting.department && locationsDisplay && <span>•</span>}
            {locationsDisplay && <span className="truncate">{locationsDisplay}</span>}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 pt-4" />

        {/* Footer */}
        <div className="text-xs text-gray-400">
          {t("jobPostings.created")} {formatDate(jobPosting.createdAt)}
          {new Date(jobPosting.updatedAt).getTime() !==
            new Date(jobPosting.createdAt).getTime() && (
            <span>
              {" "}
              • {t("jobPostings.form.updated")} {formatDate(jobPosting.updatedAt)}
            </span>
          )}
        </div>
      </div>
    </CardContainer>
  )
}

// Add New Job Posting Card (Dashed)
interface AddJobPostingCardProps {
  onClick: () => void
}

export function AddJobPostingCard({ onClick }: AddJobPostingCardProps) {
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
        <BriefcaseIcon size="md" />
      </div>
      <span className="text-sm font-medium">{t("jobPostings.form.createNewJobPosting")}</span>
    </Button>
  )
}
