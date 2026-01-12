"use client"

import * as React from "react"
import Link from "next/link"

import { useNavigationGuard } from "@/contexts/navigation-guard"

type LinkProps = React.ComponentProps<typeof Link>

interface GuardedLinkProps extends Omit<LinkProps, "children"> {
  readonly children: React.ReactNode
}

/**
 * A Link component that checks the NavigationGuard context before navigating.
 * If there are unsaved changes, it will show a confirmation modal instead of navigating.
 *
 * Uses `onNavigate` (not `onClick`) because:
 * - `onClick` executes for ALL click events but doesn't reliably block Next.js navigation
 * - `onNavigate` only runs during client-side (SPA) navigation and actually blocks the router
 *
 * @see https://nextjs.org/docs/app/api-reference/components/link#blocking-navigation
 */
export function GuardedLink({ href, onClick, children, ...props }: GuardedLinkProps) {
  const { requestNavigation } = useNavigationGuard()

  const handleNavigate = (e: { preventDefault: () => void }) => {
    const url = typeof href === "string" ? href : href.pathname || ""
    const allowed = requestNavigation(url)

    if (!allowed) {
      e.preventDefault() // This actually blocks Next.js navigation
    }
  }

  return (
    <Link href={href} onNavigate={handleNavigate} onClick={onClick} {...props}>
      {children}
    </Link>
  )
}
