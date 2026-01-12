"use client"

import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"
import type {
  InterviewStatus,
  ParticipantStatus,
  ScheduledInterviewWithParticipantsDto,
} from "@/types/interview-template"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import {
  CalendarIcon,
  CheckIcon,
  CloseIcon,
  EyeIcon,
  MoreVerticalIcon,
  PhoneIcon,
  UserIcon,
  VideoIcon,
} from "../atoms/icons"
import { DataTable, type DataTableColumn } from "../organisms/data-table"

export type SortColumn = "candidate" | "title" | "scheduledAt" | "status" | "createdAt"
export type SortDirection = "asc" | "desc"

interface InterviewTableProps {
  readonly interviews: ScheduledInterviewWithParticipantsDto[]
  readonly onViewDetails: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onReschedule: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onCancel: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onComplete: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly onMarkNoShow: (interview: ScheduledInterviewWithParticipantsDto) => void
  readonly canManage: boolean
  readonly sortColumn: SortColumn | null
  readonly sortDirection: SortDirection
  readonly onSort: (column: SortColumn) => void
  // Pagination props
  readonly totalItems?: number
  readonly currentPage?: number
  readonly itemsPerPage?: number
  readonly onPageChange?: (page: number) => void
  readonly onItemsPerPageChange?: (itemsPerPage: number) => void
  // Loading state
  readonly isRefreshing?: boolean
  // Empty state
  readonly emptyState?: React.ReactNode
}

// Action menu component
function ActionMenu({
  interview,
  onViewDetails,
  onReschedule,
  onCancel,
  onComplete,
  onMarkNoShow,
}: {
  readonly interview: ScheduledInterviewWithParticipantsDto
  readonly onViewDetails: () => void
  readonly onReschedule: () => void
  readonly onCancel: () => void
  readonly onComplete: () => void
  readonly onMarkNoShow: () => void
}) {
  const t = useTranslations()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const isScheduled = interview.status === "SCHEDULED" || interview.status === "RESCHEDULED"

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [])

  return (
    <div ref={menuRef} className="relative">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={(e) => {
          e.stopPropagation()
          setIsOpen(!isOpen)
        }}
      >
        <MoreVerticalIcon size="sm" />
      </Button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-1 w-48 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
          <Button
            variant="ghost"
            size="sm"
            className="flex w-full items-center justify-start gap-2 rounded-none px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
            onClick={(e) => {
              e.stopPropagation()
              onViewDetails()
              setIsOpen(false)
            }}
          >
            <EyeIcon size="sm" />
            {t("interviews.actions.viewDetails")}
          </Button>

          {isScheduled && (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="flex w-full items-center justify-start gap-2 rounded-none px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                onClick={(e) => {
                  e.stopPropagation()
                  onReschedule()
                  setIsOpen(false)
                }}
              >
                <CalendarIcon size="sm" />
                {t("interviews.actions.reschedule")}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="flex w-full items-center justify-start gap-2 rounded-none px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                onClick={(e) => {
                  e.stopPropagation()
                  onComplete()
                  setIsOpen(false)
                }}
              >
                <CheckIcon size="sm" />
                {t("interviews.actions.markComplete")}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="flex w-full items-center justify-start gap-2 rounded-none px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                onClick={(e) => {
                  e.stopPropagation()
                  onMarkNoShow()
                  setIsOpen(false)
                }}
              >
                <UserIcon size="sm" />
                {t("interviews.actions.markNoShow")}
              </Button>

              <div className="my-1 border-t border-gray-100" />

              <Button
                variant="ghost"
                size="sm"
                className="flex w-full items-center justify-start gap-2 rounded-none px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                onClick={(e) => {
                  e.stopPropagation()
                  onCancel()
                  setIsOpen(false)
                }}
              >
                <CloseIcon size="sm" />
                {t("interviews.actions.cancel")}
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function InterviewTable({
  interviews,
  onViewDetails,
  onReschedule,
  onCancel,
  onComplete,
  onMarkNoShow,
  canManage,
  sortColumn,
  sortDirection,
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  isRefreshing,
  emptyState,
}: InterviewTableProps) {
  const t = useTranslations()
  const params = useParams()
  const locale = params.locale as string

  const statusConfig: Record<
    InterviewStatus,
    { label: string; variant: "success" | "warning" | "error" | "info" | "neutral" }
  > = {
    PENDING_SCHEDULING: { label: t("interviews.status.pendingScheduling"), variant: "warning" },
    SCHEDULED: { label: t("interviews.status.scheduled"), variant: "info" },
    RESCHEDULED: { label: t("interviews.status.rescheduled"), variant: "warning" },
    CANCELLED: { label: t("interviews.status.cancelled"), variant: "neutral" },
    COMPLETED: { label: t("interviews.status.completed"), variant: "success" },
    NO_SHOW: { label: t("interviews.status.noShow"), variant: "error" },
  }

  const participantStatusIcon = (status: ParticipantStatus) => {
    switch (status) {
      case "ACCEPTED":
        return <CheckIcon size="xs" className="text-green-500" />
      case "DECLINED":
        return <CloseIcon size="xs" className="text-red-500" />
      case "TENTATIVE":
        return <span className="text-yellow-500">?</span>
      default:
        return <span className="text-gray-400">-</span>
    }
  }

  const formatDateTime = (date: string | null) => {
    if (!date) return "-"
    const d = new Date(date)
    return d.toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    })
  }

  const formatIcon = (format: string) => {
    switch (format) {
      case "VIDEO_CALL":
        return <VideoIcon size="sm" className="text-gray-400" />
      case "PHONE":
        return <PhoneIcon size="sm" className="text-gray-400" />
      default:
        return <UserIcon size="sm" className="text-gray-400" />
    }
  }

  const columns: DataTableColumn<ScheduledInterviewWithParticipantsDto>[] = [
    {
      key: "candidate",
      header: t("interviews.table.candidate"),
      sortable: true,
      alwaysVisible: true,
      width: "200px",
      render: (interview) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">{interview.candidateName}</span>
          <span className="text-xs text-gray-500">{interview.candidateEmail}</span>
        </div>
      ),
      exportValue: (interview) => interview.candidateName,
    },
    {
      key: "title",
      header: t("interviews.table.title"),
      sortable: true,
      width: "200px",
      render: (interview) => (
        <div className="flex items-center gap-2">
          {formatIcon(interview.format)}
          <span className="text-sm text-gray-700">{interview.title}</span>
        </div>
      ),
      exportValue: (interview) => interview.title,
    },
    {
      key: "scheduledAt",
      header: t("interviews.table.dateTime"),
      sortable: true,
      width: "200px",
      render: (interview) => (
        <span className="text-sm text-gray-500">{formatDateTime(interview.scheduledAt)}</span>
      ),
    },
    {
      key: "status",
      header: t("interviews.table.status"),
      sortable: true,
      width: "140px",
      render: (interview) => {
        const status = statusConfig[interview.status]
        return <Badge variant={status.variant}>{status.label}</Badge>
      },
    },
    {
      key: "participants",
      header: t("interviews.table.interviewers"),
      sortable: false,
      width: "200px",
      render: (interview) => (
        <div className="flex flex-wrap gap-1">
          {interview.participants.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs"
              title={`${p.user.name} - ${p.status}`}
            >
              {participantStatusIcon(p.status)}
              <span className="max-w-[80px] truncate">{p.user.name || p.user.email}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      key: "createdAt",
      header: t("interviews.table.created"),
      sortable: true,
      width: "140px",
      render: (interview) => (
        <span className="text-sm text-gray-500">
          {new Date(interview.createdAt).toLocaleDateString(locale, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      ),
    },
  ]

  const renderActions = (interview: ScheduledInterviewWithParticipantsDto) => (
    <ActionMenu
      interview={interview}
      onViewDetails={() => onViewDetails(interview)}
      onReschedule={() => onReschedule(interview)}
      onCancel={() => onCancel(interview)}
      onComplete={() => onComplete(interview)}
      onMarkNoShow={() => onMarkNoShow(interview)}
    />
  )

  return (
    <DataTable
      data={interviews}
      columns={columns}
      getRowKey={(interview) => interview.id}
      tableId="interviews"
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={(column) => onSort(column as SortColumn)}
      onRowClick={(interview) => onViewDetails(interview)}
      renderActions={canManage ? renderActions : undefined}
      totalItems={totalItems}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      onPageChange={onPageChange}
      onItemsPerPageChange={onItemsPerPageChange}
      isRefreshing={isRefreshing}
      emptyState={emptyState}
    />
  )
}
