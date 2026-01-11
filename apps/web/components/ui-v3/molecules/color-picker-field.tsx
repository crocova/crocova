"use client"

import { cn } from "@/lib/utils"

interface ColorPickerFieldProps {
  readonly label: string
  readonly description?: string
  readonly value: string
  readonly onChange: (color: string) => void
  readonly disabled?: boolean
  readonly className?: string
}

export function ColorPickerField({
  label,
  description,
  value,
  onChange,
  disabled = false,
  className,
}: ColorPickerFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {/* eslint-disable-next-line crocova/no-html-in-compositions -- Simple label with minimal styling */}
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {/* eslint-disable-next-line crocova/no-html-in-compositions -- Native color input type not supported by Input atom */}
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="h-10 w-full shrink-0 cursor-pointer rounded-sm border border-gray-200 p-1 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:w-12"
        />
        {/* eslint-disable-next-line crocova/no-html-in-compositions -- Custom hex input with monospace font */}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full rounded-sm border border-gray-300 px-3 py-2 font-mono text-sm focus-visible:border-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-50 sm:min-w-0 sm:flex-1"
          placeholder="#000000"
        />
      </div>
      {description && <p className="text-xs text-gray-500">{description}</p>}
    </div>
  )
}
