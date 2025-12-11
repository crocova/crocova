"use client"

import { useCallback, useState } from "react"

import { cn } from "@/lib/utils"

export interface VariableChipProps {
  readonly variableKey: string
  readonly syntax: string
  readonly onRemove: () => void
  readonly draggable?: boolean
  readonly onDragStart?: (e: React.DragEvent) => void
  readonly onDragEnd?: (e: React.DragEvent) => void
  readonly className?: string
}

export function VariableChip({
  variableKey,
  syntax,
  onRemove,
  draggable = true,
  onDragStart,
  onDragEnd,
  className,
}: VariableChipProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      setIsDragging(true)
      e.dataTransfer.setData("text/plain", syntax)
      e.dataTransfer.setData("application/x-variable-chip", variableKey)
      e.dataTransfer.effectAllowed = "move"
      onDragStart?.(e)
    },
    [syntax, variableKey, onDragStart]
  )

  const handleDragEnd = useCallback(
    (e: React.DragEvent) => {
      setIsDragging(false)
      onDragEnd?.(e)
    },
    [onDragEnd]
  )

  const handleRemoveClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      onRemove()
    },
    [onRemove]
  )

  return (
    <span
      contentEditable={false}
      draggable={draggable}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      data-variable={variableKey}
      className={cn(
        "variable-chip",
        "group/chip relative inline-flex items-center gap-1",
        "mx-0.5 rounded-full px-2 py-0.5",
        "bg-purple-100 text-purple-700",
        "text-xs font-medium whitespace-nowrap",
        "cursor-grab select-none",
        "transition-all duration-150",
        "hover:bg-purple-200",
        isDragging && "cursor-grabbing opacity-50",
        className
      )}
    >
      <span className="pointer-events-none">{syntax}</span>
      <button
        type="button"
        onClick={handleRemoveClick}
        className={cn(
          "absolute -top-1 -right-1",
          "flex h-3.5 w-3.5 items-center justify-center rounded-full",
          "bg-red-100 text-red-500",
          "opacity-0 transition-opacity group-hover/chip:opacity-100",
          "hover:bg-red-200 hover:text-red-600",
          "focus:ring-1 focus:ring-red-400 focus:outline-none"
        )}
        aria-label={`Remove ${syntax}`}
      >
        <svg
          className="h-2.5 w-2.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </span>
  )
}
