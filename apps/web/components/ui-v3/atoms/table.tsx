import * as React from "react"

import { cn } from "@/lib/utils"

// =========== Table ===========
export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Enable striped rows */
  readonly striped?: boolean
}

const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, striped, ...props }, ref) => (
    <div className="w-full overflow-x-auto">
      <table
        ref={ref}
        className={cn(
          "w-full caption-bottom text-sm",
          striped && "[&_tbody_tr:nth-child(odd)]:bg-gray-50",
          className
        )}
        {...props}
      />
    </div>
  )
)
Table.displayName = "Table"

// =========== TableHeader (thead) ===========
const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("[&_tr]:border-b", className)} {...props} />
))
TableHeader.displayName = "TableHeader"

// =========== TableBody ===========
const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("[&_tr:last-child]:border-0", className)} {...props} />
))
TableBody.displayName = "TableBody"

// =========== TableFooter ===========
const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn("border-t bg-gray-50 font-medium [&>tr]:last:border-b-0", className)}
    {...props}
  />
))
TableFooter.displayName = "TableFooter"

// =========== TableRow ===========
export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  /** Enable hover effect */
  readonly hoverable?: boolean
}

const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, hoverable = true, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        "border-b border-gray-100 transition-colors",
        hoverable && "hover:bg-gray-50",
        "data-[state=selected]:bg-gray-100",
        className
      )}
      {...props}
    />
  )
)
TableRow.displayName = "TableRow"

// =========== TableHead (th) ===========
export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** Text alignment */
  readonly align?: "left" | "center" | "right"
}

const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, align = "left", ...props }, ref) => (
    <th
      ref={ref}
      className={cn(
        "px-4 py-3 text-sm font-semibold text-gray-900",
        align === "left" && "text-left",
        align === "center" && "text-center",
        align === "right" && "text-right",
        "[&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
)
TableHead.displayName = "TableHead"

// =========== TableCell (td) ===========
export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /** Text alignment */
  readonly align?: "left" | "center" | "right"
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, align = "left", ...props }, ref) => (
    <td
      ref={ref}
      className={cn(
        "px-4 py-4",
        align === "left" && "text-left",
        align === "center" && "text-center",
        align === "right" && "text-right",
        "[&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
)
TableCell.displayName = "TableCell"

// =========== TableCaption ===========
const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption ref={ref} className={cn("mt-4 text-sm text-gray-500", className)} {...props} />
))
TableCaption.displayName = "TableCaption"

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
