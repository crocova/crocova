import Image from "next/image"

import { useTranslations } from "@/lib/i18n"

interface LogoProps {
  readonly size?: "sm" | "sidebar" | "md" | "lg" | "xl"
  readonly className?: string
}

const sizeMap = {
  sm: 32,
  sidebar: 40,
  md: 48,
  lg: 64,
  xl: 96,
}

export function Logo({ size = "md", className }: LogoProps) {
  const t = useTranslations()
  const dimensions = sizeMap[size]

  return (
    <div
      style={{ width: dimensions, height: dimensions, position: "relative" }}
      className={className}
    >
      <Image
        src="/logo.svg"
        alt={t("common.logoAlt")}
        width={dimensions}
        height={dimensions}
        style={{ width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%" }}
        priority={size === "sm"} // Only preload small logos used in headers
      />
    </div>
  )
}
