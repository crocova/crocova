"use client"

import { ReactNode } from "react"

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
    <div className={cn("not-prose my-8 overflow-x-auto", className)}>
      <table className="w-full border-collapse">
        {caption && <caption className="mb-2 text-left text-sm text-gray-500">{caption}</caption>}
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th
                key={index}
                className={cn(
                  "font-primary border-b-2 border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm font-semibold text-gray-900",
                  index === highlightColumn && "bg-[#80018a]/10 text-[#80018a]"
                )}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className={cn(rowIndex % 2 === 1 && "bg-gray-50/50")}>
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={cn(
                    "border-b border-gray-200 px-4 py-3 text-sm text-gray-600",
                    cellIndex === 0 && "font-primary font-medium text-gray-900",
                    cellIndex === highlightColumn && "bg-[#80018a]/5 text-[#80018a]"
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
