import * as React from "react"

import { cn } from "@/lib/utils"

export interface RadioProps {
  readonly checked: boolean
  readonly onCheckedChange?: (checked: boolean) => void
  readonly disabled?: boolean
  readonly className?: string
  readonly id?: string
  readonly name?: string
  readonly "aria-label"?: string
}

const Radio = React.forwardRef<HTMLButtonElement, RadioProps>(
  (
    { checked, onCheckedChange, disabled = false, className, id, name, "aria-label": ariaLabel },
    ref
  ) => {
    return (
      <button
        ref={ref}
        id={id}
        type="button"
        role="radio"
        aria-checked={checked}
        aria-label={ariaLabel}
        data-name={name}
        disabled={disabled}
        onClick={() => onCheckedChange?.(!checked)}
        className={cn(
          "h-5 w-5 shrink-0 rounded-full border-2 transition-colors duration-150",
          "focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "border-purple-600 bg-white" : "border-gray-300 bg-white hover:border-gray-400",
          className
        )}
      >
        {checked && (
          <span className="flex h-full w-full items-center justify-center">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-600" />
          </span>
        )}
      </button>
    )
  }
)
Radio.displayName = "Radio"

export { Radio }
