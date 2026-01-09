"use client"

import { useCallback, useRef, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { ALLOWED_RESUME_TYPES, MAX_RESUME_SIZE } from "@/types/application"

import { Button } from "../atoms/button"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"

interface CVUploadFieldProps {
  readonly label: string
  readonly name?: string
  readonly required: boolean
  readonly disabled: boolean
  readonly onFileSelect?: (file: File | null) => void
}

// Map MIME types to display names
const FILE_TYPE_NAMES: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
}

// Format file size for display
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Style helpers to reduce nested ternaries
function getUploadButtonClasses(dragOver: boolean, error: string | null): string {
  const base =
    "h-auto w-full cursor-pointer rounded-lg border-2 border-dashed p-5 transition-colors md:p-4"
  if (dragOver) return cn(base, "border-purple-500 bg-purple-50")
  if (error) return cn(base, "border-red-300 bg-red-50/30")
  return cn(base, "border-gray-300 bg-white hover:border-purple-400 hover:bg-purple-50/30")
}

function getIconColor(dragOver: boolean): string {
  return dragOver ? "text-purple-500" : "text-gray-400"
}

function getTextColor(dragOver: boolean): string {
  return dragOver ? "text-purple-600" : "text-gray-600"
}

export function CVUploadField({
  label,
  name = "cv",
  required,
  disabled,
  onFileSelect,
}: CVUploadFieldProps) {
  const t = useTranslations()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const validateFile = useCallback(
    (file: File): string | null => {
      // Validate file type
      if (!ALLOWED_RESUME_TYPES.includes(file.type as (typeof ALLOWED_RESUME_TYPES)[number])) {
        return t("jobPostings.application.errors.invalidFileType")
      }

      // Validate file size
      if (file.size > MAX_RESUME_SIZE) {
        return t("jobPostings.application.errors.fileTooLarge")
      }

      return null
    },
    [t]
  )

  const handleFileSelect = useCallback(
    (file: File) => {
      setError(null)

      const validationError = validateFile(file)
      if (validationError) {
        setError(validationError)
        setSelectedFile(null)
        onFileSelect?.(null)
        return
      }

      setSelectedFile(file)
      onFileSelect?.(file)
    },
    [validateFile, onFileSelect]
  )

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)

      if (disabled) return

      const file = e.dataTransfer.files?.[0]
      if (file) {
        handleFileSelect(file)
      }
    },
    [disabled, handleFileSelect]
  )

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!disabled) {
      setDragOver(true)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedFile(null)
    setError(null)
    onFileSelect?.(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click()
    }
  }

  const fileTypeName = selectedFile ? FILE_TYPE_NAMES[selectedFile.type] || "FILE" : null

  return (
    <div>
      <Label htmlFor={name} className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </Label>

      {/* Disabled state */}
      {disabled && (
        <div className="w-full rounded-lg border-2 border-dashed border-gray-200 bg-gray-50/50 p-4">
          <div className="flex flex-col items-center justify-center text-center">
            <svg
              className="mb-2 h-8 w-8 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-sm text-gray-500">{t("jobPostings.preview.uploadCV")}</p>
            <p className="mt-1 text-xs text-gray-400">{t("jobPostings.preview.cvFormats")}</p>
          </div>
        </div>
      )}

      {/* File selected state */}
      {!disabled && selectedFile && (
        <div
          className="w-full rounded-lg border-2 border-dashed border-gray-300 bg-gray-50/50 p-4 transition-colors"
          role="status"
          aria-label={t("jobPostings.application.fileSelected")}
        >
          <div className="flex items-center gap-3">
            {/* Success icon */}
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100">
              <svg
                className="h-5 w-5 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            {/* File info */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900">{selectedFile.name}</p>
              <p className="text-xs text-gray-500">
                {formatFileSize(selectedFile.size)} &bull; {fileTypeName}
              </p>
            </div>

            {/* Remove button */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemoveFile}
              className="h-10 w-10 flex-shrink-0 p-0 text-gray-400 hover:bg-gray-100 hover:text-gray-600 md:h-8 md:w-8"
              aria-label={t("jobPostings.application.removeFile")}
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </Button>
          </div>
        </div>
      )}

      {/* Default upload state */}
      {!disabled && !selectedFile && (
        <Button
          type="button"
          variant="ghost"
          className={getUploadButtonClasses(dragOver, error)}
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          aria-label={t("jobPostings.application.dragDropCV")}
        >
          <div className="flex flex-col items-center justify-center text-center">
            <svg
              className={cn("mb-2 h-8 w-8", getIconColor(dragOver))}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className={cn("text-sm", getTextColor(dragOver))}>
              {t("jobPostings.application.dragDropCV")}
            </p>
            <p className="mt-1 text-xs text-gray-400">{t("jobPostings.preview.cvFormats")}</p>
          </div>
        </Button>
      )}

      {/* Error message */}
      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {/* Hidden file input - native input required for file selection */}
      <Input
        ref={fileInputRef}
        id={name}
        name={name}
        type="file"
        accept=".pdf,.doc,.docx"
        required={required && !selectedFile}
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
        aria-describedby={error ? `${name}-error` : undefined}
      />
    </div>
  )
}
