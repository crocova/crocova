"use client"

import { useMemo } from "react"

import { format, parseISO } from "date-fns"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import type { TimeSeriesDataPointDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Heading } from "../atoms/heading"

interface ApplicationsChartProps {
  readonly data: TimeSeriesDataPointDto[]
  readonly title: string
  readonly className?: string
  readonly isLoading?: boolean
}

export function ApplicationsChart({
  data,
  title,
  className,
  isLoading = false,
}: ApplicationsChartProps) {
  const t = useTranslations()

  const chartData = useMemo(() => {
    return data.map((point) => ({
      date: point.date,
      value: point.value,
      label: format(parseISO(point.date), "MMM d"),
    }))
  }, [data])

  const hasData = data.some((point) => point.value > 0)

  return (
    <div className={cn("rounded-lg border border-gray-200 bg-white p-5 shadow-sm", className)}>
      <Heading level={3} size="sm" className="mb-4 font-medium text-gray-700">
        {title}
      </Heading>
      <div className="h-[200px]">
        {isLoading ? (
          <div className="h-full w-full animate-pulse rounded bg-gray-100" />
        ) : hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                interval="preserveStartEnd"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                allowDecimals={false}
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
                          {tooltipData.value} {t("dashboard.analytics.applicationsLabel")}
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar dataKey="value" fill="#a800b7" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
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
