"use client"

import { DataTablePagination } from "./data-table-pagination"
import { DataTableSettings } from "./data-table-settings"
import type { DataTableColumn, TableDensity } from "./data-table.types"

interface DataTableToolbarProps<T> {
  readonly columns: DataTableColumn<T>[]

  // Column visibility
  readonly visibleColumns: string[]
  readonly onVisibleColumnsChange: (columns: string[]) => void

  // Density
  readonly density: TableDensity
  readonly onDensityChange: (density: TableDensity) => void

  // Pagination
  readonly totalItems: number
  readonly currentPage: number
  readonly itemsPerPage: number
  readonly onPageChange: (page: number) => void
  readonly onItemsPerPageChange: (count: number) => void
  readonly itemsPerPageOptions?: number[]
}

export function DataTableToolbar<T>({
  columns,
  visibleColumns,
  onVisibleColumnsChange,
  density,
  onDensityChange,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  itemsPerPageOptions,
}: DataTableToolbarProps<T>) {
  return (
    <div className="flex items-center justify-end border-t border-gray-100 px-4 py-2">
      <div className="flex items-center gap-1">
        {/* Unified Settings Popover */}
        <DataTableSettings
          columns={columns.map((c) => ({
            key: c.key,
            header: c.header,
            alwaysVisible: c.alwaysVisible,
          }))}
          visibleColumns={visibleColumns}
          onVisibleColumnsChange={onVisibleColumnsChange}
          density={density}
          onDensityChange={onDensityChange}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={onItemsPerPageChange}
          itemsPerPageOptions={itemsPerPageOptions}
        />

        {/* Subtle divider */}
        <div className="mx-1 h-4 w-px bg-gray-200" />

        {/* Compact Pagination */}
        <DataTablePagination
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
          compact
          hideItemsPerPage
        />
      </div>
    </div>
  )
}
