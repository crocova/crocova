import * as React from "react"
import NextLink from "next/link"

import { cn } from "@/lib/utils"

export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  /** Link destination */
  readonly href: string
  /** Visual variant */
  readonly variant?: "default" | "muted" | "underline" | "nav"
  /** Whether link is external (opens in new tab) */
  readonly external?: boolean
  readonly children?: React.ReactNode
}

const variantStyles = {
  default: "text-[#a800b7] hover:text-[#8a0194]",
  muted: "text-gray-500 hover:text-gray-700",
  underline: "text-[#a800b7] underline underline-offset-4 hover:text-[#8a0194]",
  nav: "text-gray-600 hover:text-gray-900",
}

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ className, href, variant = "default", external, children, ...props }, ref) => {
    const externalProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {}

    const sharedClassName = cn(
      "font-secondary transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2",
      variantStyles[variant],
      className
    )

    // External links or hash links or mailto/tel use regular anchor
    if (
      external ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("http://") ||
      href.startsWith("https://")
    ) {
      return (
        <a ref={ref} href={href} className={sharedClassName} {...externalProps} {...props}>
          {children}
        </a>
      )
    }

    // Internal links use Next.js Link
    return (
      <NextLink ref={ref} href={href} className={sharedClassName} {...props}>
        {children}
      </NextLink>
    )
  }
)
Link.displayName = "Link"

export { Link }
