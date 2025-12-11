import * as React from "react"

import { cn } from "@/lib/utils"

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  /** Optional spacing between form elements */
  readonly spacing?: "sm" | "md" | "lg"
}

const spacingStyles = {
  sm: "space-y-4",
  md: "space-y-6",
  lg: "space-y-8",
}

const Form = React.forwardRef<HTMLFormElement, FormProps>(
  ({ className, spacing = "md", children, ...props }, ref) => {
    return (
      <form ref={ref} className={cn(spacingStyles[spacing], className)} {...props}>
        {children}
      </form>
    )
  }
)
Form.displayName = "Form"

export { Form }
