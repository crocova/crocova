import * as React from "react"

import { Label } from "@/components/ui-v3/atoms/label"
import { cn } from "@/lib/utils"

interface FormFieldProps {
  label: string
  error?: string
  required?: boolean
  children: React.ReactNode
  className?: string
}

export function FormField({ label, error, required, children, className }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label>
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </Label>
      {children}
      {error && (
        <span className="font-secondary text-xs text-red-600" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
