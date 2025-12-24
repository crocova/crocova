"use client"

import * as React from "react"

import { formatDistanceToNow } from "date-fns"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  AnalyzeCVOutput,
  ConcernTag,
  ExecutionStatus,
  JourneyStepType,
  StrengthTag,
} from "@/types/journey"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import {
  BrainIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
  DownloadIcon,
  EyeIcon,
  HelpCircleIcon,
  InfoIcon,
  LayersIcon,
  MailIcon,
} from "../atoms/icons"
import { Image } from "../atoms/image"
import { List, ListItem } from "../atoms/list"
import { ApplicantHelpModal } from "../organisms/applicant-help/applicant-help-modal"
import { CriteriaBreakdownChart } from "./criteria-breakdown-chart"
import { JourneyTimeline, type TimelineStep } from "./journey-timeline"
import { ScoreCircle } from "./score-circle"

// Tag color mapping for strengths
const STRENGTH_TAG_COLORS: Record<StrengthTag, string> = {
  SKILL_MATCH: "bg-green-100 text-green-700",
  SKILL_EXCEED: "bg-emerald-100 text-emerald-700",
  EXPERIENCE_DEPTH: "bg-blue-100 text-blue-700",
  EXPERIENCE_BREADTH: "bg-indigo-100 text-indigo-700",
  LEADERSHIP: "bg-purple-100 text-purple-700",
  CULTURE_FIT: "bg-pink-100 text-pink-700",
  GROWTH_POTENTIAL: "bg-teal-100 text-teal-700",
  DOMAIN_EXPERTISE: "bg-cyan-100 text-cyan-700",
  ACHIEVEMENT: "bg-amber-100 text-amber-700",
  EDUCATION: "bg-sky-100 text-sky-700",
  CERTIFICATION: "bg-violet-100 text-violet-700",
}

// Tag color mapping for concerns
const CONCERN_TAG_COLORS: Record<ConcernTag, string> = {
  SKILL_GAP: "bg-red-100 text-red-700",
  EXPERIENCE_GAP: "bg-orange-100 text-orange-700",
  EXPERIENCE_MISMATCH: "bg-amber-100 text-amber-700",
  CAREER_TRAJECTORY: "bg-yellow-100 text-yellow-700",
  TENURE_PATTERN: "bg-rose-100 text-rose-700",
  OVERQUALIFIED: "bg-purple-100 text-purple-700",
  UNDERQUALIFIED: "bg-pink-100 text-pink-700",
  LOCATION_CONCERN: "bg-slate-100 text-slate-700",
  SALARY_EXPECTATION: "bg-zinc-100 text-zinc-700",
  RECENCY_GAP: "bg-stone-100 text-stone-700",
  MISSING_INFO: "bg-gray-100 text-gray-700",
}

// Applicant data
interface ApplicantInfo {
  id: string
  name: string
  email: string
  avatarUrl?: string
  appliedAt: string
}

// Current step info
interface CurrentStepInfo {
  name: string
  type: JourneyStepType
  status: ExecutionStatus
  stepNumber: number
  totalSteps: number
  score?: number
}

// CV file info
interface CVInfo {
  fileName: string
  fileSize: string
  uploadedAt: string
  downloadUrl?: string
  onDownload?: () => void
  isLoading?: boolean
  // PDF drawer preview
  onOpenPreviewDrawer?: () => void
}

export interface ApplicantDetailPanelProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly applicant: ApplicantInfo
  readonly currentStep: CurrentStepInfo
  readonly cv?: CVInfo
  readonly timeline: TimelineStep[]
  /** CV Analysis results (from ANALYZE_CV step) */
  readonly cvAnalysisResult?: AnalyzeCVOutput
  readonly onApprove?: () => void
  readonly onReject?: () => void
}

// Get initials from name
function getInitials(name: string): string {
  const initials = name
    .split(" ")
    .filter((n) => n.length > 0)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
  return initials || "?"
}

export function ApplicantDetailPanel({
  isOpen,
  onClose,
  applicant,
  currentStep,
  cv,
  timeline,
  cvAnalysisResult,
  onApprove,
  onReject,
}: ApplicantDetailPanelProps) {
  const t = useTranslations()
  const [mounted, setMounted] = React.useState(false)
  const [isVisible, setIsVisible] = React.useState(false)
  const [shouldRender, setShouldRender] = React.useState(false)
  const [emailCopied, setEmailCopied] = React.useState(false)
  const [showPrompt, setShowPrompt] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState<"summary" | "strengths" | "concerns">("summary")
  const [isChartFocused, setIsChartFocused] = React.useState(false)
  const [showHelpModal, setShowHelpModal] = React.useState(false)

  // Handle mount
  React.useEffect(() => {
    setMounted(true)
  }, [])

  // Handle visibility animation
  React.useEffect(() => {
    if (isOpen) {
      setShouldRender(true)
      // Small delay to trigger animation
      const timer = setTimeout(() => setIsVisible(true), 10)
      return () => clearTimeout(timer)
    } else {
      setIsVisible(false)
      // Wait for animation to complete before unmounting
      const timer = setTimeout(() => setShouldRender(false), 300)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose()
      }
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [isOpen, onClose])

  // Copy email to clipboard
  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(applicant.email)
      setEmailCopied(true)
      setTimeout(() => setEmailCopied(false), 2000)
    } catch {
      // Clipboard API unavailable or permission denied - fail silently
    }
  }

  // Don't render on server
  if (!mounted) return null

  // Don't render if closed and animation is complete
  if (!shouldRender) return null

  const panelContent = (
    <div className="absolute inset-0 z-40 overflow-hidden">
      {/* Backdrop - no blur */}
      <div
        className={cn(
          "absolute inset-0 bg-black/10 transition-opacity duration-300",
          isVisible ? "opacity-100" : "opacity-0"
        )}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-[550px] transform flex-col border-l border-gray-200 bg-white shadow-xl transition-transform duration-300 ease-out",
          isVisible ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#8a0194]/20 bg-[#8a0194] px-6 py-4">
          <Heading level={2} size="md" className="text-white">
            {t("journeys.applications.applicantDetails")}
          </Heading>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHelpModal(true)}
              className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <HelpCircleIcon size="sm" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <CloseIcon size="sm" />
            </Button>
          </div>
        </div>

        {/* Scrollable content - disabled when chart is in zoom mode */}
        <div className={cn("flex-1", isChartFocused ? "overflow-hidden" : "overflow-y-auto")}>
          {/* Applicant header */}
          <div className="border-b border-gray-100 px-6 py-5">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              {applicant.avatarUrl ? (
                <Image
                  src={applicant.avatarUrl}
                  alt={applicant.name}
                  width={64}
                  height={64}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#8a0194] text-xl font-semibold text-white">
                  {getInitials(applicant.name)}
                </div>
              )}

              {/* Info */}
              <div className="min-w-0 flex-1">
                <Heading level={3} size="lg">
                  {applicant.name}
                </Heading>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyEmail}
                  className="mt-0.5 flex h-auto items-center gap-1 p-0 text-sm text-gray-500 transition-colors hover:bg-transparent hover:text-gray-700"
                >
                  <MailIcon size="xs" />
                  <span>{applicant.email}</span>
                  {emailCopied && (
                    <span className="ml-1 text-xs text-green-600">
                      {t("journeys.applications.copied")}
                    </span>
                  )}
                </Button>
                <p className="mt-1 text-xs text-gray-400">
                  Applied {formatDistanceToNow(new Date(applicant.appliedAt), { addSuffix: true })}
                </p>
              </div>
            </div>
          </div>

          {/* CV Section */}
          {cv && (
            <div className="border-b border-gray-100 px-6 py-4">
              <Heading level={4} size="sm" className="mb-3 text-gray-700">
                {t("journeys.applications.resume")}
              </Heading>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-gray-100 p-2">
                    <LayersIcon size="sm" className="text-gray-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-gray-900">{cv.fileName}</p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {cv.fileSize} · {t("journeys.applications.uploaded")}{" "}
                      {formatDistanceToNow(new Date(cv.uploadedAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-2 border-[#8a0194] text-[#8a0194] hover:bg-[#8a0194] hover:text-white"
                    onClick={cv.onDownload}
                    disabled={cv.isLoading || !cv.onDownload}
                  >
                    <DownloadIcon size="xs" className="mr-1.5" />
                    {cv.isLoading ? t("common.loading") : t("common.download")}
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    className="bg-[#8a0194] text-white hover:bg-[#8a0194]/90"
                    onClick={cv.onOpenPreviewDrawer}
                    disabled={cv.isLoading || !cv.onOpenPreviewDrawer}
                  >
                    <EyeIcon size="xs" className="mr-1.5" />
                    {cv.isLoading ? t("common.loading") : t("common.preview")}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* CV Analysis Results Section */}
          {cvAnalysisResult && (
            <div className="border-b border-gray-100 px-6 py-4">
              <div className="mb-4 flex items-center gap-2">
                <BrainIcon size="sm" className="text-[#8a0194]" />
                <Heading level={4} size="sm" className="text-gray-700">
                  {t("journeys.applications.cvAnalysisResults")}
                </Heading>
              </div>

              {/* Score Overview */}
              <div className="mb-4 rounded-lg border border-gray-100 bg-gray-50/50 p-4">
                <div className="flex items-start gap-5">
                  {/* Left: Score Circle */}
                  <ScoreCircle
                    score={cvAnalysisResult.score}
                    passed={cvAnalysisResult.passed}
                    threshold={cvAnalysisResult.threshold}
                    size="md"
                    showLabel={false}
                  />

                  {/* Right: Quick Stats */}
                  <div className="flex-1">
                    {/* Pass/Fail Status */}
                    <div className="mb-2 flex items-center gap-1.5">
                      {cvAnalysisResult.passed ? (
                        <CheckCircleIcon size="sm" className="text-green-500" />
                      ) : (
                        <CloseIcon size="sm" className="text-red-500" />
                      )}
                      <span
                        className={cn(
                          "font-medium",
                          cvAnalysisResult.passed ? "text-green-700" : "text-red-700"
                        )}
                      >
                        {cvAnalysisResult.passed
                          ? t("journeys.cvAnalysis.passed")
                          : t("journeys.cvAnalysis.failed")}
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="space-y-1 text-sm text-gray-500">
                      {cvAnalysisResult.strengths.length > 0 && (
                        <div>
                          • {cvAnalysisResult.strengths.length}{" "}
                          {t("journeys.cvAnalysis.strengthsIdentified")}
                        </div>
                      )}
                      {cvAnalysisResult.concerns.length > 0 && (
                        <div>
                          • {cvAnalysisResult.concerns.length}{" "}
                          {t("journeys.cvAnalysis.concernsToReview")}
                        </div>
                      )}
                      <div className="text-xs text-gray-400">
                        {t("journeys.cvAnalysis.minThreshold", {
                          threshold: cvAnalysisResult.threshold,
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Criteria Breakdown */}
              {cvAnalysisResult.criteriaScores.length > 0 && (
                <div className="mb-4">
                  <Heading level={5} size="xs" className="mb-2 font-medium text-gray-500 uppercase">
                    {t("journeys.cvAnalysis.criterionBreakdown")}
                  </Heading>
                  <CriteriaBreakdownChart
                    criteriaScores={cvAnalysisResult.criteriaScores}
                    defaultView="chart"
                    showViewToggle={true}
                    onChartFocusChange={setIsChartFocused}
                  />
                </div>
              )}

              {/* Tabs: Summary | Strengths | Concerns */}
              <div className="mb-3 flex gap-1 rounded-lg bg-gray-100 p-1">
                {(["summary", "strengths", "concerns"] as const).map((tab) => (
                  <Button
                    key={tab}
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                      activeTab === tab
                        ? "bg-[#8a0194] text-white shadow-sm hover:bg-[#8a0194]"
                        : "text-gray-500 hover:bg-transparent hover:text-gray-700"
                    )}
                  >
                    {t(`journeys.cvAnalysis.${tab}`)}
                    {tab === "strengths" && cvAnalysisResult.strengths.length > 0 && (
                      <span
                        className={cn(
                          "ml-1 text-xs",
                          activeTab === tab ? "text-green-200" : "text-green-600"
                        )}
                      >
                        ({cvAnalysisResult.strengths.length})
                      </span>
                    )}
                    {tab === "concerns" && cvAnalysisResult.concerns.length > 0 && (
                      <span
                        className={cn(
                          "ml-1 text-xs",
                          activeTab === tab ? "text-amber-200" : "text-amber-600"
                        )}
                      >
                        ({cvAnalysisResult.concerns.length})
                      </span>
                    )}
                  </Button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="rounded-lg bg-gray-50 p-3">
                {activeTab === "summary" && (
                  <p className="text-sm text-gray-700">{cvAnalysisResult.summary}</p>
                )}

                {activeTab === "strengths" && (
                  <List spacing="lg">
                    {cvAnalysisResult.strengths.length === 0 ? (
                      <ListItem className="text-sm text-gray-400 italic">
                        {t("journeys.applications.noStrengthsIdentified")}
                      </ListItem>
                    ) : (
                      cvAnalysisResult.strengths.map((s, i) => (
                        <ListItem key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-green-400" />
                          <div className="flex-1">
                            <div className="mb-1 flex flex-wrap items-center gap-1.5">
                              <span className="font-medium text-gray-700">{s.category}</span>
                              {s.tags?.map((tag) => (
                                <span
                                  key={tag}
                                  className={cn(
                                    "rounded px-1.5 py-0.5 text-[10px] font-medium",
                                    STRENGTH_TAG_COLORS[tag] || "bg-gray-100 text-gray-700"
                                  )}
                                >
                                  {tag.replace(/_/g, " ")}
                                </span>
                              ))}
                            </div>
                            <p className="text-sm text-gray-600">{s.description}</p>
                            {s.relevanceToJob && (
                              <p className="mt-1 text-xs text-green-600 italic">
                                → {s.relevanceToJob}
                              </p>
                            )}
                          </div>
                        </ListItem>
                      ))
                    )}
                  </List>
                )}

                {activeTab === "concerns" && (
                  <List spacing="lg">
                    {cvAnalysisResult.concerns.length === 0 ? (
                      <ListItem className="text-sm text-gray-400 italic">
                        {t("journeys.applications.noConcernsIdentified")}
                      </ListItem>
                    ) : (
                      cvAnalysisResult.concerns.map((c, i) => (
                        <ListItem key={i} className="flex items-start gap-2">
                          <span
                            className={cn(
                              "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                              c.severity === "high"
                                ? "bg-red-400"
                                : c.severity === "medium"
                                  ? "bg-amber-400"
                                  : "bg-gray-400"
                            )}
                          />
                          <div className="flex-1">
                            <div className="mb-1 flex flex-wrap items-center gap-1.5">
                              <span className="font-medium text-gray-700">{c.category}</span>
                              <span
                                className={cn(
                                  "rounded px-1.5 py-0.5 text-[10px] font-medium",
                                  c.severity === "high"
                                    ? "bg-red-100 text-red-700"
                                    : c.severity === "medium"
                                      ? "bg-amber-100 text-amber-700"
                                      : "bg-gray-100 text-gray-600"
                                )}
                              >
                                {c.severity.toUpperCase()}
                              </span>
                              {c.tags?.map((tag) => (
                                <span
                                  key={tag}
                                  className={cn(
                                    "rounded px-1.5 py-0.5 text-[10px] font-medium",
                                    CONCERN_TAG_COLORS[tag] || "bg-gray-100 text-gray-700"
                                  )}
                                >
                                  {tag.replace(/_/g, " ")}
                                </span>
                              ))}
                            </div>
                            <p className="text-sm text-gray-600">{c.description}</p>
                            {c.mitigation && (
                              <p className="mt-1 text-xs text-blue-600 italic">
                                {/* eslint-disable-next-line crocova/no-hardcoded-text -- Decorative emoji */}
                                <span aria-hidden="true">💡</span> {c.mitigation}
                              </p>
                            )}
                          </div>
                        </ListItem>
                      ))
                    )}
                  </List>
                )}
              </div>

              {/* Transparency Section: Show Prompt */}
              {cvAnalysisResult.promptUsed && (
                <div className="mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPrompt(!showPrompt)}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:bg-transparent hover:text-gray-700"
                  >
                    <InfoIcon size="xs" />
                    {showPrompt
                      ? t("journeys.applications.hidePrompt")
                      : t("journeys.applications.showPrompt")}
                    {showPrompt ? <ChevronUpIcon size="xs" /> : <ChevronDownIcon size="xs" />}
                  </Button>
                  {showPrompt && (
                    <div className="mt-2 max-h-48 overflow-auto rounded-lg bg-gray-900 p-3">
                      <pre className="text-xs whitespace-pre-wrap text-gray-300">
                        {cvAnalysisResult.promptUsed}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* Model & Timing Info */}
              <div className="mt-3 flex items-center gap-4 text-xs text-gray-400">
                <span>
                  {t("journeys.cvAnalysis.model")}: {cvAnalysisResult.modelUsed}
                </span>
                {cvAnalysisResult.durationMs && (
                  <span>
                    {t("journeys.cvAnalysis.duration")}:{" "}
                    {(cvAnalysisResult.durationMs / 1000).toFixed(1)}s
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Journey Timeline */}
          <div className="px-6 py-4">
            <JourneyTimeline steps={timeline} />
          </div>
        </div>

        {/* Footer actions */}
        {(onApprove || onReject) && currentStep.status === "WAITING" && (
          <div className="border-t border-[#8a0194]/20 bg-[#8a0194]/5 px-6 py-4">
            <div className="flex gap-3">
              {onReject && (
                <Button
                  variant="outline"
                  className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                  onClick={onReject}
                >
                  {t("common.reject")}
                </Button>
              )}
              {onApprove && (
                <Button variant="default" className="flex-1" onClick={onApprove}>
                  {t("common.approve")}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Help Modal */}
      <ApplicantHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  )

  return panelContent
}
