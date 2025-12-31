"use client"

import { useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"

import { motion, type Variants } from "framer-motion"

import type { JobPostingStatus, JobPostingSummaryDto } from "@crocova/types"

import { useNotification } from "@/hooks/use-notification"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { BriefcaseIcon, EditIcon, TrashIcon } from "../atoms/icons"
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

interface JobPostingCardProps {
  readonly jobPosting: JobPostingSummaryDto
  readonly onEdit: () => void
  readonly onDelete: () => void
  readonly canManage: boolean
  readonly isHighlighted?: boolean
}

export function JobPostingCard({
  jobPosting,
  onEdit,
  onDelete,
  canManage,
  isHighlighted = false,
}: JobPostingCardProps) {
  const t = useTranslations()
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const notify = useNotification()
  const cardRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to card when highlighted
  useEffect(() => {
    if (isHighlighted && cardRef.current) {
      // Small delay to ensure the DOM is ready
      setTimeout(() => {
        cardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })
      }, 100)
    }
  }, [isHighlighted])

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
                  {/* Copy/Open actions for PUBLISHED only */}
                  {jobPosting.status === "PUBLISHED" && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const publicUrl = `${window.location.origin}/${locale}/jobs/${jobPosting.id}`
                          navigator.clipboard.writeText(publicUrl)
                          notify.success(t("jobPostings.actions.linkCopied"))
                        }}
                        className="flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                        title={t("jobPostings.actions.copyLink")}
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                          />
                        </svg>
                        <span className="text-xs">{t("jobPostings.actions.copyLink")}</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const publicUrl = `${window.location.origin}/${locale}/jobs/${jobPosting.id}`
                          window.open(publicUrl, "_blank")
                        }}
                        className="flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                        title={t("jobPostings.actions.openLink")}
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                        <span className="text-xs">{t("jobPostings.actions.openLink")}</span>
                      </Button>
                      <div className="mx-0.5 h-4 w-px bg-gray-200" />
                    </>
                  )}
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
              {jobPosting.journey && (
                <>
                  <span>•</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(`/${locale}/dashboard/journeys/${jobPosting.journey!.id}/edit`)
                    }}
                    className="h-auto p-0 text-sm text-purple-600 hover:bg-transparent hover:text-purple-800 hover:underline"
                  >
                    {jobPosting.journey.name}
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100 pt-4" />

          {/* Footer */}
          <div className="text-xs text-gray-400">
            <span className="mr-3 font-medium text-gray-500">
              {jobPosting.applicationCount ?? 0} {t("jobPostings.table.applications")}
            </span>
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
    </motion.div>
  )
}

// Add New Job Posting Card (Dashed)
interface AddJobPostingCardProps {
  readonly onClick: () => void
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
