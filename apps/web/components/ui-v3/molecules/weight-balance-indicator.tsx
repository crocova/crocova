"use client"

import * as React from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { CriterionConfig } from "@/types/journey"

import { Button } from "../atoms/button"
import { CheckIcon, WarningIcon } from "../atoms/icons"

interface WeightBalanceIndicatorProps {
  readonly criteria: CriterionConfig[]
  readonly onAutoBalance?: () => void
  readonly className?: string
}

// Color palette for criteria segments
const COLORS = [
  "bg-purple-500",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-indigo-500",
  "bg-orange-500",
]

export function WeightBalanceIndicator({
  criteria,
  onAutoBalance,
  className,
}: WeightBalanceIndicatorProps) {
  const t = useTranslations()

  const totalWeight = React.useMemo(
    () => criteria.reduce((sum, c) => sum + c.weight, 0),
    [criteria]
  )

  const isBalanced = totalWeight === 100
  const isClose = totalWeight >= 95 && totalWeight <= 105
  const difference = totalWeight - 100

  return (
    <div className={cn("space-y-2", className)}>
      {/* Visual Bar */}
      <div className="flex h-3 overflow-hidden rounded-full bg-gray-100">
        {criteria.map((criterion, index) => (
          <div
            key={criterion.id}
            className={cn(
              "flex items-center justify-center transition-all",
              COLORS[index % COLORS.length],
              index === 0 && "rounded-l-full",
              index === criteria.length - 1 && "rounded-r-full"
            )}
            style={{ width: `${Math.max(criterion.weight, 2)}%` }}
            title={`${criterion.name}: ${criterion.weight}%`}
          />
        ))}
        {/* Overflow indicator if > 100% */}
        {totalWeight > 100 && (
          <div className="bg-red-500" style={{ width: `${Math.min(totalWeight - 100, 20)}%` }} />
        )}
      </div>

      {/* Labels */}
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {criteria.map((criterion, index) => (
          <div key={criterion.id} className="flex items-center gap-1.5">
            <div className={cn("h-2.5 w-2.5 rounded-full", COLORS[index % COLORS.length])} />
            <span className="text-xs text-gray-600">
              {criterion.name}{" "}
              {t("journeys.cvAnalysis.weightPercent", { weight: criterion.weight })}
            </span>
          </div>
        ))}
      </div>

      {/* Status Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isBalanced ? (
            <>
              <CheckIcon size="xs" className="text-green-500" />
              <span className="text-xs font-medium text-green-600">
                {t("journeys.cvAnalysis.weightsBalanced")}
              </span>
            </>
          ) : isClose ? (
            <>
              <WarningIcon size="xs" className="text-amber-500" />
              <span className="text-xs font-medium text-amber-600">
                {t("journeys.cvAnalysis.weightsTotal", { total: totalWeight })}
                {difference > 0 ? ` (+${difference}%)` : ` (${difference}%)`}
              </span>
            </>
          ) : (
            <>
              <WarningIcon size="xs" className="text-red-500" />
              <span className="text-xs font-medium text-red-600">
                {t("journeys.cvAnalysis.weightsMustEqual100", { total: totalWeight })}
              </span>
            </>
          )}
        </div>

        {onAutoBalance && !isBalanced && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onAutoBalance}
            className="h-7 text-xs text-purple-600 hover:bg-purple-50 hover:text-purple-700"
          >
            {t("journeys.cvAnalysis.autoBalance")}
          </Button>
        )}
      </div>
    </div>
  )
}

/**
 * Compact inline version for display in templates
 */
export function WeightBalanceBar({
  criteria,
  className,
}: {
  readonly criteria: CriterionConfig[]
  readonly className?: string
}) {
  return (
    <div className={cn("flex h-2 overflow-hidden rounded-full bg-gray-100", className)}>
      {criteria.map((criterion, index) => (
        <div
          key={criterion.id}
          className={cn(
            COLORS[index % COLORS.length],
            index === 0 && "rounded-l-full",
            index === criteria.length - 1 && "rounded-r-full"
          )}
          style={{ width: `${criterion.weight}%` }}
          title={`${criterion.name}: ${criterion.weight}%`}
        />
      ))}
    </div>
  )
}
