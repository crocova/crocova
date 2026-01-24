"use client"

import { useParams } from "next/navigation"

import { Link } from "@/components/ui-v3/atoms/link"
import { List, ListItem } from "@/components/ui-v3/atoms/list"
import { Nav } from "@/components/ui-v3/atoms/semantic"
import { cn } from "@/lib/utils"

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbsProps {
  readonly items: BreadcrumbItem[]
  readonly className?: string
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const { locale } = useParams()

  if (items.length === 0) return null

  return (
    <Nav
      aria-label="Breadcrumb"
      className={cn("not-prose mb-6 flex items-center text-sm", className)}
    >
      <List as="ol" variant="none" spacing="sm" className="flex items-center gap-1.5 space-y-0">
        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <ListItem key={index} className="flex items-center gap-1.5">
              {index > 0 && (
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              )}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={cn("truncate", isLast ? "font-medium text-gray-900" : "text-gray-500")}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={`/${locale}${item.href}`}
                  variant="nav"
                  className="truncate text-gray-500 hover:text-[#80018a]"
                >
                  {item.label}
                </Link>
              )}
            </ListItem>
          )
        })}
      </List>
    </Nav>
  )
}
