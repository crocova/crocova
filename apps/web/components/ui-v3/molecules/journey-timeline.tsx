"use client"

import * as React from "react"

import { formatDistanceToNow } from "date-fns"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { AnalyzeCVOutput, JourneyStepType } from "@/types/journey"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import {
  BrainIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ClockIcon,
  CloseIcon,
  LightningIcon,
  PhoneIcon,
  UsersIcon,
  VideoIcon,
} from "../atoms/icons"
import { List, ListItem } from "../atoms/list"
import { CriteriaBreakdownChart } from "./criteria-breakdown-chart"
import { ScoreBadge } from "./score-circle"

// Timeline step status
export type TimelineStepStatus = "completed" | "current" | "pending" | "failed"

// Timeline step data
export interface TimelineStep {
  id: string
  stepName: string
  stepType: JourneyStepType | "APPLICATION_RECEIVED"
  status: TimelineStepStatus
  startedAt?: string
  completedAt?: string
  details?: string
  score?: number
  /** Enhanced CV analysis output (for ANALYZE_CV steps) */
  cvAnalysisOutput?: AnalyzeCVOutput
}

interface JourneyTimelineProps {
  readonly steps: TimelineStep[]
  readonly className?: string
}

// Get icon for step type
function getStepIcon(stepType: JourneyStepType | "APPLICATION_RECEIVED") {
  switch (stepType) {
    case "APPLICATION_RECEIVED":
      return LightningIcon
    case "ANALYZE_CV":
      return BrainIcon
    case "AI_SCREEN_CALL":
      return PhoneIcon
    case "AI_SCREEN_VIDEO":
      return VideoIcon
    case "HIRING_MANAGER_SCREEN":
      return UsersIcon
    case "END":
      return CheckCircleIcon
    default:
      return ClockIcon
  }
}

// Get score label based on value
function getScoreLabel(score: number): { label: string; colorClass: string } {
  if (score >= 85) return { label: "Excellent", colorClass: "text-green-600" }
  if (score >= 70) return { label: "Good", colorClass: "text-blue-600" }
  if (score >= 60) return { label: "Fair", colorClass: "text-amber-600" }
  return { label: "Low", colorClass: "text-red-600" }
}

// Format date for display
function formatStepDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function JourneyTimeline({ steps, className }: JourneyTimelineProps) {
  const t = useTranslations()
  const [expandedStepId, setExpandedStepId] = React.useState<string | null>(null)

  // Calculate progress
  const completedSteps = steps.filter((s) => s.status === "completed").length
  const totalSteps = steps.length

  return (
    <div className={cn("flex flex-col", className)}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <Heading level={3} size="sm" className="text-gray-700">
          {t("journeys.applications.journeyProgress")}
        </Heading>
        <span className="text-xs text-gray-500">
          {completedSteps} of {totalSteps}
        </span>
      </div>

      {/* Timeline */}
      <div className="relative">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1
          const StepIcon = getStepIcon(step.stepType)
          const isExpanded = expandedStepId === step.id
          const hasCVAnalysis = step.stepType === "ANALYZE_CV" && step.cvAnalysisOutput

          return (
            <div key={step.id} className="relative pb-6 last:pb-0">
              {/* Vertical line connecting steps */}
              {!isLast && (
                <div
                  className={cn(
                    "absolute top-6 left-3 h-full w-0.5 -translate-x-1/2",
                    step.status === "completed"
                      ? "bg-green-400"
                      : step.status === "current"
                        ? "bg-purple-300"
                        : "bg-gray-200"
                  )}
                />
              )}

              <div className="flex gap-4">
                {/* Node */}
                <div className="relative z-10 flex-shrink-0">
                  <div
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all",
                      step.status === "completed" && "border-green-500 bg-green-500 text-white",
                      step.status === "current" &&
                        "animate-pulse border-purple-500 bg-purple-500 text-white",
                      step.status === "pending" && "border-gray-300 bg-white text-gray-400",
                      step.status === "failed" && "border-red-500 bg-red-500 text-white"
                    )}
                  >
                    {step.status === "completed" ? (
                      <CheckCircleIcon size="xs" />
                    ) : step.status === "failed" ? (
                      <CloseIcon size="xs" />
                    ) : (
                      <StepIcon size="xs" />
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 pt-0.5">
                  {/* Step header */}
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "font-medium",
                        step.status === "pending" ? "text-gray-500" : "text-gray-900"
                      )}
                    >
                      {step.stepName}
                    </span>
                    {step.status === "current" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-purple-500" />
                        Current
                      </span>
                    )}
                  </div>

                  {/* Timestamp */}
                  {step.startedAt && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      {formatStepDate(step.startedAt)}
                      {step.completedAt && (
                        <span className="text-gray-400">
                          {" "}
                          · {formatDistanceToNow(new Date(step.completedAt), { addSuffix: false })}
                        </span>
                      )}
                    </p>
                  )}

                  {/* Enhanced CV Analysis Results */}
                  {hasCVAnalysis && step.cvAnalysisOutput && (
                    <div className="mt-2">
                      {/* Score Badge with Expand Button */}
                      <div className="flex items-center gap-2">
                        <ScoreBadge
                          score={step.cvAnalysisOutput.score}
                          passed={step.cvAnalysisOutput.passed}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedStepId(isExpanded ? null : step.id)}
                          className="h-7 px-2 text-xs text-gray-500 hover:text-gray-700"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUpIcon size="xs" className="mr-1" />
                              {t("journeys.applications.hideDetails")}
                            </>
                          ) : (
                            <>
                              <ChevronDownIcon size="xs" className="mr-1" />
                              {t("journeys.applications.viewDetails")}
                            </>
                          )}
                        </Button>
                      </div>

                      {/* Expanded Details */}
                      {isExpanded && (
                        <div className="mt-3 space-y-3 rounded-lg border border-gray-100 bg-gray-50 p-3">
                          {/* Summary */}
                          <div>
                            <p className="text-sm text-gray-700">{step.cvAnalysisOutput.summary}</p>
                          </div>

                          {/* Criteria Breakdown */}
                          {step.cvAnalysisOutput.criteriaScores.length > 0 && (
                            <div>
                              <Heading
                                level={5}
                                size="xs"
                                className="mb-2 font-medium text-gray-500 uppercase"
                              >
                                {t("journeys.cvAnalysis.criterionBreakdown")}
                              </Heading>
                              <CriteriaBreakdownChart
                                criteriaScores={step.cvAnalysisOutput.criteriaScores}
                                defaultView="table"
                                showViewToggle={false}
                              />
                            </div>
                          )}

                          {/* Strengths */}
                          {step.cvAnalysisOutput.strengths.length > 0 && (
                            <div>
                              <Heading
                                level={5}
                                size="xs"
                                className="mb-1.5 font-medium text-gray-500 uppercase"
                              >
                                {t("journeys.cvAnalysis.strengths")}
                              </Heading>
                              <List spacing="sm">
                                {step.cvAnalysisOutput.strengths.slice(0, 3).map((s, i) => (
                                  <ListItem
                                    key={i}
                                    className="flex items-start gap-2 text-sm text-gray-600"
                                  >
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
                                    <span>
                                      <strong className="text-gray-700">{s.category}:</strong>{" "}
                                      {s.description}
                                    </span>
                                  </ListItem>
                                ))}
                              </List>
                            </div>
                          )}

                          {/* Concerns */}
                          {step.cvAnalysisOutput.concerns.length > 0 && (
                            <div>
                              <Heading
                                level={5}
                                size="xs"
                                className="mb-1.5 font-medium text-gray-500 uppercase"
                              >
                                {t("journeys.cvAnalysis.concerns")}
                              </Heading>
                              <List spacing="sm">
                                {step.cvAnalysisOutput.concerns.slice(0, 3).map((c, i) => (
                                  <ListItem
                                    key={i}
                                    className="flex items-start gap-2 text-sm text-gray-600"
                                  >
                                    <span
                                      className={cn(
                                        "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                                        c.severity === "high"
                                          ? "bg-red-400"
                                          : c.severity === "medium"
                                            ? "bg-amber-400"
                                            : "bg-gray-400"
                                      )}
                                    />
                                    <span>
                                      <strong className="text-gray-700">{c.category}:</strong>{" "}
                                      {c.description}
                                    </span>
                                  </ListItem>
                                ))}
                              </List>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Legacy score display (for steps without enhanced output) */}
                  {step.score !== undefined && !hasCVAnalysis && (
                    <div className="mt-2 inline-flex items-center gap-2 rounded-md bg-gray-50 px-2 py-1">
                      <span className="text-xs text-gray-500">
                        {t("journeys.applications.scoreLabel")}
                      </span>
                      <span
                        className={cn(
                          "text-sm font-semibold",
                          getScoreLabel(step.score).colorClass
                        )}
                      >
                        {step.score}%
                      </span>
                      <span className={cn("text-xs", getScoreLabel(step.score).colorClass)}>
                        {getScoreLabel(step.score).label}
                      </span>
                    </div>
                  )}

                  {/* Details */}
                  {step.details && <p className="mt-1.5 text-sm text-gray-600">{step.details}</p>}

                  {/* Pending state message */}
                  {step.status === "pending" && (
                    <p className="mt-1 text-xs text-gray-400 italic">
                      {t("journeys.applications.notStartedYet")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
