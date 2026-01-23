"use client"

import { ReactNode } from "react"
import { useParams } from "next/navigation"

import { Link } from "@/components/ui-v3/atoms/link"
import { cn } from "@/lib/utils"

interface QuickLinkProps {
  readonly href: string
  readonly title: string
  readonly description?: string
  readonly icon?: ReactNode
  readonly className?: string
}

export function QuickLink({ href, title, description, icon, className }: QuickLinkProps) {
  const { locale } = useParams()

  const fullHref = href.startsWith("/") ? `/${locale}${href}` : href

  return (
    <Link
      href={fullHref}
      className={cn(
        "flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-4 transition-colors hover:border-[#80018a]/30 hover:bg-[#80018a]/5",
        description && "flex-col items-start",
        className
      )}
    >
      {icon && <span className="h-5 w-5 flex-shrink-0 text-[#80018a]">{icon}</span>}
      <div className={cn(description ? "flex flex-col" : "")}>
        <span className="text-sm font-medium text-gray-900">{title}</span>
        {description && <span className="text-xs text-gray-600">{description}</span>}
      </div>
    </Link>
  )
}
