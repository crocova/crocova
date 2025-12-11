import * as React from "react"

import { cn } from "@/lib/utils"

export interface SwitchProps {
  readonly checked: boolean
  readonly onChange: (checked: boolean) => void
  readonly disabled?: boolean
  readonly size?: "sm" | "md"
  readonly className?: string
  readonly id?: string
  readonly "aria-label"?: string
}

const sizeMap = {
  sm: {
    track: "h-5 w-9",
    thumb: "h-4 w-4",
    translate: "translate-x-4",
  },
  md: {
    track: "h-6 w-11",
    thumb: "h-5 w-5",
    translate: "translate-x-5",
  },
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    { checked, onChange, disabled = false, size = "md", className, id, "aria-label": ariaLabel },
    ref
  ) => {
    const sizes = sizeMap[size]

    return (
      <button
        ref={ref}
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out",
          "focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-purple-600" : "bg-gray-200",
          sizes.track,
          className
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
            checked ? sizes.translate : "translate-x-0",
            sizes.thumb
          )}
        />
      </button>
    )
  }
)
Switch.displayName = "Switch"

export { Switch }
