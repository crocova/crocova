"use client"

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTableSettings, type TableDensity as SettingsDensity } from "@/hooks/use-table-settings"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { ChevronIcon } from "../../atoms/icons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../atoms/table"
import { CardContainer } from "../../molecules/card-container"
import { DataTablePagination } from "./data-table-pagination"
import { DataTableToolbar } from "./data-table-toolbar"
import type { DataTableColumn, DataTableProps, TableDensity } from "./data-table.types"

// Animation variants for smooth data appearance
const tableBodyVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
}

const tableRowVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    boxShadow: "none",
    backgroundColor: "transparent",
    transition: { type: "spring", stiffness: 300, damping: 30 },
  },
}

// Animation for highlighted row glow effect
const highlightedRowVariants: Variants = {
  initial: {
    boxShadow: "inset 0 0 0 0 rgba(168, 0, 183, 0)",
    backgroundColor: "rgba(168, 0, 183, 0)",
  },
  highlight: {
    boxShadow: [
      "inset 0 0 0 0 rgba(168, 0, 183, 0)",
      "inset 0 0 0 2px rgba(168, 0, 183, 0.4)",
      "inset 0 0 0 0 rgba(168, 0, 183, 0)",
    ],
    backgroundColor: ["rgba(168, 0, 183, 0)", "rgba(168, 0, 183, 0.08)", "rgba(168, 0, 183, 0)"],
    transition: {
      duration: 1,
      repeat: 3,
      ease: "easeInOut",
    },
  },
}

const densityStyles: Record<TableDensity, string> = {
  compact: "py-2",
  comfortable: "py-4",
  spacious: "py-6",
}

/**
 * Generic DataTable component
 *
 * A reusable table with support for:
 * - Column-driven configuration
 * - Sorting (controlled)
 * - Pagination (controlled)
 * - Row click handling
 * - Actions column
 *
 * @example
 * ```tsx
 * <DataTable
 *   data={items}
 *   columns={[
 *     { key: 'name', header: 'Name', sortable: true, render: (item) => item.name },
 *     { key: 'status', header: 'Status', render: (item) => <Badge>{item.status}</Badge> },
 *   ]}
 *   getRowKey={(item) => item.id}
 *   onRowClick={(item) => navigate(item.id)}
 *   renderActions={(item) => <EditButton onClick={() => edit(item)} />}
 * />
 * ```
 */
export function DataTable<T>({
  data,
  columns,
  getRowKey,
  sortColumn,
  sortDirection = "asc",
  onSort,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  itemsPerPageOptions,
  onRowClick,
  renderActions,
  actionsHeader,
  isLoading,
  isRefreshing,
  emptyState,
  highlightedRowKey,
  // Toolbar settings
  tableId,
  visibleColumns,
  onVisibleColumnsChange,
  density,
  onDensityChange,
  enableExport: _enableExport = true,
  exportFilename: _exportFilename,
  showToolbar,
}: DataTableProps<T>) {
  const t = useTranslations()

  // Generate a unique ID for tables without explicit tableId
  // This prevents multiple tables from sharing the same "default-table" settings
  const generatedId = useId()
  const effectiveTableId = tableId ?? generatedId

  // Development warning when tableId is not provided
  useEffect(() => {
    if (process.env.NODE_ENV === "development" && !tableId) {
      console.warn(
        "[DataTable] No tableId provided. Settings will not persist across page reloads. " +
          "Provide a unique tableId prop to enable settings persistence."
      )
    }
  }, [tableId])

  // Use internal state management - always call hook but only persist when tableId is explicit
  const tableSettings = useTableSettings(effectiveTableId)

  // Internal state for client-side pagination when not controlled
  const [internalPage, setInternalPage] = useState(1)

  // Determine effective values (controlled vs uncontrolled)
  const effectiveDensity =
    density ?? (tableSettings.isLoaded ? tableSettings.settings.density : "comfortable")
  const effectiveItemsPerPage =
    itemsPerPage ?? (tableSettings.isLoaded ? tableSettings.settings.itemsPerPage : 20)

  // For visible columns: use prop if provided, otherwise use settings (empty means all visible)
  const settingsVisibleColumns =
    tableSettings.isLoaded && tableSettings.settings.visibleColumns.length > 0
      ? tableSettings.settings.visibleColumns
      : columns.map((c) => c.key)
  const effectiveVisibleColumns = visibleColumns ?? settingsVisibleColumns

  // Handlers that work in both controlled and uncontrolled mode
  const handleVisibleColumnsChange = (cols: string[]) => {
    if (onVisibleColumnsChange) {
      onVisibleColumnsChange(cols)
    } else if (tableId) {
      tableSettings.setVisibleColumns(cols)
    }
  }

  const handleDensityChange = (d: TableDensity) => {
    if (onDensityChange) {
      onDensityChange(d)
    } else if (tableId) {
      tableSettings.setDensity(d as SettingsDensity)
    }
  }

  const handleItemsPerPageChange = (count: number) => {
    if (onItemsPerPageChange) {
      onItemsPerPageChange(count)
    } else if (tableId) {
      tableSettings.setItemsPerPage(count)
    }
    // Reset to first page when items per page changes
    if (!onPageChange) {
      setInternalPage(1)
    }
  }

  const handlePageChange = (page: number) => {
    if (onPageChange) {
      onPageChange(page)
    } else {
      setInternalPage(page)
    }
  }

  // Calculate pagination for client-side mode
  const effectivePage = currentPage ?? internalPage
  const effectiveTotalItems = totalItems ?? data.length
  const isClientSidePagination = !onPageChange && data.length > 0

  // Paginate data client-side when not controlled
  const paginatedData = useMemo(() => {
    if (onPageChange || !isClientSidePagination) {
      // Server-side pagination or no pagination needed
      return data
    }
    // Client-side pagination
    const start = (effectivePage - 1) * effectiveItemsPerPage
    const end = start + effectiveItemsPerPage
    return data.slice(start, end)
  }, [data, effectivePage, effectiveItemsPerPage, onPageChange, isClientSidePagination])

  // Track previous row count for skeleton display during refresh (cap at 5 for first load)
  const previousRowCountRef = useRef(Math.min(paginatedData.length || 5, 5))

  // Ref for highlighted row scrolling
  const highlightedRowRef = useRef<HTMLTableRowElement>(null)

  // Auto-scroll to highlighted row
  useEffect(() => {
    if (highlightedRowKey && highlightedRowRef.current) {
      setTimeout(() => {
        highlightedRowRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })
      }, 100)
    }
  }, [highlightedRowKey])

  // Update ref when not refreshing (capture the "stable" count)
  useEffect(() => {
    if (!isRefreshing && paginatedData.length > 0) {
      previousRowCountRef.current = paginatedData.length
    }
  }, [isRefreshing, paginatedData.length])

  // Column resize state
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({})
  const resizeRef = useRef<{ column: string; startX: number; startWidth: number } | null>(null)

  // Parse width string to number (e.g., "100px" -> 100)
  const parseWidth = (width: string | undefined): number => {
    if (!width) return 150 // default width
    const parsed = parseInt(width, 10)
    return isNaN(parsed) ? 150 : parsed
  }

  // Get current width for a column
  const getColumnWidth = useCallback(
    (columnKey: string, defaultWidth?: string): number => {
      return columnWidths[columnKey] || parseWidth(defaultWidth)
    },
    [columnWidths]
  )

  // Resize handlers
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!resizeRef.current) return
    const { column, startX, startWidth } = resizeRef.current
    const delta = e.clientX - startX
    const newWidth = Math.max(50, startWidth + delta)
    setColumnWidths((prev) => ({ ...prev, [column]: newWidth }))
  }, [])

  const handleMouseUp = useCallback(() => {
    resizeRef.current = null
    document.body.style.cursor = ""
    document.body.style.userSelect = ""
    document.removeEventListener("mousemove", handleMouseMove)
    document.removeEventListener("mouseup", handleMouseUp)
  }, [handleMouseMove])

  const handleResizeStart = useCallback(
    (e: React.MouseEvent, columnKey: string, currentWidth: number) => {
      e.preventDefault()
      e.stopPropagation()
      resizeRef.current = { column: columnKey, startX: e.clientX, startWidth: currentWidth }
      document.body.style.cursor = "col-resize"
      document.body.style.userSelect = "none"
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    },
    [handleMouseMove, handleMouseUp]
  )

  // Cleanup resize listeners on unmount
  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [handleMouseMove, handleMouseUp])

  const hasActions = renderActions !== undefined

  // Determine if toolbar should be shown (enabled by default)
  const shouldShowToolbar = showToolbar !== false

  // Filter columns by visibility
  const displayedColumns = useMemo(() => {
    if (!effectiveVisibleColumns || effectiveVisibleColumns.length === 0) {
      return columns
    }
    return columns.filter((col) => effectiveVisibleColumns.includes(col.key) || col.alwaysVisible)
  }, [columns, effectiveVisibleColumns])

  // Handle header click for sortable columns
  const handleHeaderClick = (column: DataTableColumn<T>) => {
    if (column.sortable && onSort) {
      onSort(column.key)
    }
  }

  // Render full loading skeleton (only when isLoading is explicitly passed, not isRefreshing)
  if (isLoading) {
    return (
      <CardContainer padding="sm" shadow="sm">
        <div className="animate-pulse">
          <div className="h-12 bg-gray-100" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 border-t border-gray-100 bg-gray-50" />
          ))}
        </div>
      </CardContainer>
    )
  }

  // Calculate number of columns for empty state colspan
  const totalColumnCount = displayedColumns.length + (hasActions ? 1 : 0)

  return (
    <CardContainer padding="none" shadow="sm">
      <div className="overflow-x-auto">
        <Table className="table-fixed">
          <TableHeader>
            <TableRow className="border-b border-gray-200">
              {displayedColumns.map((column) => (
                <TableHead
                  key={column.key}
                  style={{ width: getColumnWidth(column.key, column.width) }}
                  className={cn(
                    "relative",
                    column.sortable && onSort && "cursor-pointer select-none hover:bg-gray-50"
                  )}
                  onClick={() => handleHeaderClick(column)}
                >
                  <div className="flex items-center gap-1">
                    {column.header}
                    {column.sortable && sortColumn === column.key && (
                      <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                    )}
                  </div>
                  {/* Resize handle */}
                  <div
                    className="absolute top-1/2 right-0 h-4 w-px -translate-y-1/2 cursor-col-resize bg-gray-300 transition-colors hover:bg-purple-400"
                    onMouseDown={(e) =>
                      handleResizeStart(e, column.key, getColumnWidth(column.key, column.width))
                    }
                  />
                </TableHead>
              ))}
              {hasActions && (
                <TableHead align="right">{actionsHeader ?? t("common.actions")}</TableHead>
              )}
            </TableRow>
          </TableHeader>
          {isRefreshing ? (
            // Refreshing state - show skeleton rows matching previous count (instant swap, no animation)
            <TableBody className="[&_tr:last-child]:border-0">
              {Array.from({ length: previousRowCountRef.current || 5 }).map((_, i) => (
                <TableRow key={`skeleton-${i}`} className="animate-pulse border-b border-gray-100">
                  {displayedColumns.map((column) => (
                    <TableCell
                      key={column.key}
                      className={cn(column.className, densityStyles[effectiveDensity])}
                    >
                      <div className="h-4 rounded bg-gray-200" />
                    </TableCell>
                  ))}
                  {hasActions && (
                    <TableCell align="right" className={densityStyles[effectiveDensity]}>
                      <div className="h-4 w-16 rounded bg-gray-200" />
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          ) : paginatedData.length === 0 ? (
            // Empty state - no data
            <TableBody>
              <TableRow>
                <TableCell colSpan={totalColumnCount} className="h-[200px]">
                  <div className="flex h-full items-center justify-center text-gray-500">
                    {emptyState ?? t("common.table.noData")}
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          ) : (
            // Normal state - animated data rows with staggered appearance
            <motion.tbody
              className="[&_tr:last-child]:border-0"
              variants={tableBodyVariants}
              initial="hidden"
              animate="visible"
              key={paginatedData.map(getRowKey).join("-")}
            >
              {paginatedData.map((item) => {
                const rowKey = getRowKey(item)
                const isHighlighted = rowKey === highlightedRowKey
                return (
                  <motion.tr
                    key={rowKey}
                    ref={isHighlighted ? highlightedRowRef : undefined}
                    variants={isHighlighted ? highlightedRowVariants : tableRowVariants}
                    initial={isHighlighted ? "initial" : "hidden"}
                    animate={isHighlighted ? "highlight" : "visible"}
                    className={cn(
                      "border-b border-gray-100 transition-colors",
                      onRowClick && "cursor-pointer hover:bg-gray-50",
                      "group",
                      isHighlighted && "ring-2 ring-purple-400 ring-inset"
                    )}
                    onClick={() => onRowClick?.(item)}
                  >
                    {displayedColumns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={cn(column.className, densityStyles[effectiveDensity])}
                      >
                        {column.render(item)}
                      </TableCell>
                    ))}
                    {hasActions && (
                      <TableCell align="right" className={densityStyles[effectiveDensity]}>
                        <div
                          className="flex items-center justify-end gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {renderActions(item)}
                        </div>
                      </TableCell>
                    )}
                  </motion.tr>
                )
              })}
            </motion.tbody>
          )}
        </Table>
      </div>

      {/* Toolbar with all controls */}
      {shouldShowToolbar && (
        <DataTableToolbar
          columns={columns}
          visibleColumns={effectiveVisibleColumns}
          onVisibleColumnsChange={handleVisibleColumnsChange}
          density={effectiveDensity}
          onDensityChange={handleDensityChange}
          totalItems={effectiveTotalItems}
          currentPage={effectivePage}
          itemsPerPage={effectiveItemsPerPage}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
          itemsPerPageOptions={itemsPerPageOptions}
        />
      )}

      {/* Standalone pagination (when toolbar is not shown but pagination is needed) */}
      {!shouldShowToolbar && (onPageChange || isClientSidePagination) && (
        <DataTablePagination
          totalItems={effectiveTotalItems}
          currentPage={effectivePage}
          itemsPerPage={effectiveItemsPerPage}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
          itemsPerPageOptions={itemsPerPageOptions}
        />
      )}
    </CardContainer>
  )
}
