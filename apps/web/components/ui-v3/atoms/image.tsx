import NextImage from "next/image"

import { cn } from "@/lib/utils"

interface ImageProps {
  readonly src: string
  readonly alt: string
  readonly width?: number
  readonly height?: number
  readonly fill?: boolean
  readonly className?: string
  readonly sizes?: string
  readonly priority?: boolean
  readonly quality?: number
  readonly onError?: () => void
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
  onError,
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
        onError={onError}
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
      onError={onError}
    />
  )
}
