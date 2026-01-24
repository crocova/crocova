"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

interface VideoEmbedProps {
  readonly type: "youtube" | "vimeo"
  readonly videoId: string
  readonly title?: string
  readonly thumbnail?: string
  readonly className?: string
}

export function VideoEmbed({ type, videoId, title, thumbnail, className }: VideoEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(false)

  const getEmbedUrl = () => {
    switch (type) {
      case "youtube":
        return `https://www.youtube.com/embed/${videoId}?autoplay=1`
      case "vimeo":
        return `https://player.vimeo.com/video/${videoId}?autoplay=1`
      default:
        return ""
    }
  }

  const getThumbnailUrl = () => {
    if (thumbnail) return thumbnail
    switch (type) {
      case "youtube":
        return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      case "vimeo":
        return "" // Vimeo requires API call for thumbnail
      default:
        return ""
    }
  }

  return (
    <figure className={cn("not-prose my-8", className)}>
      <div className="relative aspect-video overflow-hidden rounded-sm border border-gray-200 bg-gray-900 shadow-sm">
        {isPlaying ? (
          <iframe
            src={getEmbedUrl()}
            title={title || "Video"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            onClick={() => setIsPlaying(true)}
            className="group absolute inset-0 flex items-center justify-center"
          >
            {/* Thumbnail */}
            {getThumbnailUrl() && (
              <img
                src={getThumbnailUrl()}
                alt={title || "Video thumbnail"}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            {/* Overlay */}
            <div className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/40" />

            {/* Play button */}
            <div className="relative flex h-20 w-20 items-center justify-center rounded-sm bg-[#80018a] shadow-sm transition-transform group-hover:scale-110">
              <svg className="ml-1 h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </button>
        )}
      </div>
      {title && <figcaption className="mt-3 text-center text-sm text-gray-500">{title}</figcaption>}
    </figure>
  )
}
