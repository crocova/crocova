import * as React from "react"

import { Label } from "@/components/ui-v3/atoms/label"
import { cn } from "@/lib/utils"

interface FormFieldProps {
  readonly label: string
  readonly error?: string
  readonly hint?: string
  readonly required?: boolean
  readonly children: React.ReactNode
  readonly className?: string
}

export function FormField({ label, error, hint, required, children, className }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label>
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </Label>
      {children}
      {hint && !error && <span className="font-secondary text-xs text-gray-500">{hint}</span>}
      {error && (
        <span className="font-secondary text-xs text-red-600" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
