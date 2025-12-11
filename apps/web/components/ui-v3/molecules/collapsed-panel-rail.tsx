import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { ChevronLeftIcon, ChevronRightIcon } from "../atoms/icons"

export interface CollapsedPanelRailProps {
  readonly side: "left" | "right"
  readonly label: string
  readonly onExpand: () => void
  readonly expandTooltip: string
}

/**
 * Collapsed panel rail with expand button and vertical label.
 * Shown when either the form or preview panel is collapsed.
 *
 * Features:
 * - Thin vertical rail (56px wide)
 * - Circular expand button with hover effects
 * - Vertical text label
 * - Side-specific styling (border, icon direction, text rotation)
 *
 * @param side - Which side of the screen ("left" for form, "right" for preview)
 * @param label - Vertical text label
 * @param onExpand - Callback to expand the panel
 * @param expandTooltip - Tooltip text for expand button
 *
 * @example
 * ```tsx
 * {collapsedPanel === "form" && (
 *   <CollapsedPanelRail
 *     side="left"
 *     label="Form"
 *     onExpand={() => expandPanel("form")}
 *     expandTooltip="Show form"
 *   />
 * )}
 * ```
 */
export function CollapsedPanelRail({
  side,
  label,
  onExpand,
  expandTooltip,
}: CollapsedPanelRailProps) {
  const isLeft = side === "left"

  return (
    <div
      className={cn(
        "flex w-14 flex-col items-center bg-gray-100/80 pt-6",
        isLeft ? "border-r border-gray-200" : "border-l border-gray-200"
      )}
    >
      <Button
        type="button"
        variant="ghost"
        onClick={onExpand}
        className={cn(
          "h-auto rounded-sm border border-gray-200 bg-white p-2.5 shadow-sm",
          "hover:border-purple-200 hover:bg-purple-50 hover:shadow-md",
          "group transition-all duration-150"
        )}
        title={expandTooltip}
      >
        {isLeft ? (
          <ChevronRightIcon
            size="sm"
            className="text-gray-500 transition-colors group-hover:text-purple-600"
          />
        ) : (
          <ChevronLeftIcon
            size="sm"
            className="text-gray-500 transition-colors group-hover:text-purple-600"
          />
        )}
      </Button>

      <span
        className={cn(
          "mt-3 text-xs font-medium text-gray-400 [writing-mode:vertical-rl]",
          // Right side text needs 180deg rotation for correct orientation
          !isLeft && "rotate-180"
        )}
      >
        {label}
      </span>
    </div>
  )
}
