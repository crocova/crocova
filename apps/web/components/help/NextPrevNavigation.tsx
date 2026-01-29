"use client"

import { useParams } from "next/navigation"

import { Link } from "@/components/ui-v3/atoms/link"
import { Nav } from "@/components/ui-v3/atoms/semantic"
import { cn } from "@/lib/utils"

interface NavigationLink {
  title: string
  href: string
}

interface NextPrevNavigationProps {
  readonly previous?: NavigationLink
  readonly next?: NavigationLink
  readonly className?: string
}

export function NextPrevNavigation({ previous, next, className }: NextPrevNavigationProps) {
  const { locale } = useParams()

  if (!previous && !next) return null

  return (
    <Nav
      className={cn(
        "not-prose mt-12 grid gap-4 border-t border-gray-200 pt-8",
        previous && next ? "grid-cols-2" : "grid-cols-1",
        className
      )}
    >
      {previous && (
        <Link
          href={`/${locale}${previous.href}`}
          variant="nav"
          className="group flex flex-col rounded-sm border border-gray-200 p-4 transition-all hover:border-[#80018a]/30 hover:bg-[#80018a]/5"
        >
          <span className="flex items-center text-sm text-gray-500 transition-colors group-hover:text-[#80018a]">
            <svg
              className="mr-1 h-4 w-4 transition-transform group-hover:-translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Previous
          </span>
          <span className="font-primary mt-1 font-medium text-gray-900 transition-colors group-hover:text-[#80018a]">
            {previous.title}
          </span>
        </Link>
      )}

      {!previous && <div />}

      {next && (
        <Link
          href={`/${locale}${next.href}`}
          variant="nav"
          className="group flex flex-col items-end rounded-sm border border-gray-200 p-4 text-right transition-all hover:border-[#80018a]/30 hover:bg-[#80018a]/5"
        >
          <span className="flex items-center text-sm text-gray-500 transition-colors group-hover:text-[#80018a]">
            Next
            <svg
              className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </span>
          <span className="font-primary mt-1 font-medium text-gray-900 transition-colors group-hover:text-[#80018a]">
            {next.title}
          </span>
        </Link>
      )}
    </Nav>
  )
}
