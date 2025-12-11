"use client"

import * as React from "react"
import { useCallback, useRef, useState } from "react"

import { Button } from "@/components/ui-v3/atoms/button"
import { Image } from "@/components/ui-v3/atoms/image"
import { Input } from "@/components/ui-v3/atoms/input"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

interface ImageUploadProps {
  readonly currentImageUrl?: string | null
  readonly placeholderText?: string
  readonly altText?: string
  readonly onUpload: (file: File) => Promise<void>
  readonly onDelete?: () => Promise<void>
  readonly disabled?: boolean
  readonly maxSizeMB?: number
  readonly acceptedTypes?: string[]
  readonly className?: string
}

export function ImageUpload({
  currentImageUrl,
  placeholderText = "A",
  altText,
  onUpload,
  onDelete,
  disabled = false,
  maxSizeMB = 5,
  acceptedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"],
  className,
}: ImageUploadProps) {
  const t = useTranslations()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFileSelect = useCallback(
    async (file: File) => {
      setError(null)

      if (!acceptedTypes.includes(file.type)) {
        setError(t("settings.invalidFileType"))
        return
      }

      const maxSizeBytes = maxSizeMB * 1024 * 1024
      if (file.size > maxSizeBytes) {
        setError(t("settings.fileTooLarge", { size: maxSizeMB.toString() }))
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string)
      }
      reader.readAsDataURL(file)

      setIsUploading(true)
      try {
        await onUpload(file)
      } catch (err) {
        setError(err instanceof Error ? err.message : t("settings.uploadFailed"))
        setPreviewUrl(null)
      } finally {
        setIsUploading(false)
      }
    },
    [acceptedTypes, maxSizeMB, onUpload, t]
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
      setError(err instanceof Error ? err.message : t("settings.deleteFailed"))
    } finally {
      setIsDeleting(false)
    }
  }

  const displayUrl = previewUrl || currentImageUrl

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-6">
        <div
          className={cn(
            "flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors",
            dragOver ? "border-purple-500 bg-purple-50" : "border-gray-200 bg-purple-100",
            !disabled && "cursor-pointer hover:border-purple-400"
          )}
          onClick={() => !disabled && fileInputRef.current?.click()}
          onDrop={!disabled ? handleDrop : undefined}
          onDragOver={!disabled ? handleDragOver : undefined}
          onDragLeave={!disabled ? handleDragLeave : undefined}
        >
          {displayUrl ? (
            previewUrl ? (
              /* eslint-disable-next-line crocova/no-html-in-compositions -- Use native img for data URL previews (Next.js Image doesn't support data URLs well) */
              <img
                src={previewUrl}
                alt={altText || t("settings.logoAlt")}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="relative h-full w-full">
                <Image
                  src={currentImageUrl!}
                  alt={altText || t("settings.logoAlt")}
                  fill
                  className="object-contain"
                  sizes="80px"
                />
              </div>
            )
          ) : (
            <span className="text-2xl font-bold text-[#a800b7]">{placeholderText}</span>
          )}
        </div>

        {!disabled && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isDeleting}
                isLoading={isUploading}
                loadingText={t("settings.uploading")}
              >
                {displayUrl ? t("settings.changeLogo") : t("settings.uploadLogo")}
              </Button>

              {displayUrl && onDelete && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDelete}
                  disabled={isUploading || isDeleting}
                  isLoading={isDeleting}
                  loadingText={t("settings.removing")}
                  className="text-red-600 hover:bg-red-50"
                >
                  {t("common.remove")}
                </Button>
              )}
            </div>

            <p className="text-xs text-gray-500">
              {t("settings.logoRequirements", { size: maxSizeMB.toString() })}
            </p>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Hidden file input - native input required for file selection */}
      <Input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes.join(",")}
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled || isUploading}
      />
    </div>
  )
}
