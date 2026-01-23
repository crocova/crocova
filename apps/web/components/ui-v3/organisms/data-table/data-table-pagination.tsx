"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { ChevronIcon } from "../../atoms/icons"
import { NumberDropdown } from "../../atoms/number-dropdown"
import type { DataTablePaginationProps } from "./data-table.types"

const DEFAULT_ITEMS_PER_PAGE_OPTIONS = [10, 20, 50]

export function DataTablePagination({
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  itemsPerPageOptions = DEFAULT_ITEMS_PER_PAGE_OPTIONS,
  compact = false,
  hideItemsPerPage = false,
}: DataTablePaginationProps) {
  const t = useTranslations()

  // Don't show pagination when there are no items
  if (totalItems === 0) {
    return null
  }

  const totalPages = Math.ceil(totalItems / itemsPerPage)

  const canGoPrevious = currentPage > 1
  const canGoNext = currentPage < totalPages

  // Generate page numbers with ellipsis
  const getPageNumbers = (): (number | "ellipsis")[] => {
    const pages: (number | "ellipsis")[] = []

    if (totalPages <= 7) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Always show first page
      pages.push(1)

      if (currentPage > 3) {
        pages.push("ellipsis")
      }

      // Show pages around current
      const start = Math.max(2, currentPage - 1)
      const end = Math.min(totalPages - 1, currentPage + 1)

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (currentPage < totalPages - 2) {
        pages.push("ellipsis")
      }

      // Always show last page
      pages.push(totalPages)
    }

    return pages
  }

  const pageNumbers = getPageNumbers()

  // Get button variant for page number
  const getPageVariant = (page: number) => (page === currentPage ? "default" : "ghost")

  // Compact mode for toolbar integration - just navigation controls
  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {/* Previous button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!canGoPrevious}
          className="h-8 px-2"
        >
          <ChevronIcon size="sm" direction="left" />
          <span className="sr-only">{t("common.table.previous")}</span>
        </Button>

        {/* Page numbers */}
        <div className="hidden items-center gap-1 sm:flex">
          {pageNumbers.map((page, index) =>
            page === "ellipsis" ? (
              <span
                key={`ellipsis-before-${pageNumbers[index + 1]}`}
                className="flex h-8 w-8 items-center justify-center text-sm text-gray-400"
              >
                ...
              </span>
            ) : (
              <Button
                key={page}
                variant={getPageVariant(page)}
                size="sm"
                onClick={() => onPageChange(page)}
                className={cn(
                  "h-8 w-8 p-0 text-sm",
                  page !== currentPage && "text-gray-600 hover:bg-gray-100"
                )}
              >
                {page}
              </Button>
            )
          )}
        </div>

        {/* Mobile: show current/total */}
        <span className="text-sm text-gray-600 sm:hidden">
          {currentPage}/{totalPages}
        </span>

        {/* Next button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!canGoNext}
          className="h-8 px-2"
        >
          <ChevronIcon size="sm" direction="right" />
          <span className="sr-only">{t("common.table.next")}</span>
        </Button>

        {/* Items per page selector */}
        {onItemsPerPageChange && !hideItemsPerPage && (
          <div className="ml-2 flex items-center gap-2">
            <NumberDropdown
              value={itemsPerPage}
              onChange={onItemsPerPageChange}
              options={itemsPerPageOptions}
              size="xs"
              allowCustom
              min={1}
              max={500}
            />
            <span className="hidden text-sm text-gray-500 sm:inline">
              {t("common.table.perPage")}
            </span>
          </div>
        )}
      </div>
    )
  }

  // Full mode - standalone pagination with container
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  return (
    <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Showing X-Y of Z */}
      <div className="text-sm text-gray-500">
        {t("common.table.showing")} <span className="font-medium text-gray-900">{startItem}</span>
        {" - "}
        <span className="font-medium text-gray-900">{endItem}</span> {t("common.table.of")}{" "}
        <span className="font-medium text-gray-900">{totalItems}</span>
      </div>

      {/* Page navigation */}
      <div className="flex items-center gap-2">
        {/* Previous button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!canGoPrevious}
          className="h-8 px-2"
        >
          <ChevronIcon size="sm" direction="left" />
          <span className="sr-only">{t("common.table.previous")}</span>
        </Button>

        {/* Page numbers */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((page, index) =>
            page === "ellipsis" ? (
              <span
                key={`ellipsis-before-${pageNumbers[index + 1]}`}
                className="flex h-8 w-8 items-center justify-center text-sm text-gray-400"
              >
                ...
              </span>
            ) : (
              <Button
                key={page}
                variant={getPageVariant(page)}
                size="sm"
                onClick={() => onPageChange(page)}
                className={cn(
                  "h-8 w-8 p-0 text-sm",
                  page !== currentPage && "text-gray-600 hover:bg-gray-100"
                )}
              >
                {page}
              </Button>
            )
          )}
        </div>

        {/* Next button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!canGoNext}
          className="h-8 px-2"
        >
          <ChevronIcon size="sm" direction="right" />
          <span className="sr-only">{t("common.table.next")}</span>
        </Button>

        {/* Items per page selector */}
        {onItemsPerPageChange && (
          <div className="ml-4 flex items-center gap-2">
            <NumberDropdown
              value={itemsPerPage}
              onChange={onItemsPerPageChange}
              options={itemsPerPageOptions}
              size="xs"
              allowCustom
              min={1}
              max={500}
            />
            <span className="text-sm text-gray-500">{t("common.table.perPage")}</span>
          </div>
        )}
      </div>
    </div>
  )
}
