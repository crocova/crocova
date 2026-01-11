"use client"

import { useCallback, useRef, useState } from "react"

import { Button } from "@/components/ui-v3/atoms/button"
import { GlobeIcon, PlusIcon, TrashIcon } from "@/components/ui-v3/atoms/icons"
import { Input } from "@/components/ui-v3/atoms/input"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

// Accepted image MIME types
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

interface HeroImageUploadProps {
  readonly currentImageUrl?: string | null
  readonly overlayColor?: string
  readonly overlayOpacity?: number
  readonly onUpload: (file: File) => Promise<void>
  readonly onDelete?: () => Promise<void>
  readonly onUrlChange: (url: string) => void
  readonly disabled?: boolean
  readonly maxSizeMB?: number
  readonly className?: string
}

export function HeroImageUpload({
  currentImageUrl,
  overlayColor = "#000000",
  overlayOpacity = 0.5,
  onUpload,
  onDelete,
  onUrlChange,
  disabled = false,
  maxSizeMB = 5,
  className,
}: HeroImageUploadProps) {
  const t = useTranslations()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [urlInputValue, setUrlInputValue] = useState("")

  const handleFileSelect = useCallback(
    async (file: File) => {
      setError(null)

      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        setError(t("careerPage.branding.invalidImageType"))
        return
      }

      const maxSizeBytes = maxSizeMB * 1024 * 1024
      if (file.size > maxSizeBytes) {
        setError(t("careerPage.branding.imageTooLarge", { size: maxSizeMB.toString() }))
        return
      }

      // Create local preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string)
      }
      reader.readAsDataURL(file)

      setIsUploading(true)
      try {
        await onUpload(file)
        setPreviewUrl(null) // Clear preview after successful upload
      } catch (err) {
        setError(err instanceof Error ? err.message : t("careerPage.branding.uploadFailed"))
        setPreviewUrl(null)
      } finally {
        setIsUploading(false)
      }
    },
    [maxSizeMB, onUpload, t]
  )

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
    e.target.value = ""
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)

      const file = e.dataTransfer.files?.[0]
      if (file) {
        handleFileSelect(file)
      }
    },
    [handleFileSelect]
  )

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleDelete = async () => {
    if (!onDelete) return

    setIsDeleting(true)
    setError(null)
    try {
      await onDelete()
      setPreviewUrl(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : t("careerPage.branding.deleteFailed"))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleUrlSubmit = () => {
    if (urlInputValue.trim()) {
      onUrlChange(urlInputValue.trim())
      setUrlInputValue("")
      setShowUrlInput(false)
    }
  }

  const displayUrl = previewUrl || currentImageUrl
  const hasImage = Boolean(displayUrl)

  return (
    <div className={cn("space-y-3", className)}>
      {/* Upload Area */}
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border-2 border-dashed transition-all",
          dragOver ? "border-purple-500 bg-purple-50" : "border-gray-200 bg-gray-50",
          !disabled && !hasImage && "cursor-pointer hover:border-purple-400 hover:bg-purple-50/50",
          hasImage && "border-solid border-gray-200"
        )}
        onClick={() => !disabled && !hasImage && fileInputRef.current?.click()}
        onDrop={!disabled ? handleDrop : undefined}
        onDragOver={!disabled ? handleDragOver : undefined}
        onDragLeave={!disabled ? handleDragLeave : undefined}
      >
        {hasImage ? (
          // Image Preview with Overlay
          <div className="relative aspect-[16/9]">
            {/* Background Image */}
            {/* eslint-disable-next-line crocova/no-html-in-compositions -- Use native img for dynamic URL previews */}
            <img
              src={displayUrl!}
              alt={t("careerPage.branding.heroBackgroundAlt")}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none"
              }}
            />
            {/* Overlay Preview */}
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: overlayColor,
                opacity: overlayOpacity,
              }}
            />
            {/* Sample Text to Show Readability */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <p className="text-lg font-bold drop-shadow-lg">
                  {t("careerPage.branding.previewWithOverlay")}
                </p>
                <p className="text-sm opacity-90 drop-shadow">
                  {t("careerPage.branding.textReadabilityCheck")}
                </p>
              </div>
            </div>
          </div>
        ) : (
          // Empty State - Upload Prompt
          <div className="flex aspect-[16/9] flex-col items-center justify-center p-6">
            <div className="mb-3 rounded-full bg-purple-100 p-3">
              <PlusIcon size="md" className="text-purple-600" />
            </div>
            <p className="mb-1 text-sm font-medium text-gray-700">
              {t("careerPage.branding.dragDropHint")}
            </p>
            <p className="text-xs text-gray-500">{t("careerPage.branding.imageRequirements")}</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {!disabled && (
        <div className="flex flex-wrap items-center gap-2">
          {hasImage ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isDeleting}
                isLoading={isUploading}
                loadingText={t("common.uploading")}
              >
                <PlusIcon size="xs" className="mr-1.5" />
                {t("careerPage.branding.changeImage")}
              </Button>
              {onDelete && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDelete}
                  disabled={isUploading || isDeleting}
                  isLoading={isDeleting}
                  loadingText={t("common.removing")}
                  className="text-red-600 hover:bg-red-50"
                >
                  <TrashIcon size="xs" className="mr-1.5" />
                  {t("common.remove")}
                </Button>
              )}
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                isLoading={isUploading}
                loadingText={t("common.uploading")}
              >
                <PlusIcon size="xs" className="mr-1.5" />
                {t("careerPage.branding.uploadImage")}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUrlInput(!showUrlInput)}
                disabled={isUploading}
              >
                <GlobeIcon size="xs" className="mr-1.5" />
                {t("careerPage.branding.orPasteUrl")}
              </Button>
            </>
          )}
        </div>
      )}

      {/* URL Input (Toggle) */}
      {showUrlInput && !hasImage && (
        <div className="flex gap-2">
          <Input
            type="text"
            value={urlInputValue}
            onChange={(e) => setUrlInputValue(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="flex-1"
            onKeyDown={(e) => e.key === "Enter" && handleUrlSubmit()}
          />
          <Button size="sm" onClick={handleUrlSubmit} disabled={!urlInputValue.trim()}>
            {t("common.apply")}
          </Button>
        </div>
      )}

      {/* Error Message */}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Hidden File Input */}
      <Input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled || isUploading}
      />
    </div>
  )
}
