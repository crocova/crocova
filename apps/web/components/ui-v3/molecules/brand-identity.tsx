import Link from "next/link"

import { useTranslations } from "@/lib/i18n"

import { Logo } from "../atoms/logo"

interface BrandIdentityProps {
  readonly size?: "sm" | "sidebar" | "md" | "lg"
  readonly theme?: "light" | "dark"
  readonly className?: string
  readonly href?: string
}

const TEXT_SIZE_MAP = {
  sm: "text-xl",
  sidebar: "text-xl",
  md: "text-2xl",
  lg: "text-3xl",
} as const

export function BrandIdentity({
  size = "sm",
  theme = "light",
  className = "",
  href,
}: BrandIdentityProps) {
  const t = useTranslations()

  const textSizeClass = TEXT_SIZE_MAP[size]
  const logoClassName = theme === "dark" ? "brightness-0 invert" : ""

  const content = (
    <div className={`flex items-center gap-3 ${className}`}>
      <Logo size={size} className={logoClassName} />
      <span className={`font-primary ${textSizeClass} font-bold`}>{t("common.brand")}</span>
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="transition-opacity hover:opacity-80">
        {content}
      </Link>
    )
  }

  return content
}
