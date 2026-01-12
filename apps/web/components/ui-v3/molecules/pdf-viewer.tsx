"use client"

import * as React from "react"
import { Document, Page, pdfjs } from "react-pdf"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { ChevronLeftIcon, ChevronRightIcon } from "../atoms/icons"

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

interface PdfViewerProps {
  /** PDF source - can be a URL string or Blob */
  readonly file: string | Blob | null
  /** Width of the viewer */
  readonly width?: number
  /** Optional className */
  readonly className?: string
  /** Callback when loading fails */
  readonly onError?: (error: Error) => void
}

export function PdfViewer({ file, width = 380, className, onError }: PdfViewerProps) {
  const t = useTranslations()
  const [numPages, setNumPages] = React.useState<number>(0)
  const [pageNumber, setPageNumber] = React.useState<number>(1)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  // Reset state when file changes
  React.useEffect(() => {
    setPageNumber(1)
    setNumPages(0)
    setIsLoading(true)
    setError(null)
  }, [file])

  const onDocumentLoadSuccess = React.useCallback(({ numPages }: { readonly numPages: number }) => {
    setNumPages(numPages)
    setIsLoading(false)
    setError(null)
  }, [])

  const onDocumentLoadError = React.useCallback(
    (err: Error) => {
      setIsLoading(false)
      setError("Failed to load PDF")
      onError?.(err)
    },
    [onError]
  )

  const goToPrevPage = React.useCallback(() => {
    setPageNumber((prev) => Math.max(prev - 1, 1))
  }, [])

  const goToNextPage = React.useCallback(() => {
    setPageNumber((prev) => Math.min(prev + 1, numPages))
  }, [numPages])

  if (!file) {
    return null
  }

  return (
    <div className={cn("flex h-full flex-col", className)}>
      {/* PDF Document */}
      <div className="relative flex-1 overflow-y-auto rounded-lg border border-gray-200 bg-white">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white">
            <div className="flex flex-col items-center gap-2">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-purple-600" />
              <span className="text-xs text-gray-500">{t("journeys.applications.loadingPdf")}</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex h-[300px] items-center justify-center bg-gray-50">
            <div className="text-center">
              <p className="text-sm text-red-600">{error}</p>
              <p className="mt-1 text-xs text-gray-500">
                {t("journeys.applications.tryDownloading")}
              </p>
            </div>
          </div>
        )}

        <Document
          file={file}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={null}
          error={null}
          className="flex justify-center"
        >
          <Page
            pageNumber={pageNumber}
            width={width}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            loading={null}
            className={cn(isLoading && "invisible")}
          />
        </Document>
      </div>

      {/* Page Navigation */}
      {numPages > 0 && (
        <div className="mt-2 flex flex-shrink-0 items-center justify-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={goToPrevPage}
            disabled={pageNumber <= 1}
            className="h-7 w-7 p-0"
          >
            <ChevronLeftIcon size="xs" />
          </Button>
          <span className="text-xs text-gray-600">
            {t("journeys.applications.pageOf", { current: pageNumber, total: numPages })}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={goToNextPage}
            disabled={pageNumber >= numPages}
            className="h-7 w-7 p-0"
          >
            <ChevronRightIcon size="xs" />
          </Button>
        </div>
      )}
    </div>
  )
}
