"use client"

import { ReactNode } from "react"
import { useParams } from "next/navigation"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { Link } from "@/components/ui-v3/atoms/link"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { cn } from "@/lib/utils"

type FeatureCardVariant = "default" | "success" | "info" | "primary" | "warning"

interface FeatureCardProps {
  readonly icon: ReactNode
  readonly title: string
  readonly description: string
  readonly href?: string
  readonly linkText?: string
  readonly variant?: FeatureCardVariant
  readonly className?: string
}

const variantStyles: Record<
  FeatureCardVariant,
  { container: string; iconBg: string; iconBgHover: string; title: string; description: string }
> = {
  default: {
    container: "bg-white border-gray-200",
    iconBg: "bg-[#80018a]/10 text-[#80018a]",
    iconBgHover: "group-hover:bg-[#80018a]/20",
    title: "text-gray-900",
    description: "text-gray-600",
  },
  success: {
    container: "bg-green-50 border-green-200",
    iconBg: "bg-green-100 text-green-600",
    iconBgHover: "group-hover:bg-green-200",
    title: "text-green-900",
    description: "text-green-800",
  },
  info: {
    container: "bg-blue-50 border-blue-200",
    iconBg: "bg-blue-100 text-blue-600",
    iconBgHover: "group-hover:bg-blue-200",
    title: "text-blue-900",
    description: "text-blue-800",
  },
  primary: {
    container: "bg-[#80018a]/5 border-[#80018a]/20",
    iconBg: "bg-[#80018a]/10 text-[#80018a]",
    iconBgHover: "group-hover:bg-[#80018a]/20",
    title: "text-[#80018a]",
    description: "text-[#80018a]/80",
  },
  warning: {
    container: "bg-amber-50 border-amber-200",
    iconBg: "bg-amber-100 text-amber-600",
    iconBgHover: "group-hover:bg-amber-200",
    title: "text-amber-900",
    description: "text-amber-800",
  },
}

export function FeatureCard({
  icon,
  title,
  description,
  href,
  linkText = "Learn more",
  variant = "default",
  className,
}: FeatureCardProps) {
  const { locale } = useParams()
  const styles = variantStyles[variant]

  const content = (
    <CardContainer
      padding="md"
      shadow={variant === "default" ? "sm" : "none"}
      border
      className={cn(
        "group transition-all duration-200",
        styles.container,
        href && "cursor-pointer hover:shadow-md",
        variant === "default" && href && "hover:border-[#80018a]/30",
        className
      )}
    >
      <div
        className={cn(
          "mb-4 flex h-12 w-12 items-center justify-center rounded-sm transition-colors",
          styles.iconBg,
          styles.iconBgHover
        )}
      >
        {icon}
      </div>
      <Heading level={3} size="md" className={cn("mb-2", styles.title)}>
        {title}
      </Heading>
      <p className={cn("text-sm", styles.description)}>{description}</p>
      {href && (
        <div className="mt-4 flex items-center text-sm font-medium text-[#80018a] transition-colors group-hover:text-[#6a0172]">
          {linkText}
          <svg
            aria-hidden="true"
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
