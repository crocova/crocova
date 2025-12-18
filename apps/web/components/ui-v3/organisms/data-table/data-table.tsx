"use client"

import { useEffect, useId, useMemo, useState } from "react"

import { useTableSettings, type TableDensity as SettingsDensity } from "@/hooks/use-table-settings"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { ChevronIcon } from "../../atoms/icons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../atoms/table"
import { CardContainer } from "../../molecules/card-container"
import { DataTablePagination } from "./data-table-pagination"
import { DataTableToolbar } from "./data-table-toolbar"
import type { DataTableColumn, DataTableProps, TableDensity } from "./data-table.types"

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
  emptyState,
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

  // Render loading skeleton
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

  // Render empty state
  if (data.length === 0) {
    // For server-side pagination, still show pagination with empty state
    const isServerSidePagination = !!onPageChange

    return (
      <CardContainer padding="none" shadow="sm">
        <div className="flex min-h-[200px] items-center justify-center text-gray-500">
          {emptyState ?? t("common.table.noData")}
        </div>

        {/* Always show pagination for server-side pagination */}
        {isServerSidePagination && (
          <DataTablePagination
            totalItems={totalItems ?? 0}
            currentPage={currentPage ?? 1}
            itemsPerPage={effectiveItemsPerPage}
            onPageChange={onPageChange}
            onItemsPerPageChange={handleItemsPerPageChange}
            itemsPerPageOptions={itemsPerPageOptions}
          />
        )}
      </CardContainer>
    )
  }

  return (
    <CardContainer padding="none" shadow="sm">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-gray-200">
              {displayedColumns.map((column) => (
                <TableHead
                  key={column.key}
                  align={column.align}
                  className={cn(
                    column.sortable && onSort && "cursor-pointer select-none hover:bg-gray-50"
                  )}
                  onClick={() => handleHeaderClick(column)}
                >
                  <div
                    className={cn(
                      "flex items-center gap-1",
                      column.align === "center" && "justify-center",
                      column.align === "right" && "justify-end"
                    )}
                  >
                    {column.header}
                    {column.sortable && sortColumn === column.key && (
                      <ChevronIcon size="xs" direction={sortDirection === "asc" ? "up" : "down"} />
                    )}
                  </div>
                </TableHead>
              ))}
              {hasActions && (
                <TableHead align="right">{actionsHeader ?? t("common.actions")}</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.map((item) => (
              <TableRow
                key={getRowKey(item)}
                className={cn(
                  "group border-b border-gray-100",
                  onRowClick && "cursor-pointer hover:bg-gray-50"
                )}
                onClick={() => onRowClick?.(item)}
              >
                {displayedColumns.map((column) => (
                  <TableCell
                    key={column.key}
                    align={column.align}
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
              </TableRow>
            ))}
          </TableBody>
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
