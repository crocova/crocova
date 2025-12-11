"use client"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BriefcaseIcon, TriggerIcon, UsersIcon } from "../../../atoms/icons"

// Pulse ring animation
const pulseRing: Variants = {
  initial: { scale: 1, opacity: 0.8 },
  animate: {
    scale: [1, 1.5, 2],
    opacity: [0.8, 0.4, 0],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeOut",
    },
  },
}

// Floating candidate animation
const floatingCandidate = {
  initial: { x: -60, opacity: 0 },
  animate: (i: number) => ({
    x: 0,
    opacity: [0, 1, 1, 0],
    transition: {
      duration: 2.5,
      delay: i * 0.8,
      repeat: Infinity,
      ease: "easeInOut" as const,
    },
  }),
}

// Job posting badge animation
const jobBadge: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 20,
    },
  },
}

export function SlideTrigger() {
  const t = useTranslations()

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-6">
        {/* Floating candidates coming in */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            custom={i}
            variants={floatingCandidate}
            initial="initial"
            animate="animate"
            className="absolute left-8"
            style={{ top: `${30 + i * 25}%` }}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md">
              <UsersIcon size="xs" className="text-purple-500" />
            </div>
          </motion.div>
        ))}

        {/* Main Trigger Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="relative z-10"
        >
          {/* Pulse rings */}
          <motion.div
            variants={pulseRing}
            initial="initial"
            animate="animate"
            className="absolute inset-0 rounded-2xl bg-purple-400/30"
          />
          <motion.div
            variants={pulseRing}
            initial="initial"
            animate="animate"
            transition={{ delay: 0.5 }}
            className="absolute inset-0 rounded-2xl bg-purple-400/20"
          />

          {/* Card content */}
          <div className="relative flex flex-col items-center gap-3 rounded-2xl border border-purple-200 bg-white px-8 py-6 shadow-lg">
            {/* START badge */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-600 to-purple-500 px-3 py-1 text-xs font-semibold text-white shadow-sm">
              {t("journeys.trigger.start")}
            </div>

            {/* Icon */}
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-purple-100">
              <TriggerIcon size="md" className="text-purple-600" />
            </div>

            {/* Label */}
            <span className="text-sm font-medium text-gray-700">
              {t("journeys.trigger.applicationReceived")}
            </span>

            {/* Job posting badges */}
            <motion.div
              initial="hidden"
              // eslint-disable-next-line crocova/no-hardcoded-text
              animate="show"
              transition={{ staggerChildren: 0.15, delayChildren: 0.3 }}
              className="flex gap-1.5"
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  variants={jobBadge}
                  className="flex h-6 items-center gap-1 rounded-full bg-purple-50 px-2"
                >
                  <BriefcaseIcon size="xs" className="text-purple-500" />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("journeys.help.slides.trigger.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("journeys.help.slides.trigger.description")}</p>
      </motion.div>
    </div>
  )
}
