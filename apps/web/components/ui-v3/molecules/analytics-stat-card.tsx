"use client"

import { cn } from "@/lib/utils"

import { TrendDownIcon, TrendUpIcon } from "../atoms/icons"

export interface AnalyticsStatCardProps {
  readonly label: string
  readonly value: string | number | null
  readonly icon: React.ReactNode
  readonly trend?: "up" | "down" | "stable"
  readonly trendLabel?: string
  readonly suffix?: string
  readonly color?: "purple" | "blue" | "green" | "amber" | "gray"
  readonly className?: string
  readonly isLoading?: boolean
}

const colorStyles = {
  purple: {
    iconBg: "bg-purple-100",
    iconText: "text-[#a800b7]",
    valueText: "text-gray-900",
  },
  blue: {
    iconBg: "bg-blue-100",
    iconText: "text-blue-600",
    valueText: "text-gray-900",
  },
  green: {
    iconBg: "bg-green-100",
    iconText: "text-green-600",
    valueText: "text-gray-900",
  },
  amber: {
    iconBg: "bg-amber-100",
    iconText: "text-amber-600",
    valueText: "text-gray-900",
  },
  gray: {
    iconBg: "bg-gray-100",
    iconText: "text-gray-600",
    valueText: "text-gray-900",
  },
}

export function AnalyticsStatCard({
  label,
  value,
  icon,
  trend,
  trendLabel,
  suffix,
  color = "purple",
  className,
  isLoading = false,
}: AnalyticsStatCardProps) {
  const styles = colorStyles[color]
  const displayValue = value === null ? "—" : value

  return (
    <div
      className={cn(
        "rounded-sm border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <div className="mt-2 flex items-baseline gap-1">
            {isLoading ? (
              <div className="h-9 w-16 animate-pulse rounded bg-gray-200" />
            ) : (
              <>
                <span className={cn("text-3xl font-bold", styles.valueText)}>{displayValue}</span>
                {suffix && value !== null && (
                  <span className="text-lg font-medium text-gray-400">{suffix}</span>
                )}
              </>
            )}
          </div>
          {trend && trendLabel && !isLoading && (
            <div className="mt-2 flex items-center gap-1">
              {trend === "up" && <TrendUpIcon size="xs" className="text-green-500" />}
              {trend === "down" && <TrendDownIcon size="xs" className="text-red-500" />}
              <span
                className={cn(
                  "text-xs font-medium",
                  trend === "up" && "text-green-600",
                  trend === "down" && "text-red-600",
                  trend === "stable" && "text-gray-500"
                )}
              >
                {trendLabel}
              </span>
            </div>
          )}
        </div>
        <div className={cn("rounded-lg p-3", styles.iconBg)}>
          <span className={styles.iconText}>{icon}</span>
        </div>
      </div>
    </div>
  )
}
