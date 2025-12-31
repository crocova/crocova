"use client"

import * as React from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { CriterionScore } from "@/types/journey"

interface CriteriaRingChartProps {
  readonly criteriaScores: CriterionScore[]
  readonly size?: number
  readonly strokeWidth?: number
  readonly className?: string
}

// Color thresholds for score visualization
const getScoreColor = (score: number): string => {
  if (score >= 75) return "#10b981" // green - excellent
  if (score >= 50) return "#f59e0b" // orange - acceptable
  return "#ef4444" // red - needs improvement
}

// Convert polar coordinates to cartesian
const polarToCartesian = (
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number
) => {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  }
}

// Create SVG arc path
const describeArc = (
  x: number,
  y: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string => {
  const start = polarToCartesian(x, y, radius, endAngle)
  const end = polarToCartesian(x, y, radius, startAngle)
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1"

  return ["M", start.x, start.y, "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(" ")
}

export function CriteriaRingChart({
  criteriaScores,
  size = 64,
  strokeWidth = 8,
  className,
}: CriteriaRingChartProps) {
  const t = useTranslations()
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null)

  if (!criteriaScores || criteriaScores.length === 0) {
    return null
  }

  const center = size / 2
  const radius = (size - strokeWidth) / 2

  // Calculate equal segments
  const segmentAngle = 360 / criteriaScores.length
  const gap = 3 // Gap between segments in degrees for border visibility

  // Count excellent criteria (score >= 75)
  const excellentCount = criteriaScores.filter((c) => c.score >= 75).length
  const totalCount = criteriaScores.length

  return (
    <div className={cn("relative flex-shrink-0", className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />

        {/* Criterion segments with borders */}
        {criteriaScores.map((criterion, index) => {
          const startAngle = index * segmentAngle + gap / 2
          const endAngle = (index + 1) * segmentAngle - gap / 2
          const color = getScoreColor(criterion.score)
          const isHovered = hoveredIndex === index

          return (
            <g key={criterion.criterionId}>
              {/* Border (white outline behind) */}
              <path
                d={describeArc(center, center, radius, startAngle, endAngle)}
                fill="none"
                stroke="white"
                strokeWidth={strokeWidth + 2}
                strokeLinecap="round"
              />
              {/* Colored segment */}
              <path
                d={describeArc(center, center, radius, startAngle, endAngle)}
                fill="none"
                stroke={color}
                strokeWidth={isHovered ? strokeWidth + 1 : strokeWidth}
                strokeLinecap="round"
                className="cursor-pointer transition-all duration-150"
                style={{
                  filter: isHovered ? "brightness(1.1)" : undefined,
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            </g>
          )
        })}

        {/* Center text: X/Y */}
        <text
          x={center}
          y={center}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-gray-700 text-[10px] font-semibold"
        >
          {excellentCount}/{totalCount}
        </text>
      </svg>

      {/* Tooltip */}
      {hoveredIndex !== null && criteriaScores[hoveredIndex] && (
        <div
          className="pointer-events-none absolute z-50 rounded-md bg-gray-900 px-2 py-1 text-xs whitespace-nowrap text-white shadow-lg"
          style={{
            left: "50%",
            top: -8,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div className="font-medium">{criteriaScores[hoveredIndex].criterionName}</div>
          <div className="text-gray-300">
            {t("journeys.cvAnalysis.score")}: {criteriaScores[hoveredIndex].score}
          </div>
          {/* Arrow */}
          <div
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              bottom: -4,
              width: 0,
              height: 0,
              borderLeft: "4px solid transparent",
              borderRight: "4px solid transparent",
              borderTop: "4px solid #111827",
            }}
          />
        </div>
      )}
    </div>
  )
}
