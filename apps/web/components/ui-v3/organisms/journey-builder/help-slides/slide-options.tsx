"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { EyeIcon, LockIcon } from "../../../atoms/icons"

// Option card animation
const optionCard: Variants = {
  hidden: { scale: 0.8, opacity: 0, y: 20 },
  visible: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
}

// Icon pulse animation
const iconPulse: Variants = {
  idle: { scale: 1 },
  pulse: {
    scale: [1, 1.15, 1],
    transition: { duration: 0.6, ease: "easeInOut" },
  },
}

export function SlideOptions() {
  const t = useTranslations()
  const [pulseExecution, setPulseExecution] = useState(false)
  const [pulseReview, setPulseReview] = useState(false)

  // Animate icons pulsing alternately
  useEffect(() => {
    const runAnimation = () => {
      // Pulse execution icon
      setTimeout(() => setPulseExecution(true), 1000)
      setTimeout(() => setPulseExecution(false), 1600)

      // Pulse review icon
      setTimeout(() => setPulseReview(true), 2200)
      setTimeout(() => setPulseReview(false), 2800)
    }

    runAnimation()
    const interval = setInterval(runAnimation, 4000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        <div className="flex items-center gap-6">
          {/* Manual Execution Option */}
          <motion.div
            variants={optionCard}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center gap-3 rounded-xl border border-purple-200 bg-white px-6 py-4 shadow-sm"
          >
            <motion.div
              variants={iconPulse}
              animate={pulseExecution ? "pulse" : "idle"}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-purple-300 bg-purple-100"
            >
              <LockIcon size="md" className="text-purple-600" />
            </motion.div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-800">
                {t("journeys.help.slides.options.manualExecution")}
              </p>
              <p className="mt-0.5 max-w-[140px] text-xs text-gray-500">
                {t("journeys.help.slides.options.manualExecutionDesc")}
              </p>
            </div>
          </motion.div>

          {/* Human Review Option */}
          <motion.div
            variants={optionCard}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.4 }}
            className="flex flex-col items-center gap-3 rounded-xl border border-blue-200 bg-white px-6 py-4 shadow-sm"
          >
            <motion.div
              variants={iconPulse}
              animate={pulseReview ? "pulse" : "idle"}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-blue-300 bg-blue-100"
            >
              <EyeIcon size="md" className="text-blue-600" />
            </motion.div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-800">
                {t("journeys.help.slides.options.humanReview")}
              </p>
              <p className="mt-0.5 max-w-[140px] text-xs text-gray-500">
                {t("journeys.help.slides.options.humanReviewDesc")}
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("journeys.help.slides.options.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("journeys.help.slides.options.description")}</p>
      </motion.div>
    </div>
  )
}
