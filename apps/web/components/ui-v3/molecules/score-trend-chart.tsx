"use client"

import { useMemo } from "react"

import { format, parseISO } from "date-fns"
import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import type { TimeSeriesDataPointDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Heading } from "../atoms/heading"

interface ScoreTrendChartProps {
  readonly data: TimeSeriesDataPointDto[]
  readonly title: string
  readonly threshold?: number
  readonly className?: string
  readonly isLoading?: boolean
}

export function ScoreTrendChart({
  data,
  title,
  threshold = 70,
  className,
  isLoading = false,
}: ScoreTrendChartProps) {
  const t = useTranslations()

  const chartData = useMemo(() => {
    return data.map((point) => ({
      date: point.date,
      value: point.value,
      label: format(parseISO(point.date), "MMM d"),
    }))
  }, [data])

  const hasData = data.some((point) => point.value > 0)

  const dashPattern = "4 4"

  return (
    <div className={cn("rounded-lg border border-gray-200 bg-white p-5 shadow-sm", className)}>
      <div className="mb-4 flex items-center justify-between">
        <Heading level={3} size="sm" className="font-medium text-gray-700">
          {title}
        </Heading>
        {hasData && !isLoading && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="inline-block h-0.5 w-4 bg-green-500" />
            <span>{t("dashboard.analytics.passThreshold", { threshold })}</span>
          </div>
        )}
      </div>
      <div className="h-[200px]">
        {isLoading ? (
          <div className="h-full w-full animate-pulse rounded bg-gray-100" />
        ) : hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a800b7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a800b7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                ticks={[0, 25, 50, 75, 100]}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const tooltipData = payload[0].payload
                    return (
                      <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-md">
                        <p className="text-xs text-gray-500">
                          {format(parseISO(tooltipData.date), "MMM d, yyyy")}
                        </p>
                        <p className="text-sm font-semibold text-gray-900">
                          {t("dashboard.analytics.scoreLabel")}: {tooltipData.value}/100
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <ReferenceLine
                y={threshold}
                stroke="#22c55e"
                strokeDasharray={dashPattern}
                strokeWidth={1.5}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#a800b7"
                strokeWidth={2}
                fill="url(#scoreGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-gray-400">{t("dashboard.analytics.noDataYet")}</p>
          </div>
        )}
      </div>
    </div>
  )
}
