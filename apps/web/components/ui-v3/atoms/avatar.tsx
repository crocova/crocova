import Image from "next/image"

import { cn } from "@/lib/utils"

interface AvatarProps {
  readonly src?: string | null
  readonly alt?: string
  readonly fallback?: string
  readonly size?: "sm" | "md" | "lg"
  readonly className?: string
}

const sizeClasses = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
}

export function Avatar({
  src,
  alt = "User avatar",
  fallback,
  size = "md",
  className,
}: AvatarProps) {
  const sizeClass = sizeClasses[size]

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-purple-100 font-medium text-purple-700",
        sizeClass,
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          sizes={size === "lg" ? "48px" : size === "md" ? "40px" : "32px"}
        />
      ) : (
        <span>{fallback || alt.slice(0, 2).toUpperCase()}</span>
      )}
    </div>
  )
}
