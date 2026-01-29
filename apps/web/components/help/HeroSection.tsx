"use client"

import { ReactNode } from "react"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { cn } from "@/lib/utils"

import { SearchBar } from "./SearchBar"

interface HeroSectionProps {
  readonly title: string
  readonly subtitle?: string
  readonly showSearch?: boolean
  readonly searchPlaceholder?: string
  readonly onSearch?: (query: string) => void
  readonly children?: ReactNode
  readonly className?: string
}

export function HeroSection({
  title,
  subtitle,
  showSearch = false,
  searchPlaceholder,
  onSearch,
  children,
  className,
}: HeroSectionProps) {
  return (
    <div
      className={cn(
        "not-prose relative mb-12 overflow-hidden rounded-sm bg-[#80018a] px-8 py-12 text-center text-white shadow-sm sm:py-16",
        className
      )}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="hero-pattern"
              x="0"
              y="0"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="20" cy="20" r="2" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-pattern)" />
        </svg>
      </div>

      <div className="relative">
        <Heading level={1} size="3xl" className="mb-3 text-white">
          {title}
        </Heading>
        {subtitle && <p className="mx-auto mb-8 max-w-2xl text-lg text-white/80">{subtitle}</p>}
        {showSearch && (
          <div className="mx-auto max-w-xl">
            <SearchBar
              placeholder={searchPlaceholder}
              onSearch={onSearch}
              className="[&_input]:border-white/20 [&_input]:bg-white/10 [&_input]:text-white [&_input]:placeholder-white/60 [&_input]:focus:border-white/40 [&_input]:focus:ring-white/20 [&_svg]:text-white/60"
            />
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
