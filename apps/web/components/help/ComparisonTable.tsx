"use client"

import { ReactNode } from "react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui-v3/atoms/table"
import { cn } from "@/lib/utils"

interface ComparisonTableProps {
  readonly headers: string[]
  readonly rows: (string | ReactNode)[][]
  readonly caption?: string
  readonly highlightColumn?: number
  readonly className?: string
}

export function ComparisonTable({
  headers,
  rows,
  caption,
  highlightColumn,
  className,
}: ComparisonTableProps) {
  return (
    <div className={cn("not-prose my-8", className)}>
      <Table className="border-collapse">
        {caption && <caption className="mb-2 text-left text-sm text-gray-500">{caption}</caption>}
        <TableHeader>
          <TableRow hoverable={false} className="border-b-2">
            {headers.map((header, index) => (
              <TableHead
                key={index}
                className={cn(
                  "font-primary bg-gray-50",
                  index === highlightColumn && "bg-[#80018a]/10 text-[#80018a]"
                )}
              >
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, rowIndex) => (
            <TableRow
              key={rowIndex}
              hoverable={false}
              className={cn(rowIndex % 2 === 1 && "bg-gray-50/50")}
            >
              {row.map((cell, cellIndex) => (
                <TableCell
                  key={cellIndex}
                  className={cn(
                    "text-gray-600",
                    cellIndex === 0 && "font-primary font-medium text-gray-900",
                    cellIndex === highlightColumn && "bg-[#80018a]/5 text-[#80018a]"
                  )}
                >
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
