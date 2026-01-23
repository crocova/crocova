"use client"

import { ReactNode } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { cn } from "@/lib/utils"

interface FeatureCardProps {
  readonly icon: ReactNode
  readonly title: string
  readonly description: string
  readonly href?: string
  readonly linkText?: string
  readonly className?: string
}

export function FeatureCard({
  icon,
  title,
  description,
  href,
  linkText = "Learn more",
  className,
}: FeatureCardProps) {
  const { locale } = useParams()

  const content = (
    <CardContainer
      padding="md"
      shadow="sm"
      border
      className={cn(
        "group transition-all duration-200",
        href && "cursor-pointer hover:border-[#80018a]/30 hover:shadow-md",
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-sm bg-[#80018a]/10 text-[#80018a] transition-colors group-hover:bg-[#80018a]/20">
        {icon}
      </div>
      <h3 className="font-primary mb-2 text-lg font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
      {href && (
        <div className="mt-4 flex items-center text-sm font-medium text-[#80018a] transition-colors group-hover:text-[#6a0172]">
          {linkText}
          <svg
            className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      )}
    </CardContainer>
  )

  if (href) {
    const fullHref = href.startsWith("/") ? `/${locale}${href}` : href
    return <Link href={fullHref}>{content}</Link>
  }

  return content
}
