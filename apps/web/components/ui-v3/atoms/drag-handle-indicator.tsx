import { cn } from "@/lib/utils"

interface DragHandleIndicatorProps {
  readonly isInSnapZone: boolean
  readonly position: "top" | "bottom"
}

/**
 * Three-dot visual indicator for resizable drag handles.
 * Shows snap zone state with color changes.
 *
 * @param isInSnapZone - Whether the handle is in a snap zone (changes color)
 * @param position - Position on the drag handle ("top" = top quarter, "bottom" = bottom quarter)
 */
export function DragHandleIndicator({ isInSnapZone, position }: DragHandleIndicatorProps) {
  const dotColor = isInSnapZone ? "bg-purple-400" : "bg-gray-400"

  return (
    <div
      className={cn(
        "pointer-events-none absolute left-1/2 flex -translate-x-1/2 flex-col gap-1 transition-colors duration-150",
        position === "top" ? "top-1/4" : "top-3/4"
      )}
    >
      <div className={cn("h-1 w-1 rounded-full", dotColor)} />
      <div className={cn("h-1 w-1 rounded-full", dotColor)} />
      <div className={cn("h-1 w-1 rounded-full", dotColor)} />
    </div>
  )
}
