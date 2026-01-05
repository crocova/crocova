"use client"

import { Button } from "../../atoms/button"
import { getInterviewerColor } from "./constants"
import type { CalendarInterviewer } from "./types"

interface CalendarLegendProps {
  readonly interviewers: CalendarInterviewer[]
  readonly selectedIds?: string[]
  readonly onToggle?: (id: string) => void
}

export function CalendarLegend({ interviewers, selectedIds, onToggle }: CalendarLegendProps) {
  if (interviewers.length === 0) return null

  const allSelected = !selectedIds || selectedIds.length === 0

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3">
      {interviewers.map((interviewer) => {
        const color = getInterviewerColor(interviewer.colorIndex)
        const isSelected = allSelected || selectedIds?.includes(interviewer.id)

        return (
          <Button
            key={interviewer.id}
            variant="ghost"
            onClick={() => onToggle?.(interviewer.id)}
            className={`flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium transition-opacity ${
              isSelected ? "opacity-100" : "opacity-40"
            } ${onToggle ? "cursor-pointer hover:opacity-100" : "cursor-default"}`}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${color.dot}`} />
            <span className="text-gray-700">{interviewer.name}</span>
          </Button>
        )
      })}
    </div>
  )
}
