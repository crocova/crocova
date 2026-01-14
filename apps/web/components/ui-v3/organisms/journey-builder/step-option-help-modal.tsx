"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import {
  BrainIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  EyeIcon,
  LockIcon,
  UsersIcon,
  WarningIcon,
} from "../../atoms/icons"
import { Modal } from "../../molecules/modal"

type HelpType = "manualExecution" | "humanReview"

interface StepOptionHelpModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly type: HelpType
}

// Slide transition variants
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 100 : -100,
    opacity: 0,
  }),
}

// Helper to render the correct slide content
function renderSlideContent(type: HelpType, currentSlide: number) {
  if (type === "manualExecution") {
    if (currentSlide === 0) return <ManualExecutionHowItWorks />
    if (currentSlide === 1) return <ManualExecutionTriggerSlide />
    return <ManualExecutionAbandonSlide />
  }
  // Human review type
  if (currentSlide === 0) return <HumanReviewHowItWorks />
  return <HumanReviewExample />
}

// Helper to get step box className based on step number
function getStepBoxClassName(step: number): string {
  if (step >= 2) return "border-green-200 bg-green-50"
  if (step === 1) return "border-amber-300 bg-amber-50"
  return "border-gray-200 bg-white"
}

// Helper to get progress indicator className
function getProgressIndicatorClassName(isActive: boolean, type: HelpType): string {
  if (!isActive) return "w-2 bg-gray-300 hover:bg-gray-400"
  return type === "manualExecution"
    ? "w-8 bg-purple-600 hover:bg-purple-600"
    : "w-8 bg-blue-600 hover:bg-blue-600"
}

// Helper to get caption step opacity
function getCaptionStepOpacity(active: boolean, completed: boolean): number {
  if (active) return 1
  if (completed) return 0.6
  return 0.4
}

// Helper to get caption text className
function getCaptionTextClassName(active: boolean, completed: boolean, textActive: string): string {
  if (active) return textActive
  if (completed) return "text-gray-600"
  return "text-gray-400"
}

// Helper to get action button content
function getActionButtonContent(action: string, keepLabel: string): string {
  if (action === "approve") return "✓"
  if (action === "keep") return keepLabel
  return "✗"
}

export function StepOptionHelpModal({ isOpen, onClose, type }: StepOptionHelpModalProps) {
  const t = useTranslations()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [direction, setDirection] = useState(0)

  // Manual Execution has 3 slides, Human Review has 2
  const totalSlides = type === "manualExecution" ? 3 : 2
  const isFirstSlide = currentSlide === 0
  const isLastSlide = currentSlide === totalSlides - 1

  const goNext = () => {
    if (!isLastSlide) {
      setDirection(1)
      setCurrentSlide((prev) => prev + 1)
    }
  }

  const goPrev = () => {
    if (!isFirstSlide) {
      setDirection(-1)
      setCurrentSlide((prev) => prev - 1)
    }
  }

  const handleClose = () => {
    setCurrentSlide(0)
    setDirection(0)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="lg">
      <div className="flex flex-col">
        {/* Progress Indicator */}
        <div className="mb-4 flex justify-center gap-2">
          {Array.from({ length: totalSlides }).map((_, index) => (
            <Button
              key={`slide-${index}`}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setDirection(index > currentSlide ? 1 : -1)
                setCurrentSlide(index)
              }}
              className={cn(
                "h-2 min-w-0 rounded-full p-0 transition-all duration-300",
                getProgressIndicatorClassName(index === currentSlide, type)
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Slide Content */}
        <div className="relative min-h-[380px] overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
              }}
            >
              {renderSlideContent(type, currentSlide)}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700"
          >
            {t("journeys.help.navigation.skip")}
          </Button>

          <div className="flex items-center gap-2">
            {!isFirstSlide && (
              <Button type="button" variant="outline" size="sm" onClick={goPrev} className="gap-1">
                <ChevronLeftIcon size="xs" />
                {t("journeys.help.navigation.back")}
              </Button>
            )}

            {isLastSlide ? (
              <Button
                type="button"
                size="sm"
                onClick={handleClose}
                className={cn(
                  "gap-1",
                  type === "manualExecution"
                    ? "bg-purple-600 hover:bg-purple-700"
                    : "bg-blue-600 hover:bg-blue-700"
                )}
              >
                {t("journeys.help.navigation.getStarted")}
                <ChevronRightIcon size="xs" />
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={goNext}
                className={cn(
                  "gap-1",
                  type === "manualExecution"
                    ? "bg-purple-600 hover:bg-purple-700"
                    : "bg-blue-600 hover:bg-blue-700"
                )}
              >
                {t("journeys.help.navigation.next")}
                <ChevronRightIcon size="xs" />
              </Button>
            )}
          </div>
        </div>

        {/* Slide counter */}
        <div className="mt-2 text-center text-xs text-gray-400">
          {currentSlide + 1} / {totalSlides}
        </div>
      </div>
    </Modal>
  )
}

// =============================================================================
// Manual Approval - Slide 1: How it works
// =============================================================================

function ManualExecutionHowItWorks() {
  const t = useTranslations()
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (step < 4) {
      const timer = setTimeout(() => setStep((s) => s + 1), 1000)
      return () => clearTimeout(timer)
    } else {
      const timer = setTimeout(() => setStep(0), 2000)
      return () => clearTimeout(timer)
    }
  }, [step])

  return (
    <div className="flex flex-col items-center">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-purple-300 bg-purple-100">
          <LockIcon size="sm" className="text-purple-600" />
        </div>
        <Heading level={3} size="md" className="text-gray-900">
          {t("journeys.stepOptionHelp.manualExecution.title")}
        </Heading>
      </div>

      <p className="mb-6 max-w-md text-center text-sm text-gray-600">
        {t("journeys.stepOptionHelp.manualExecution.description")}
      </p>

      {/* Animation - fixed height to prevent layout shifts */}
      <div className="mb-4 w-full rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <div className="min-h-[140px]">
          <div className="flex items-center justify-center gap-3">
            {/* CV Analysis Step */}
            <motion.div className="flex flex-col items-center gap-1">
              <motion.div
                animate={step === 1 ? { borderColor: ["#fcd34d", "#f59e0b", "#fcd34d"] } : {}}
                transition={{ duration: 0.5, repeat: step === 1 ? Infinity : 0 }}
                className={`flex h-16 w-24 flex-col items-center justify-center rounded-lg border-2 shadow-sm ${getStepBoxClassName(step)}`}
              >
                <BrainIcon size="xs" className={step >= 2 ? "text-green-500" : "text-amber-500"} />
                <span className="mt-0.5 text-[10px] font-medium text-gray-700">
                  {t("journeys.stepOptionHelp.manualExecution.stepColumnName")}
                </span>
                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.span
                      key="exec"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-[9px] text-amber-600"
                    >
                      {t("journeys.stepOptionHelp.running")}
                    </motion.span>
                  )}
                  {step >= 2 && (
                    <motion.span
                      key="score"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-[9px] font-semibold text-green-600"
                    >
                      {t("journeys.stepOptionHelp.scoreLabel", { score: 85 })}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
              {/* Fixed height for Complete badge */}
              <div className="flex h-4 items-center justify-center">
                {step >= 2 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-0.5 text-[9px] text-green-600"
                  >
                    <CheckCircleIcon size="xs" />
                    <span>{t("journeys.stepOptionHelp.complete")}</span>
                  </motion.div>
                )}
              </div>
            </motion.div>

            {/* Connector */}
            <div className="relative">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: step >= 2 ? 1 : 0 }}
                className="h-0.5 w-8 origin-left border-t-2 border-dashed border-purple-400"
              />
              {step >= 3 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute -bottom-5 left-1/2 -translate-x-1/2"
                >
                  <div className="flex h-5 w-5 items-center justify-center rounded-full border border-purple-400 bg-purple-100">
                    <LockIcon size="xs" className="text-purple-600" />
                  </div>
                </motion.div>
              )}
            </div>

            {/* Next Step */}
            <motion.div
              animate={{ opacity: step >= 4 ? 1 : 0.4 }}
              className="flex h-16 w-24 flex-col items-center justify-center rounded-lg border-2 border-gray-200 bg-gray-50 shadow-sm"
            >
              <CheckCircleIcon
                size="xs"
                className={step >= 4 ? "text-green-500" : "text-gray-300"}
              />
              <span className="mt-0.5 text-[10px] text-gray-500">
                {t("journeys.stepOptionHelp.nextStep")}
              </span>
              {step >= 3 && step < 4 && (
                <span className="text-[9px] text-gray-400">
                  {t("journeys.stepOptionHelp.locked")}
                </span>
              )}
            </motion.div>
          </div>

          {/* Buttons - fixed height container to prevent layout shifts */}
          <div className="mt-6 flex h-8 items-center justify-center">
            <AnimatePresence mode="wait">
              {step >= 3 && step < 4 && (
                <motion.div
                  key="buttons"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-center gap-2"
                >
                  <Button
                    size="sm"
                    className="h-6 rounded bg-green-500 px-3 py-1 text-xs font-medium text-white hover:bg-green-600"
                  >
                    {t("journeys.stepOptionHelp.manualExecution.approveButton")}
                  </Button>
                  <Button
                    size="sm"
                    className="h-6 rounded bg-red-500 px-3 py-1 text-xs font-medium text-white hover:bg-red-600"
                  >
                    {t("journeys.stepOptionHelp.manualExecution.rejectButton")}
                  </Button>
                </motion.div>
              )}
              {step >= 4 && (
                <motion.div
                  key="approved"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-center"
                >
                  <div className="flex items-center gap-1 rounded bg-green-100 px-3 py-1">
                    <CheckCircleIcon size="xs" className="text-green-600" />
                    <span className="text-xs font-medium text-green-700">
                      {t("journeys.stepOptionHelp.approved")}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="flex justify-center gap-3">
        <StepBadge number={1} text={t("journeys.stepOptionHelp.manualExecution.step1")} />
        <StepBadge number={2} text={t("journeys.stepOptionHelp.manualExecution.step2")} />
        <StepBadge number={3} text={t("journeys.stepOptionHelp.manualExecution.step3")} />
      </div>

      {/* Outcomes */}
      <div className="mt-4 flex justify-center gap-4">
        <div className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
          <CheckCircleIcon size="xs" className="text-green-600" />
          {t("journeys.stepOptionHelp.manualExecution.outcomeApprove")}
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">
          <CloseIcon size="xs" className="text-red-600" />
          {t("journeys.stepOptionHelp.manualExecution.outcomeReject")}
        </div>
      </div>
    </div>
  )
}

// =============================================================================
// Manual Approval - Slide 2: Approve Scenario with Captions
// =============================================================================

function ManualExecutionTriggerSlide() {
  const t = useTranslations()
  const [step, setStep] = useState(0)
  // Step 0: Candidate completes step
  // Step 1: Candidate waits for approval
  // Step 2: You click approve
  // Step 3: Candidate moves to next step
  // Loop back to 0

  useEffect(() => {
    const timer = setTimeout(() => {
      setStep((s) => (s >= 3 ? 0 : s + 1))
    }, 1500)
    return () => clearTimeout(timer)
  }, [step])

  return (
    <div className="flex flex-col items-center">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-green-300 bg-green-100">
          <CheckCircleIcon size="sm" className="text-green-600" />
        </div>
        <Heading level={3} size="md" className="text-gray-900">
          {t("journeys.stepOptionHelp.manualExecution.approveSlideTitle")}
        </Heading>
      </div>

      {/* Kanban Animation */}
      <div className="mb-3 w-full rounded-xl bg-gradient-to-br from-gray-50 to-green-50/30 p-3">
        <div className="flex items-center justify-center gap-3">
          {/* Step Column with Lock */}
          <div className="flex w-28 flex-col items-center rounded-lg border border-purple-200 bg-white p-2 shadow-sm">
            <div className="mb-1 flex items-center gap-1">
              <span className="text-[9px] font-medium text-purple-600">
                {t("journeys.stepOptionHelp.manualExecution.stepColumnName")}
              </span>
              <LockIcon size="xs" className="text-purple-500" />
            </div>
            <AnimatePresence mode="wait">
              {step < 3 && (
                <motion.div
                  key="waiting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, x: 30 }}
                  className="flex w-full flex-col items-center rounded-lg bg-purple-100 p-2"
                >
                  <span className="text-[10px] font-medium text-gray-700">
                    {t("journeys.stepOptionHelp.sampleCandidate1")}
                  </span>
                  <span className="text-[9px] text-gray-500">92%</span>
                  <motion.span
                    animate={
                      step === 2
                        ? {
                            scale: [1, 1.15, 1],
                            backgroundColor: ["#22c55e", "#16a34a", "#22c55e"],
                          }
                        : {}
                    }
                    transition={{ duration: 0.4, repeat: step === 2 ? Infinity : 0 }}
                    className="mt-1.5 rounded bg-green-500 px-2 py-0.5 text-[9px] font-medium text-white shadow-sm"
                  >
                    {t("journeys.stepOptionHelp.approveWithIcon")}
                  </motion.span>
                </motion.div>
              )}
            </AnimatePresence>
            {step >= 3 && <div className="h-16" />}
          </div>

          {/* Arrow */}
          <motion.div
            animate={{ opacity: step >= 3 ? 1 : 0.3, scale: step === 3 ? 1.3 : 1 }}
            className="text-xl text-green-500"
          >
            →
          </motion.div>

          {/* Next Step column */}
          <div className="flex w-28 flex-col items-center rounded-lg border border-green-200 bg-white p-2 shadow-sm">
            <span className="mb-1 text-[9px] font-medium text-green-600">
              {t("journeys.stepOptionHelp.manualExecution.nextStepName")}
            </span>
            <AnimatePresence>
              {step >= 3 && (
                <motion.div
                  key="approved"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex w-full flex-col items-center rounded-lg bg-green-100 p-2"
                >
                  <span className="text-[10px] font-medium text-gray-700">
                    {t("journeys.stepOptionHelp.sampleCandidate1")}
                  </span>
                  <span className="text-[9px] text-gray-500">92%</span>
                  <div className="mt-1.5 flex items-center gap-0.5 text-[9px] font-medium text-green-600">
                    <CheckCircleIcon size="xs" />
                    {t("journeys.stepOptionHelp.manualExecution.continues")}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {step < 3 && <div className="h-16" />}
          </div>
        </div>
      </div>

      {/* Captions - 4 steps */}
      <div className="flex w-full flex-col gap-1.5">
        <CaptionStep
          number={1}
          text={t("journeys.stepOptionHelp.manualExecution.caption1")}
          active={step === 0}
          completed={step > 0}
          color="green"
        />
        <CaptionStep
          number={2}
          text={t("journeys.stepOptionHelp.manualExecution.caption2")}
          active={step === 1}
          completed={step > 1}
          color="green"
        />
        <CaptionStep
          number={3}
          text={t("journeys.stepOptionHelp.manualExecution.caption3Approve")}
          active={step === 2}
          completed={step > 2}
          color="green"
        />
        <CaptionStep
          number={4}
          text={t("journeys.stepOptionHelp.manualExecution.caption4Approve")}
          active={step === 3}
          completed={false}
          color="green"
        />
      </div>
    </div>
  )
}

// =============================================================================
// Manual Approval - Slide 3: Reject Scenario with Captions
// =============================================================================

function ManualExecutionAbandonSlide() {
  const t = useTranslations()
  const [step, setStep] = useState(0)
  // Step 0: Candidate completes step
  // Step 1: Candidate waits for approval
  // Step 2: You click reject
  // Step 3: Candidate moves to Journey Uncompleted
  // Loop back to 0

  useEffect(() => {
    const timer = setTimeout(() => {
      setStep((s) => (s >= 3 ? 0 : s + 1))
    }, 1500)
    return () => clearTimeout(timer)
  }, [step])

  return (
    <div className="flex flex-col items-center">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-red-300 bg-red-100">
          <CloseIcon size="sm" className="text-red-600" />
        </div>
        <Heading level={3} size="md" className="text-gray-900">
          {t("journeys.stepOptionHelp.manualExecution.rejectSlideTitle")}
        </Heading>
      </div>

      {/* Kanban Animation */}
      <div className="mb-3 w-full rounded-xl bg-gradient-to-br from-gray-50 to-red-50/30 p-3">
        <div className="flex items-center justify-center gap-3">
          {/* Step Column with Lock */}
          <div className="flex w-28 flex-col items-center rounded-lg border border-purple-200 bg-white p-2 shadow-sm">
            <div className="mb-1 flex items-center gap-1">
              <span className="text-[9px] font-medium text-purple-600">
                {t("journeys.stepOptionHelp.manualExecution.stepColumnName")}
              </span>
              <LockIcon size="xs" className="text-purple-500" />
            </div>
            <AnimatePresence mode="wait">
              {step < 3 && (
                <motion.div
                  key="waiting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, x: 30 }}
                  className="flex w-full flex-col items-center rounded-lg bg-purple-100 p-2"
                >
                  <span className="text-[10px] font-medium text-gray-700">
                    {t("journeys.stepOptionHelp.sampleCandidate2")}
                  </span>
                  <span className="text-[9px] text-gray-500">78%</span>
                  <motion.span
                    animate={
                      step === 2
                        ? {
                            scale: [1, 1.15, 1],
                            backgroundColor: ["#ef4444", "#dc2626", "#ef4444"],
                          }
                        : {}
                    }
                    transition={{ duration: 0.4, repeat: step === 2 ? Infinity : 0 }}
                    className="mt-1.5 rounded bg-red-500 px-2 py-0.5 text-[9px] font-medium text-white shadow-sm"
                  >
                    {t("journeys.stepOptionHelp.rejectWithIcon")}
                  </motion.span>
                </motion.div>
              )}
            </AnimatePresence>
            {step >= 3 && <div className="h-16" />}
          </div>

          {/* Arrow */}
          <motion.div
            animate={{ opacity: step >= 3 ? 1 : 0.3, scale: step === 3 ? 1.3 : 1 }}
            className="text-xl text-red-500"
          >
            →
          </motion.div>

          {/* Journey Uncompleted column */}
          <div className="flex w-28 flex-col items-center rounded-lg border border-red-200 bg-white p-2 shadow-sm">
            <span className="mb-1 text-[9px] font-medium text-red-600">
              {t("journeys.stepOptionHelp.manualExecution.journeyUncompleted")}
            </span>
            <AnimatePresence>
              {step >= 3 && (
                <motion.div
                  key="rejected"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex w-full flex-col items-center rounded-lg bg-red-100 p-2"
                >
                  <span className="text-[10px] font-medium text-gray-700">
                    {t("journeys.stepOptionHelp.sampleCandidate2")}
                  </span>
                  <span className="text-[9px] text-gray-500">78%</span>
                  <div className="mt-1.5 flex items-center gap-0.5 text-[9px] font-medium text-red-600">
                    <CloseIcon size="xs" />
                    {t("journeys.stepOptionHelp.failed")}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {step < 3 && <div className="h-16" />}
          </div>
        </div>
      </div>

      {/* Captions - 4 steps */}
      <div className="flex w-full flex-col gap-1.5">
        <CaptionStep
          number={1}
          text={t("journeys.stepOptionHelp.manualExecution.caption1")}
          active={step === 0}
          completed={step > 0}
          color="red"
        />
        <CaptionStep
          number={2}
          text={t("journeys.stepOptionHelp.manualExecution.caption2")}
          active={step === 1}
          completed={step > 1}
          color="red"
        />
        <CaptionStep
          number={3}
          text={t("journeys.stepOptionHelp.manualExecution.caption3Reject")}
          active={step === 2}
          completed={step > 2}
          color="red"
        />
        <CaptionStep
          number={4}
          text={t("journeys.stepOptionHelp.manualExecution.caption4Reject")}
          active={step === 3}
          completed={false}
          color="red"
        />
      </div>
    </div>
  )
}

// Caption step helper component
function CaptionStep({
  number,
  text,
  active,
  completed,
  color,
}: {
  readonly number: number
  readonly text: string
  readonly active: boolean
  readonly completed: boolean
  readonly color: "green" | "red"
}) {
  const bgActive = color === "green" ? "bg-green-100" : "bg-red-100"
  const textActive = color === "green" ? "text-green-700" : "text-red-700"
  const borderActive = color === "green" ? "border-green-300" : "border-red-300"
  const numBg = color === "green" ? "bg-green-500" : "bg-red-500"

  return (
    <motion.div
      animate={{
        opacity: getCaptionStepOpacity(active, completed),
        scale: active ? 1.02 : 1,
      }}
      className={cn(
        "flex items-center gap-3 rounded-lg border p-2 transition-colors",
        active ? `${bgActive} ${borderActive}` : "border-gray-200 bg-gray-50"
      )}
    >
      <div
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white",
          active || completed ? numBg : "bg-gray-300"
        )}
      >
        {completed ? "✓" : number}
      </div>
      <span
        className={cn(
          "text-xs font-medium",
          getCaptionTextClassName(active, completed, textActive)
        )}
      >
        {text}
      </span>
    </motion.div>
  )
}

// =============================================================================
// Human Review - Slide 1: How it works
// =============================================================================

function HumanReviewHowItWorks() {
  const t = useTranslations()
  const [showReview, setShowReview] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setShowReview((s) => !s), 2500)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-300 bg-blue-100">
          <EyeIcon size="sm" className="text-blue-600" />
        </div>
        <Heading level={3} size="md" className="text-gray-900">
          {t("journeys.stepOptionHelp.humanReview.title")}
        </Heading>
      </div>

      <p className="mb-6 max-w-md text-center text-sm text-gray-600">
        {t("journeys.stepOptionHelp.humanReview.description")}
      </p>

      <div className="mb-4 w-full rounded-xl bg-gradient-to-br from-gray-50 to-blue-50/30 p-4">
        <div className="mb-3 flex justify-center">
          <div className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1">
            <WarningIcon size="xs" className="text-amber-600" />
            <span className="text-xs font-medium text-amber-700">
              {t("journeys.stepOptionHelp.scoreBelowThreshold", { score: 45, threshold: 70 })}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6">
          <motion.div animate={{ opacity: showReview ? 0.4 : 1 }} className="text-center">
            <span className="mb-1 block text-[10px] text-gray-500">
              {t("journeys.stepOptionHelp.withoutReview")}
            </span>
            <motion.div
              animate={!showReview ? { y: [0, 3, 0] } : {}}
              transition={{ duration: 1, repeat: !showReview ? Infinity : 0 }}
              className="flex h-16 w-24 flex-col items-center justify-center rounded-lg border-2 border-red-200 bg-red-50"
            >
              <CloseIcon size="sm" className="text-red-500" />
              <span className="text-xs font-medium text-red-600">
                {t("journeys.stepOptionHelp.discarded")}
              </span>
            </motion.div>
          </motion.div>

          <span className="text-sm font-bold text-gray-300">vs</span>

          <motion.div animate={{ opacity: showReview ? 1 : 0.4 }} className="text-center">
            <span className="mb-1 block text-[10px] text-gray-500">
              {t("journeys.stepOptionHelp.withReview")}
            </span>
            <motion.div
              animate={showReview ? { borderColor: ["#93c5fd", "#60a5fa", "#93c5fd"] } : {}}
              transition={{ duration: 1.5, repeat: showReview ? Infinity : 0 }}
              className="flex h-16 w-24 flex-col items-center justify-center rounded-lg border-2 border-blue-200 bg-blue-50"
            >
              <EyeIcon size="sm" className="text-blue-500" />
              <span className="text-xs font-medium text-blue-600">
                {t("journeys.stepOptionHelp.review")}
              </span>
            </motion.div>
            {showReview && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-1 flex justify-center gap-1"
              >
                <span className="rounded bg-green-100 px-1.5 py-0.5 text-[9px] text-green-700">
                  {t("journeys.stepOptionHelp.keep")}
                </span>
                <span className="rounded bg-red-100 px-1.5 py-0.5 text-[9px] text-red-700">
                  {t("journeys.stepOptionHelp.discard")}
                </span>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <StepBadge number={1} text={t("journeys.stepOptionHelp.humanReview.step1")} />
        <StepBadge number={2} text={t("journeys.stepOptionHelp.humanReview.step2")} />
        <StepBadge number={3} text={t("journeys.stepOptionHelp.humanReview.step3")} />
      </div>
    </div>
  )
}

// =============================================================================
// Human Review - Slide 2: Example
// =============================================================================

function HumanReviewExample() {
  const t = useTranslations()

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-300 bg-blue-100">
          <EyeIcon size="sm" className="text-blue-600" />
        </div>
        <Heading level={3} size="md" className="text-gray-900">
          {t("journeys.stepOptionHelp.example")}
        </Heading>
      </div>

      <p className="mb-6 text-center text-sm text-gray-600">
        {t("journeys.stepOptionHelp.humanReview.exampleDescription")}
      </p>

      <div className="mb-6 w-full rounded-xl bg-gradient-to-br from-gray-50 to-blue-50/30 p-4">
        <div className="mb-3 text-center text-xs font-medium text-blue-600">
          {t("journeys.stepOptionHelp.needsReview")}
        </div>
        <div className="flex justify-center gap-3">
          <CandidateCard
            name="Mike T."
            score={45}
            status="review"
            color="blue"
            actions={["keep", "discard"]}
          />
          <CandidateCard
            name="Lisa K."
            score={62}
            status="review"
            color="blue"
            actions={["keep", "discard"]}
          />
        </div>
      </div>

      <p className="text-center text-xs text-gray-500">
        {t("journeys.stepOptionHelp.insteadOfDiscard")}
      </p>
    </div>
  )
}

// =============================================================================
// Helper Components
// =============================================================================

function StepBadge({ number, text }: { readonly number: number; readonly text: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex h-4 w-4 items-center justify-center rounded-full bg-gray-200 text-[10px] font-medium text-gray-600">
        {number}
      </div>
      <span className="text-[10px] text-gray-600">{text}</span>
    </div>
  )
}

interface CandidateCardProps {
  readonly name: string
  readonly score: number
  readonly status: "waiting" | "review"
  readonly color: "purple" | "blue"
  readonly actions: readonly string[]
}

function CandidateCard({ name, score, status, color, actions }: CandidateCardProps) {
  const t = useTranslations()
  const colors = {
    purple: {
      border: "border-purple-200",
      bg: "bg-purple-50",
      text: "text-purple-600",
      icon: "text-purple-500",
    },
    blue: {
      border: "border-blue-200",
      bg: "bg-blue-50",
      text: "text-blue-600",
      icon: "text-blue-500",
    },
  }

  const c = colors[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-28 flex-col rounded-lg border-2 ${c.border} ${c.bg} p-2`}
    >
      <div className="mb-1 flex items-center gap-1">
        <UsersIcon size="xs" className="text-gray-400" />
        <span className="text-[10px] font-medium text-gray-700">{name}</span>
      </div>
      <div className="mb-1 text-[10px] text-gray-500">
        {t("journeys.stepOptionHelp.scoreLabel", { score })}
      </div>
      <div className="mb-2 flex items-center gap-1">
        {status === "waiting" ? (
          <LockIcon size="xs" className={c.icon} />
        ) : (
          <EyeIcon size="xs" className={c.icon} />
        )}
        <span className={`text-[9px] font-medium ${c.text}`}>
          {status === "waiting"
            ? t("journeys.stepOptionHelp.waiting")
            : t("journeys.stepOptionHelp.review")}
        </span>
      </div>
      <div className="flex gap-1">
        {actions.map((action) => (
          <Button
            key={action}
            size="sm"
            variant="ghost"
            className={`h-4 min-w-0 flex-1 rounded px-1 py-0.5 text-[8px] font-medium ${
              action === "approve" || action === "keep"
                ? "bg-green-100 text-green-700 hover:bg-green-200"
                : "bg-red-100 text-red-700 hover:bg-red-200"
            }`}
          >
            {getActionButtonContent(action, t("journeys.stepOptionHelp.keep"))}
          </Button>
        ))}
      </div>
    </motion.div>
  )
}
