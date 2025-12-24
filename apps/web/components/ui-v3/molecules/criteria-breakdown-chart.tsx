"use client"

import * as React from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { CriterionScore } from "@/types/journey"

import { Button } from "../atoms/button"
import { ChartIcon, TableIcon, WarningIcon } from "../atoms/icons"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../atoms/table"

interface CriteriaBreakdownChartProps {
  readonly criteriaScores: CriterionScore[]
  readonly defaultView?: "chart" | "table"
  readonly showViewToggle?: boolean
  readonly className?: string
  /** Callback when chart enters/exits interactive zoom mode */
  readonly onChartFocusChange?: (isFocused: boolean) => void
}

// Color palette for criteria
const COLORS = [
  { stroke: "#8b5cf6", fill: "#8b5cf620" }, // purple
  { stroke: "#3b82f6", fill: "#3b82f620" }, // blue
  { stroke: "#10b981", fill: "#10b98120" }, // emerald
  { stroke: "#f59e0b", fill: "#f59e0b20" }, // amber
  { stroke: "#ef4444", fill: "#ef444420" }, // red
  { stroke: "#06b6d4", fill: "#06b6d420" }, // cyan
  { stroke: "#6366f1", fill: "#6366f120" }, // indigo
  { stroke: "#f97316", fill: "#f9731620" }, // orange
]

export function CriteriaBreakdownChart({
  criteriaScores,
  defaultView = "chart",
  showViewToggle = true,
  className,
  onChartFocusChange,
}: CriteriaBreakdownChartProps) {
  const t = useTranslations()
  const [view, setView] = React.useState<"chart" | "table">(defaultView)
  const [expandedCriterion, setExpandedCriterion] = React.useState<string | null>(null)

  return (
    <div className={cn("space-y-3", className)}>
      {/* View Toggle */}
      {showViewToggle && (
        <div className="flex justify-end gap-1">
          <Button
            variant={view === "chart" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("chart")}
            className={cn("h-7 px-2", view === "chart" && "bg-[#8a0194]")}
            disabled={criteriaScores.length < 3}
            title={criteriaScores.length < 3 ? "Radar chart requires 3+ criteria" : ""}
          >
            <ChartIcon size="xs" />
          </Button>
          <Button
            variant={view === "table" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("table")}
            className={cn("h-7 px-2", view === "table" && "bg-[#8a0194]")}
          >
            <TableIcon size="xs" />
          </Button>
        </div>
      )}

      {/* Radar Chart View */}
      {view === "chart" && criteriaScores.length >= 3 && (
        <RadarChart criteriaScores={criteriaScores} onFocusChange={onChartFocusChange} />
      )}

      {/* Table View */}
      {view === "table" && (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <Table className="w-full table-fixed text-sm">
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="w-[50%] px-3 py-2 font-medium text-gray-600">
                  {t("journeys.cvAnalysis.criterion")}
                </TableHead>
                <TableHead align="center" className="w-[16%] px-3 py-2 font-medium text-gray-600">
                  {t("journeys.cvAnalysis.score")}
                </TableHead>
                <TableHead align="center" className="w-[18%] px-3 py-2 font-medium text-gray-600">
                  {t("journeys.cvAnalysis.contribution")}
                </TableHead>
                <TableHead align="center" className="w-[16%] px-3 py-2 font-medium text-gray-600">
                  {t("journeys.cvAnalysis.weight")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {criteriaScores.map((criterion, index) => {
                const isUnmetRequired = criterion.isRequired && !criterion.requirementMet
                return (
                  <React.Fragment key={criterion.criterionId}>
                    <TableRow
                      className={cn(
                        "cursor-pointer border-t border-gray-100 transition-colors hover:bg-purple-50",
                        expandedCriterion === criterion.criterionId && "bg-purple-50"
                      )}
                      onClick={() =>
                        setExpandedCriterion(
                          expandedCriterion === criterion.criterionId ? null : criterion.criterionId
                        )
                      }
                    >
                      <TableCell className="px-3 py-2">
                        <div className="flex min-w-0 items-start gap-2">
                          {/* Expand chevron */}
                          <svg
                            className={cn(
                              "mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400 transition-transform",
                              expandedCriterion === criterion.criterionId && "rotate-90"
                            )}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                          {/* Color dot */}
                          <div
                            className="mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full"
                            style={{
                              backgroundColor: COLORS[index % COLORS.length].stroke,
                            }}
                          />
                          <span className="font-medium text-gray-700">
                            {criterion.criterionName}
                          </span>
                        </div>
                      </TableCell>
                      {/* Score - the AI evaluated score */}
                      <TableCell align="center" className="px-3 py-2">
                        <span className="text-gray-600">{criterion.score}</span>
                      </TableCell>
                      {/* Contribution - weighted points added to final score */}
                      <TableCell align="center" className="px-3 py-2">
                        {(() => {
                          const effectiveScore = isUnmetRequired ? 0 : criterion.score
                          const contribution = (effectiveScore * criterion.weight) / 100
                          return (
                            <span
                              className={cn(
                                "font-semibold",
                                isUnmetRequired
                                  ? "text-red-600"
                                  : contribution >= 7
                                    ? "text-green-600"
                                    : contribution >= 5
                                      ? "text-amber-600"
                                      : "text-gray-600"
                              )}
                            >
                              {contribution.toFixed(1)}
                            </span>
                          )
                        })()}
                      </TableCell>
                      <TableCell align="center" className="px-3 py-2 text-gray-500">
                        {criterion.weight}%
                      </TableCell>
                    </TableRow>
                    {expandedCriterion === criterion.criterionId && (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="border-l-2 border-[#8a0194] bg-gray-50/50 py-3 pr-4 pl-10"
                        >
                          {isUnmetRequired && (
                            <div className="mb-2 flex items-start gap-2 rounded border border-rose-200 bg-rose-50 p-2">
                              <WarningIcon
                                size="sm"
                                className="mt-0.5 flex-shrink-0 text-rose-500"
                              />
                              <p className="text-sm text-rose-700">
                                {t("journeys.cvAnalysis.unmetReasonText", {
                                  score: criterion.score,
                                  threshold: 50,
                                })}
                              </p>
                            </div>
                          )}
                          <p className="text-sm leading-relaxed text-gray-600">
                            {criterion.explanation}
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                )
              })}
            </TableBody>
            <TableFooter className="border-t-2 border-gray-200 bg-gray-100">
              <TableRow>
                <TableCell className="px-3 py-2 font-semibold text-gray-700">
                  {t("journeys.cvAnalysis.total")}
                </TableCell>
                <TableCell />
                <TableCell align="center" className="px-3 py-2 font-bold text-purple-600">
                  {criteriaScores
                    .reduce((sum, criterion) => {
                      const isUnmet = criterion.isRequired && !criterion.requirementMet
                      const effective = isUnmet ? 0 : criterion.score
                      return sum + (effective * criterion.weight) / 100
                    }, 0)
                    .toFixed(1)}
                </TableCell>
                <TableCell align="center" className="px-3 py-2 font-medium text-gray-500">
                  100%
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      )}
    </div>
  )
}

/**
 * World-class radar/spider chart component with HTML labels and pan/zoom
 * Uses click-to-focus pattern to avoid hijacking sidebar scroll
 */
function RadarChart({
  criteriaScores,
  onFocusChange,
}: {
  readonly criteriaScores: CriterionScore[]
  readonly onFocusChange?: (isFocused: boolean) => void
}) {
  const t = useTranslations()
  const containerRef = React.useRef<HTMLDivElement>(null)
  const svgSize = 180 // SVG chart size
  const labelPadding = 120 // Space for labels around the chart
  const containerSize = svgSize + labelPadding * 2 // Total container size

  const center = svgSize / 2
  const maxRadius = (svgSize - 20) / 2 // Chart radius

  // Focus state - only capture scroll/pan when focused
  const [isFocused, setIsFocused] = React.useState(false)

  // Notify parent when focus changes (to disable drawer scroll)
  React.useEffect(() => {
    onFocusChange?.(isFocused)
  }, [isFocused, onFocusChange])

  // Lock ALL scroll (body, kanban, etc.) when chart is in zoom mode
  React.useEffect(() => {
    if (isFocused) {
      // Save current overflow styles
      const originalOverflow = document.body.style.overflow
      const originalOverflowX = document.body.style.overflowX

      // Lock body scroll - this prevents ALL parent containers from scrolling
      document.body.style.overflow = "hidden"
      document.body.style.overflowX = "hidden"

      return () => {
        // Restore on unfocus/unmount
        document.body.style.overflow = originalOverflow
        document.body.style.overflowX = originalOverflowX
      }
    }
  }, [isFocused])

  // Pan/zoom state
  const [transform, setTransform] = React.useState({ x: 0, y: 0, scale: 1 })
  const [isDragging, setIsDragging] = React.useState(false)
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 })

  // Click outside or Escape to unfocus
  React.useEffect(() => {
    if (!isFocused) return

    const handleClickOutside = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsFocused(false)
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFocused(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [isFocused])

  // Calculate points for each criterion
  const angleStep = (2 * Math.PI) / criteriaScores.length
  const startAngle = -Math.PI / 2 // Start from top

  // Get label positioning styles based on angle
  const getLabelStyle = (angle: number): React.CSSProperties => {
    const normalized = ((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)

    // Right side (around 0° / 2π)
    if (normalized > (5 * Math.PI) / 3 || normalized < Math.PI / 3) {
      return { transform: "translateY(-50%)", textAlign: "left" }
    }
    // Left side (around π)
    if (normalized > (2 * Math.PI) / 3 && normalized < (4 * Math.PI) / 3) {
      return { transform: "translate(-100%, -50%)", textAlign: "right" }
    }
    // Top (around 3π/2 which is -π/2 normalized)
    if (normalized > Math.PI) {
      return { transform: "translate(-50%, -100%)", textAlign: "center" }
    }
    // Bottom (around π/2)
    return { transform: "translate(-50%, 0)", textAlign: "center" }
  }

  const points = criteriaScores.map((criterion, index) => {
    const angle = startAngle + index * angleStep
    const radius = (criterion.score / 100) * maxRadius
    const labelDistance = maxRadius + 15
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
      labelX: center + labelDistance * Math.cos(angle),
      labelY: center + labelDistance * Math.sin(angle),
      angle,
      criterion,
    }
  })

  // Create polygon path
  const polygonPath = points.map((p) => `${p.x},${p.y}`).join(" ")

  // Grid levels
  const gridLevels = [0.25, 0.5, 0.75, 1]

  // Mouse handlers for pan - only when focused
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isFocused || e.button !== 0) return // Only when focused and left click
    setIsDragging(true)
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    setTransform((prev) => ({
      ...prev,
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    }))
  }

  const handleMouseUp = () => setIsDragging(false)
  const handleMouseLeave = () => setIsDragging(false)

  // Wheel handler for zoom - only when focused (prevents sidebar scroll hijacking)
  const handleWheel = (e: React.WheelEvent) => {
    if (!isFocused) return // Let scroll pass through to sidebar!

    e.preventDefault()
    e.stopPropagation()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    setTransform((prev) => ({
      ...prev,
      scale: Math.min(2.5, Math.max(0.5, prev.scale * delta)),
    }))
  }

  // Reset transform
  const resetTransform = () => setTransform({ x: 0, y: 0, scale: 1 })

  return (
    <div className="relative m-4 flex flex-col items-center">
      {/* Interactive chart container with focus state */}
      <div
        ref={containerRef}
        onClick={() => setIsFocused(true)}
        className={cn(
          "relative rounded-xl border-2 p-3 transition-all duration-200",
          isFocused
            ? "border-purple-500 bg-purple-50/30 shadow-lg ring-2 ring-purple-200"
            : "border-gray-200 bg-gray-50/50 hover:border-gray-300"
        )}
      >
        {/* "Click to interact" overlay when not focused */}
        {!isFocused && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-xl opacity-0 transition-opacity hover:opacity-100">
            <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm backdrop-blur">
              {t("journeys.cvAnalysis.clickToInteract")}
            </span>
          </div>
        )}

        {/* Zoom controls - always visible, bottom-right */}
        <div className="absolute right-1 bottom-1 z-10 flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              setTransform((prev) => ({ ...prev, scale: Math.min(2.5, prev.scale * 1.2) }))
            }}
            className="rounded bg-white p-1.5 text-gray-600 shadow-sm hover:bg-gray-100"
            title={t("journeys.cvAnalysis.zoomIn")}
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              setTransform((prev) => ({ ...prev, scale: Math.max(0.5, prev.scale * 0.8) }))
            }}
            className="rounded bg-white p-1.5 text-gray-600 shadow-sm hover:bg-gray-100"
            title={t("journeys.cvAnalysis.zoomOut")}
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              resetTransform()
            }}
            className="rounded bg-white p-1.5 text-gray-600 shadow-sm hover:bg-gray-100"
            title={t("journeys.cvAnalysis.resetView")}
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </Button>
        </div>

        {/* Chart container with pan/zoom */}
        <div
          className="overflow-hidden rounded-lg"
          style={{ width: containerSize, height: containerSize, overscrollBehavior: "contain" }}
          onWheel={handleWheel}
        >
          <div
            className="relative select-none"
            style={{
              width: containerSize,
              height: containerSize,
              transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
              transformOrigin: "center center",
              cursor: isFocused ? (isDragging ? "grabbing" : "grab") : "pointer",
              transition: isDragging ? "none" : "transform 0.1s ease-out",
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
          >
            {/* SVG Chart centered in container */}
            <svg
              className="absolute"
              style={{ left: labelPadding, top: labelPadding }}
              width={svgSize}
              height={svgSize}
              viewBox={`0 0 ${svgSize} ${svgSize}`}
            >
              {/* Background */}
              <circle cx={center} cy={center} r={maxRadius} fill="#fafafa" />

              {/* Grid circles */}
              {gridLevels.map((level) => (
                <circle
                  key={level}
                  cx={center}
                  cy={center}
                  r={maxRadius * level}
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth={level === 1 ? 1.5 : 1}
                  strokeDasharray={level < 1 ? "2,2" : "none"}
                />
              ))}

              {/* Axis lines */}
              {points.map((point, index) => {
                const angle = startAngle + index * angleStep
                const endX = center + maxRadius * Math.cos(angle)
                const endY = center + maxRadius * Math.sin(angle)
                return (
                  <line
                    key={index}
                    x1={center}
                    y1={center}
                    x2={endX}
                    y2={endY}
                    stroke="#e5e7eb"
                    strokeWidth={1}
                  />
                )
              })}

              {/* Data polygon */}
              <polygon
                points={polygonPath}
                fill="#8b5cf625"
                stroke="#8b5cf6"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />

              {/* Data points with scores */}
              {points.map((point, index) => (
                <g key={index}>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={5}
                    fill="#8b5cf6"
                    stroke="white"
                    strokeWidth={2}
                  />
                  <text
                    x={point.x}
                    y={point.y - 10}
                    textAnchor="middle"
                    className="fill-purple-700 text-[9px] font-bold"
                  >
                    {point.criterion.score}
                  </text>
                </g>
              ))}
            </svg>

            {/* HTML Labels positioned around the SVG */}
            {points.map((point, index) => (
              <div
                key={index}
                className="absolute text-[11px] font-medium whitespace-nowrap text-gray-700"
                style={{
                  left: labelPadding + point.labelX,
                  top: labelPadding + point.labelY,
                  ...getLabelStyle(point.angle),
                }}
              >
                {point.criterion.criterionName}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic hint text */}
      <p className="mt-2 text-center text-[10px] text-gray-400">
        {isFocused
          ? t("journeys.cvAnalysis.chartDragHint")
          : t("journeys.cvAnalysis.chartClickHint")}
      </p>
    </div>
  )
}
