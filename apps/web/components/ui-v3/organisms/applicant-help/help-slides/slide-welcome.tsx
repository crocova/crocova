"use client"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BrainIcon, CheckCircleIcon, ClockIcon, UsersIcon } from "../../../atoms/icons"

// Animation variants
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.9 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

const drawerVariant: Variants = {
  hidden: { x: 50, opacity: 0 },
  show: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 200, damping: 25, delay: 0.2 },
  },
}

// Mini section component for the drawer preview
function MiniSection({
  icon: Icon,
  colorClass,
  label,
}: {
  readonly icon: React.ComponentType<{ size?: "xs" | "sm" | "md" | "lg"; className?: string }>
  readonly colorClass: string
  readonly label: string
}) {
  return (
    <motion.div
      variants={item}
      className="flex items-center gap-2 rounded-lg bg-white p-2 shadow-sm"
    >
      <div className={`flex h-6 w-6 items-center justify-center rounded ${colorClass}`}>
        <Icon size="xs" />
      </div>
      <span className="text-xs font-medium text-gray-700">{label}</span>
    </motion.div>
  )
}

export function SlideWelcome() {
  const t = useTranslations()

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        {/* Mini drawer mockup */}
        {/* eslint-disable crocova/no-hardcoded-text -- animation states and colorClass are not user-facing text */}
        <motion.div
          variants={drawerVariant}
          initial="hidden"
          animate="show"
          className="relative w-48 rounded-lg border border-gray-200 bg-white shadow-xl"
        >
          {/* Header bar */}
          <div className="h-6 rounded-t-lg bg-[#8a0194]" />

          {/* Content sections */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-2 p-3"
          >
            <MiniSection
              icon={UsersIcon}
              colorClass="bg-purple-100 text-purple-600"
              label={t("journeys.applicantHelp.slides.welcome.sections.candidate")}
            />
            <MiniSection
              icon={BrainIcon}
              colorClass="bg-amber-100 text-amber-600"
              label={t("journeys.applicantHelp.slides.welcome.sections.aiAnalysis")}
            />
            <MiniSection
              icon={ClockIcon}
              colorClass="bg-blue-100 text-blue-600"
              label={t("journeys.applicantHelp.slides.welcome.sections.timeline")}
            />
            <MiniSection
              icon={CheckCircleIcon}
              colorClass="bg-green-100 text-green-600"
              label={t("journeys.applicantHelp.slides.welcome.sections.actions")}
            />
          </motion.div>
        </motion.div>
        {/* eslint-enable crocova/no-hardcoded-text */}
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("journeys.applicantHelp.slides.welcome.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("journeys.applicantHelp.slides.welcome.description")}
        </p>
      </motion.div>
    </div>
  )
}
