"use client"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BrainIcon, CheckCircleIcon, ClockIcon, TriggerIcon } from "../../../atoms/icons"

// Animation variants
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.3,
      delayChildren: 0.2,
    },
  },
}

const stepItem: Variants = {
  hidden: { opacity: 0, x: -20 },
  show: {
    opacity: 1,
    x: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

const lineVariant: Variants = {
  hidden: { scaleY: 0 },
  show: {
    scaleY: 1,
    transition: { duration: 0.4, ease: "easeOut" },
  },
}

const pulseGlow: Variants = {
  initial: {},
  animate: {
    boxShadow: [
      "0 0 0 0 rgba(138, 1, 148, 0)",
      "0 0 0 8px rgba(138, 1, 148, 0.15)",
      "0 0 0 0 rgba(138, 1, 148, 0)",
    ],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
}

// Status-based style mappings
const ICON_COLOR_CLASSES = {
  completed: "bg-green-100 text-green-600",
  current: "bg-[#8a0194] text-white",
  pending: "bg-gray-100 text-gray-400",
} as const

const LABEL_COLOR_CLASSES = {
  completed: "text-green-700",
  current: "text-[#8a0194] font-semibold",
  pending: "text-gray-400",
} as const

// Timeline step component
function TimelineStep({
  icon: Icon,
  label,
  status,
  isLast = false,
}: {
  readonly icon: React.ComponentType<{ size?: "xs" | "sm" | "md" | "lg"; className?: string }>
  readonly label: string
  readonly status: "completed" | "current" | "pending"
  readonly isLast?: boolean
}) {
  const iconColorClass = ICON_COLOR_CLASSES[status]
  const labelColorClass = LABEL_COLOR_CLASSES[status]

  return (
    <motion.div variants={stepItem} className="flex items-start gap-3">
      {/* Icon and line */}
      <div className="flex flex-col items-center">
        <motion.div
          variants={status === "current" ? pulseGlow : undefined}
          initial="initial"
          animate="animate"
          className={`flex h-8 w-8 items-center justify-center rounded-full ${iconColorClass}`}
        >
          {status === "completed" ? <CheckCircleIcon size="xs" /> : <Icon size="xs" />}
        </motion.div>
        {!isLast && (
          <motion.div variants={lineVariant} className="h-6 w-0.5 origin-top bg-gray-200" />
        )}
      </div>

      {/* Label */}
      <div className={`pt-1 text-sm ${labelColorClass}`}>{label}</div>
    </motion.div>
  )
}

export function SlideTimeline() {
  const t = useTranslations()

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text -- animation states are not user-facing text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="rounded-xl bg-white p-4 shadow-lg"
        >
          <TimelineStep
            icon={TriggerIcon}
            label={t("journeys.applicantHelp.slides.timeline.steps.applicationReceived")}
            status="completed"
          />
          <TimelineStep
            icon={BrainIcon}
            label={t("journeys.applicantHelp.slides.timeline.steps.cvAnalysis")}
            status="current"
          />
          <TimelineStep
            icon={ClockIcon}
            label={t("journeys.applicantHelp.slides.timeline.steps.reviewPending")}
            status="pending"
            isLast
          />
        </motion.div>
        {/* eslint-enable crocova/no-hardcoded-text */}
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("journeys.applicantHelp.slides.timeline.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("journeys.applicantHelp.slides.timeline.description")}
        </p>
      </motion.div>
    </div>
  )
}
