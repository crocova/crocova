import NextImage from "next/image"

import { cn } from "@/lib/utils"

interface ImageProps {
  src: string
  alt: string
  width?: number
  height?: number
  fill?: boolean
  className?: string
  sizes?: string
  priority?: boolean
  quality?: number
}

export function Image({
  src,
  alt,
  width,
  height,
  fill,
  className,
  sizes,
  priority,
  quality,
}: ImageProps) {
  if (fill) {
    return (
      <NextImage
        src={src}
        alt={alt}
        fill
        className={cn("object-cover", className)}
        sizes={sizes}
        priority={priority}
        quality={quality}
      />
    )
  }

  return (
    <NextImage
      src={src}
      alt={alt}
      width={width ?? 0}
      height={height ?? 0}
      className={className}
      sizes={sizes}
      priority={priority}
      quality={quality}
    />
  )
}
