"use client"

import React from "react"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon } from "../../atoms/icons"
import type { CalendarInterviewer, CalendarView } from "./types"
import { formatMonthYear, formatWeekRange } from "./utils"

interface CalendarHeaderProps {
  readonly currentDate: Date
  readonly view: CalendarView
  readonly onPrevious: () => void
  readonly onNext: () => void
  readonly onViewChange: (view: CalendarView) => void
  readonly interviewers?: CalendarInterviewer[]
  readonly selectedInterviewerIds?: string[]
  readonly onFilterInterviewers?: (ids: string[]) => void
  readonly showFilter?: boolean
}

export function CalendarHeader({
  currentDate,
  view,
  onPrevious,
  onNext,
  onViewChange,
  interviewers,
  selectedInterviewerIds,
  onFilterInterviewers,
  showFilter = true,
}: CalendarHeaderProps) {
  const t = useTranslations()

  const title = view === "month" ? formatMonthYear(currentDate) : formatWeekRange(currentDate)

  return (
    <div className="mb-4 flex items-center justify-between">
      {/* Navigation */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onPrevious}
          className="h-8 w-8 p-0"
          title={t("calendar.previous")}
        >
          <ChevronLeftIcon size="sm" />
        </Button>

        <Heading as="h2" className="min-w-[200px] text-center text-lg font-semibold text-gray-900">
          {title}
        </Heading>

        <Button
          variant="ghost"
          size="sm"
          onClick={onNext}
          className="h-8 w-8 p-0"
          title={t("calendar.next")}
        >
          <ChevronRightIcon size="sm" />
        </Button>
      </div>

      {/* View Toggle + Filter */}
      <div className="flex items-center gap-3">
        {/* View Toggle */}
        <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
          <Button
            variant="ghost"
            onClick={() => onViewChange("week")}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              view === "week"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {t("calendar.week")}
          </Button>
          <Button
            variant="ghost"
            onClick={() => onViewChange("month")}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              view === "month"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {t("calendar.month")}
          </Button>
        </div>

        {/* Filter Dropdown */}
        {showFilter && interviewers && interviewers.length > 0 && onFilterInterviewers && (
          <InterviewerFilter
            interviewers={interviewers}
            selectedIds={selectedInterviewerIds || []}
            onFilterChange={onFilterInterviewers}
          />
        )}
      </div>
    </div>
  )
}

interface InterviewerFilterProps {
  readonly interviewers: CalendarInterviewer[]
  readonly selectedIds: string[]
  readonly onFilterChange: (ids: string[]) => void
}

function InterviewerFilter({ interviewers, selectedIds, onFilterChange }: InterviewerFilterProps) {
  const t = useTranslations()
  const [isOpen, setIsOpen] = React.useState(false)

  const allSelected = selectedIds.length === 0 || selectedIds.length === interviewers.length

  const toggleInterviewer = (id: string) => {
    if (allSelected) {
      // If all selected, switch to just this one
      onFilterChange([id])
    } else if (selectedIds.includes(id)) {
      // Remove this one
      const newIds = selectedIds.filter((i) => i !== id)
      // If none left, show all
      onFilterChange(newIds.length === 0 ? [] : newIds)
    } else {
      // Add this one
      onFilterChange([...selectedIds, id])
    }
  }

  const selectAll = () => {
    onFilterChange([])
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2"
      >
        <span>{t("calendar.filter")}</span>
        <svg
          className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </Button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />

          {/* Dropdown */}
          <div className="absolute top-full right-0 z-20 mt-1 w-56 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
            <Button
              variant="ghost"
              onClick={selectAll}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50 ${
                allSelected ? "text-primary font-medium" : "text-gray-700"
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded border ${
                  allSelected ? "border-primary bg-primary" : "border-gray-300"
                }`}
              >
                {allSelected && (
                  <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </span>
              {t("calendar.allInterviewers")}
            </Button>

            <div className="my-1 border-t border-gray-100" />

            {interviewers.map((interviewer) => {
              const isSelected = allSelected || selectedIds.includes(interviewer.id)
              return (
                <Button
                  key={interviewer.id}
                  variant="ghost"
                  onClick={() => toggleInterviewer(interviewer.id)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50 ${
                    isSelected ? "font-medium" : "text-gray-600"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border ${
                      isSelected ? "border-primary bg-primary" : "border-gray-300"
                    }`}
                  >
                    {isSelected && (
                      <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </span>
                  {interviewer.name}
                </Button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
