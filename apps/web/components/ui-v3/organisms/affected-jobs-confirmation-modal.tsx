"use client"

import type { AffectedJobDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { BriefcaseIcon, WarningIcon } from "../atoms/icons"
import { List, ListItem } from "../atoms/list"
import { Modal } from "../molecules/modal"

export interface AffectedJobsConfirmationModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onConfirm: () => void | Promise<void>
  readonly jobs: AffectedJobDto[]
  readonly isLoading?: boolean
  readonly isSaving?: boolean
}

const statusColors = {
  DRAFT: "bg-gray-100 text-gray-600",
  PUBLISHED: "bg-green-100 text-green-700",
  CLOSED: "bg-amber-100 text-amber-700",
}

function renderJobsContent(
  isLoading: boolean,
  hasJobs: boolean,
  jobs: AffectedJobDto[],
  t: ReturnType<typeof useTranslations>
) {
  if (isLoading) {
    return (
      <div className="mt-4 flex items-center justify-center py-8">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-purple-600" />
        <span className="ml-2 text-sm text-gray-500">{t("common.loading")}</span>
      </div>
    )
  }

  if (!hasJobs) {
    return null
  }

  return (
    <div className="mt-4 max-h-[300px] overflow-y-auto rounded-sm border border-gray-200">
      <List className="divide-y divide-gray-100" spacing="sm">
        {jobs.map((job) => (
          <ListItem key={job.id} className="flex items-center justify-between px-3 py-2 text-left">
            <div className="flex min-w-0 items-center gap-2">
              <BriefcaseIcon size="xs" className="shrink-0 text-gray-400" />
              <span className="truncate text-sm text-gray-700">{job.title}</span>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                statusColors[job.status]
              )}
            >
              {t(`jobPostings.status.${job.status.toLowerCase()}`)}
            </span>
          </ListItem>
        ))}
      </List>
    </div>
  )
}

export function AffectedJobsConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  jobs,
  isLoading = false,
  isSaving = false,
}: AffectedJobsConfirmationModalProps) {
  const t = useTranslations()
  const hasJobs = jobs.length > 0

  const handleConfirm = async () => {
    await onConfirm()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={false} size="md">
      <div className="text-center">
        {/* Icon */}
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
          <WarningIcon size="md" className="text-amber-600" />
        </div>

        {/* Title */}
        <Heading level={3} className="mt-4">
          {t("jobQuestions.confirmSave.title")}
        </Heading>

        {/* Message */}
        <p className="mt-2 text-sm text-gray-500">
          {hasJobs
            ? t("jobQuestions.confirmSave.messageWithJobs", { count: jobs.length })
            : t("jobQuestions.confirmSave.messageNoJobs")}
        </p>

        {/* Jobs List */}
        {renderJobsContent(isLoading, hasJobs, jobs, t)}

        {/* Confirmation text */}
        {hasJobs && (
          <p className="mt-3 text-xs text-gray-400">
            {t("jobQuestions.confirmSave.confirmationHint")}
          </p>
        )}

        {/* Actions */}
        <div className="mt-6 flex justify-center gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isSaving || isLoading}
            isLoading={isSaving}
          >
            {t("jobQuestions.confirmSave.confirm")}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
