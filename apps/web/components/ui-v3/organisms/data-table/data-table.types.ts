import type { ReactNode } from "react"

/**
 * Table row density options
 */
export type TableDensity = "compact" | "comfortable" | "spacious"

/**
 * Column definition for DataTable
 */
export interface DataTableColumn<T> {
  /** Unique identifier for the column, used for sorting */
  key: string
  /** Column header text */
  header: string
  /** Enable sorting on this column */
  sortable?: boolean
  /** Text alignment */
  align?: "left" | "center" | "right"
  /** Column width (e.g., "100px", "15%", "auto"). Used with table-fixed layout */
  width?: string
  /** Additional CSS classes for the cell (e.g., "max-w-[200px] truncate") */
  className?: string
  /** Render function for cell content */
  render: (item: T) => ReactNode
  /** If true, column cannot be hidden via column visibility toggle */
  alwaysVisible?: boolean
  /** If false, column won't be included in exports. Default: true */
  exportable?: boolean
  /** Custom export formatter. If not provided, uses render output as string */
  exportValue?: (item: T) => string | number
}

/**
 * Sort direction type
 */
export type SortDirection = "asc" | "desc"

/**
 * Props for the DataTable component
 */
export interface DataTableProps<T> {
  // Data
  /** Array of items to display */
  readonly data: T[]
  /** Column definitions */
  readonly columns: DataTableColumn<T>[]
  /** Function to get unique key for each row */
  readonly getRowKey: (item: T) => string

  // Sorting (controlled)
  /** Currently sorted column key */
  readonly sortColumn?: string | null
  /** Current sort direction */
  readonly sortDirection?: SortDirection
  /** Callback when sort changes */
  readonly onSort?: (column: string) => void

  // Pagination (controlled, optional - only shows if totalItems provided)
  /** Total number of items (for pagination display) */
  readonly totalItems?: number
  /** Current page number (1-indexed) */
  readonly currentPage?: number
  /** Number of items per page */
  readonly itemsPerPage?: number
  /** Callback when page changes */
  readonly onPageChange?: (page: number) => void
  /** Callback when items per page changes */
  readonly onItemsPerPageChange?: (count: number) => void
  /** Options for items per page dropdown */
  readonly itemsPerPageOptions?: number[]

  // Row behavior
  /** Callback when row is clicked */
  readonly onRowClick?: (item: T) => void

  // Actions column
  /** Render function for actions column (appears at the end) */
  readonly renderActions?: (item: T) => ReactNode
  /** Header text for actions column */
  readonly actionsHeader?: string

  // States
  /** Show loading skeleton */
  readonly isLoading?: boolean
  /** Show subtle refreshing state (opacity fade on body only, headers stay visible) */
  readonly isRefreshing?: boolean
  /** Custom empty state content */
  readonly emptyState?: ReactNode
  /** Key of row to highlight (for newly created/updated items) */
  readonly highlightedRowKey?: string

  // Toolbar settings
  /** Unique identifier for this table (enables localStorage persistence) */
  readonly tableId?: string
  /** Array of visible column keys. If undefined, all columns are visible */
  readonly visibleColumns?: string[]
  /** Callback when column visibility changes */
  readonly onVisibleColumnsChange?: (columns: string[]) => void
  /** Row density setting */
  readonly density?: TableDensity
  /** Callback when density changes */
  readonly onDensityChange?: (density: TableDensity) => void
  /** Enable CSV/Excel export buttons in toolbar */
  readonly enableExport?: boolean
  /** Custom filename for exports (without extension) */
  readonly exportFilename?: string
  /** Explicitly show/hide toolbar. Default: auto-detect based on features */
  readonly showToolbar?: boolean
}

/**
 * Props for the DataTablePagination component
 */
export interface DataTablePaginationProps {
  /** Total number of items */
  readonly totalItems: number
  /** Current page (1-indexed) */
  readonly currentPage: number
  /** Items per page */
  readonly itemsPerPage: number
  /** Callback when page changes */
  readonly onPageChange: (page: number) => void
  /** Callback when items per page changes */
  readonly onItemsPerPageChange?: (count: number) => void
  /** Options for items per page dropdown */
  readonly itemsPerPageOptions?: number[]
  /** Compact mode for toolbar integration (no container styling) */
  readonly compact?: boolean
  /** Hide items per page selector (when managed elsewhere, e.g., settings popover) */
  readonly hideItemsPerPage?: boolean
}
