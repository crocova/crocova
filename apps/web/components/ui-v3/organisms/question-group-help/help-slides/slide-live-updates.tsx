"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BriefcaseIcon, CheckIcon, EditIcon, LayersIcon } from "../../../atoms/icons"

// Card animation
const cardVariants: Variants = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
}

// Checkmark animation
const checkVariants: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 20 },
  },
}

// Ripple animation
const rippleVariants: Variants = {
  hidden: { scale: 0, opacity: 0.5 },
  visible: {
    scale: 2,
    opacity: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
}

export function SlideLiveUpdates() {
  const t = useTranslations()
  const [phase, setPhase] = useState<"idle" | "editing" | "ripple" | "updated">("idle")

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setPhase("idle")

      // Show editing
      timeoutIds.push(setTimeout(() => setPhase("editing"), 600))

      // Show ripple
      timeoutIds.push(setTimeout(() => setPhase("ripple"), 1800))

      // Show updated
      timeoutIds.push(setTimeout(() => setPhase("updated"), 2400))
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <div className="flex flex-col items-center gap-3">
          {/* Question Group Card */}
          <motion.div
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            className="relative w-48 rounded-lg border border-purple-200 bg-white p-2 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-100">
                <LayersIcon size="xs" className="text-purple-600" />
              </div>
              <span className="text-xs font-medium text-gray-700">
                {t("jobQuestions.help.slides.liveUpdates.groupLabel")}
              </span>
            </div>

            {/* Edit indicator */}
            <AnimatePresence>
              {(phase === "editing" || phase === "ripple") && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-purple-500"
                >
                  <EditIcon size="xs" className="text-white" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Ripple effect */}
            <AnimatePresence>
              {phase === "ripple" && (
                <motion.div
                  variants={rippleVariants}
                  initial="hidden"
                  animate="visible"
                  className="absolute inset-0 rounded-lg bg-purple-400"
                />
              )}
            </AnimatePresence>
          </motion.div>

          {/* Arrow */}
          <motion.div
            animate={{
              y: phase === "ripple" || phase === "updated" ? [0, 4, 0] : 0,
            }}
            transition={{ duration: 0.3 }}
            className="text-gray-400"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 2v12M4 10l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>

          {/* Job Posting Cards */}
          <div className="flex gap-2">
            {[0, 1, 2].map((index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="relative flex h-12 w-14 flex-col items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm"
              >
                <BriefcaseIcon size="xs" className="text-gray-400" />
                <span className="mt-0.5 text-[8px] text-gray-400">Job {index + 1}</span>

                {/* Checkmark */}
                <AnimatePresence>
                  {phase === "updated" && (
                    <motion.div
                      variants={checkVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ delay: index * 0.1 }}
                      className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-green-500"
                    >
                      <CheckIcon size="xs" className="text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>

          {/* Updated badge */}
          <AnimatePresence>
            {phase === "updated" && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700"
              >
                {t("jobQuestions.help.slides.liveUpdates.updated")}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("jobQuestions.help.slides.liveUpdates.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobQuestions.help.slides.liveUpdates.description")}
        </p>
      </motion.div>
    </div>
  )
}
