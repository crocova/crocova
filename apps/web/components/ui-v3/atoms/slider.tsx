import * as React from "react"

import { cn } from "@/lib/utils"

export interface SliderProps {
  readonly value: number
  readonly onChange: (value: number) => void
  readonly min?: number
  readonly max?: number
  readonly step?: number
  readonly disabled?: boolean
  readonly showLabels?: boolean
  readonly showValue?: boolean
  readonly className?: string
}

export function Slider({
  value,
  onChange,
  min = 1,
  max = 5,
  step = 1,
  disabled = false,
  showLabels = true,
  showValue = true,
  className,
}: SliderProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseInt(e.target.value, 10))
  }

  // Calculate percentage for custom styling
  const percentage = ((value - min) / (max - min)) * 100

  return (
    <div className={cn("w-full", className)}>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          className={cn(
            "h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200",
            "focus:ring-2 focus:ring-[#a800b7] focus:ring-offset-2 focus:outline-none",
            "disabled:cursor-not-allowed disabled:opacity-50",
            // Webkit (Chrome, Safari)
            "[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5",
            "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full",
            "[&::-webkit-slider-thumb]:bg-[#a800b7] [&::-webkit-slider-thumb]:shadow-md",
            "[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110",
            "[&::-webkit-slider-thumb]:active:scale-95",
            // Firefox
            "[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5",
            "[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full",
            "[&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#a800b7]",
            "[&::-moz-range-thumb]:shadow-md",
            "[&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:hover:scale-110"
          )}
          style={{
            background: `linear-gradient(to right, #a800b7 ${percentage}%, #e5e7eb ${percentage}%)`,
          }}
        />
      </div>

      {/* Labels */}
      {showLabels && (
        <div className="mt-1 flex justify-between text-xs text-gray-500">
          <span>{min}</span>
          {showValue && (
            <span className="font-medium text-gray-400">{Math.round((min + max) / 2)}</span>
          )}
          <span>{max}</span>
        </div>
      )}
    </div>
  )
}
