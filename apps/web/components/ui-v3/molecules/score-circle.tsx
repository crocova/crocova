"use client"

import * as React from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { CheckCircleIcon, CloseIcon, WarningIcon } from "../atoms/icons"

interface ScoreCircleProps {
  readonly score: number
  readonly passed: boolean
  readonly threshold: number
  readonly size?: "sm" | "md" | "lg"
  readonly showLabel?: boolean
  readonly animated?: boolean
  readonly className?: string
  /** Whether any required criteria were not met */
  readonly hasRequiredFailure?: boolean
}

// Get score classification
function getScoreClassification(score: number): {
  label: string
  colorClass: string
  bgClass: string
  ringClass: string
} {
  if (score >= 85)
    return {
      label: "Excellent",
      colorClass: "text-green-600",
      bgClass: "bg-green-50",
      ringClass: "stroke-green-500",
    }
  if (score >= 70)
    return {
      label: "Good",
      colorClass: "text-blue-600",
      bgClass: "bg-blue-50",
      ringClass: "stroke-blue-500",
    }
  if (score >= 60)
    return {
      label: "Fair",
      colorClass: "text-amber-600",
      bgClass: "bg-amber-50",
      ringClass: "stroke-amber-500",
    }
  return {
    label: "Low",
    colorClass: "text-rose-600",
    bgClass: "bg-rose-50",
    ringClass: "stroke-rose-400",
  }
}

// Size configurations
const SIZE_CONFIG = {
  sm: { outer: 64, stroke: 4, textSize: "text-lg", labelSize: "text-xs" },
  md: { outer: 96, stroke: 6, textSize: "text-2xl", labelSize: "text-sm" },
  lg: { outer: 128, stroke: 8, textSize: "text-4xl", labelSize: "text-base" },
}

export function ScoreCircle({
  score,
  passed,
  threshold,
  size = "md",
  showLabel = true,
  animated = true,
  className,
  hasRequiredFailure = false,
}: ScoreCircleProps) {
  const t = useTranslations()
  const [circleProgress, setCircleProgress] = React.useState(animated ? 0 : score)
  const classification = getScoreClassification(score)
  const config = SIZE_CONFIG[size]

  // Animate circle on mount (fast, 500ms)
  React.useEffect(() => {
    if (!animated) {
      setCircleProgress(score)
      return
    }

    const duration = 500 // ms - fast animation
    const steps = 30
    const increment = score / steps
    let step = 0

    const timer = setInterval(() => {
      step++
      setCircleProgress(Math.min(score, Math.round(increment * step)))

      if (step >= steps) {
        clearInterval(timer)
        setCircleProgress(score)
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [score, animated])

  // SVG circle calculations
  const radius = (config.outer - config.stroke) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (circleProgress / 100) * circumference

  return (
    <div className={cn("inline-flex flex-col items-center", className)}>
      {/* Score Circle */}
      <div className="relative" style={{ width: config.outer, height: config.outer }}>
        {/* Background Circle */}
        <svg className="absolute inset-0" viewBox={`0 0 ${config.outer} ${config.outer}`}>
          <circle
            cx={config.outer / 2}
            cy={config.outer / 2}
            r={radius}
            fill="none"
            strokeWidth={config.stroke}
            className="stroke-gray-100"
          />
          {/* Progress Circle */}
          <circle
            cx={config.outer / 2}
            cy={config.outer / 2}
            r={radius}
            fill="none"
            strokeWidth={config.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn(classification.ringClass, "transition-all duration-500")}
            style={{
              transform: "rotate(-90deg)",
              transformOrigin: "center",
            }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("font-bold", config.textSize, classification.colorClass)}>
            {score}
          </span>
          {size !== "sm" && <span className="text-xs text-gray-400">/ 100</span>}
        </div>
      </div>

      {/* Pass/Fail Badge */}
      {showLabel && (
        <div
          className={cn(
            "mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1",
            passed ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          )}
        >
          {passed ? <CheckCircleIcon size="xs" /> : <CloseIcon size="xs" />}
          <span className={cn("font-medium", config.labelSize)}>
            {passed ? t("journeys.cvAnalysis.passed") : t("journeys.cvAnalysis.failed")}
          </span>
        </div>
      )}

      {/* Required Criteria Failure Warning */}
      {showLabel && hasRequiredFailure && (
        <div className="mt-1.5 flex items-center gap-1 text-red-600">
          <WarningIcon size="xs" />
          <span className="text-xs font-medium">{t("journeys.cvAnalysis.requiredNotMet")}</span>
        </div>
      )}

      {/* Classification Label */}
      {showLabel && size !== "sm" && (
        <span className={cn("mt-1", config.labelSize, classification.colorClass)}>
          {classification.label}
        </span>
      )}

      {/* Threshold Indicator */}
      {showLabel && size !== "sm" && (
        <span className="mt-0.5 text-xs text-gray-400">
          {t("journeys.cvAnalysis.thresholdLabel", { threshold })}
        </span>
      )}
    </div>
  )
}

/**
 * Compact inline score display
 */
export function ScoreBadge({
  score,
  passed,
  className,
}: {
  readonly score: number
  readonly passed: boolean
  readonly className?: string
}) {
  const classification = getScoreClassification(score)

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5",
        classification.bgClass,
        className
      )}
    >
      <span className={cn("text-sm font-semibold", classification.colorClass)}>{score}%</span>
      <span className={cn("text-xs", classification.colorClass)}>{classification.label}</span>
      {passed ? (
        <CheckCircleIcon size="xs" className="text-green-500" />
      ) : (
        <CloseIcon size="xs" className="text-red-500" />
      )}
    </div>
  )
}
