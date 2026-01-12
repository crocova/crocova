"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BrainIcon, CheckCircleIcon, ClockIcon, LockIcon, PhoneIcon } from "../../../atoms/icons"

// Simple document icon for demo animation
function DocumentIcon({ className }: { readonly className?: string }) {
  return (
    <svg
      className={className}
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  )
}

// Toggle animation
const toggleSlide: Variants = {
  off: { x: 0 },
  on: { x: 20 },
}

// Document flow animation
const documentFlow = {
  initial: { x: -40, opacity: 0, scale: 0.8 },
  animate: (i: number) => ({
    x: 0,
    opacity: [0, 1, 1, 0],
    scale: [0.8, 1, 1, 0.8],
    transition: {
      duration: 2,
      delay: i * 0.4,
      repeat: Infinity,
      repeatDelay: 1.5,
      ease: "easeInOut" as const,
    },
  }),
}

// Checkmark pop
const checkPop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

export function SlideFastReview() {
  const t = useTranslations()
  const [isEnabled, setIsEnabled] = useState(false)
  const [showPhoneLock, setShowPhoneLock] = useState(false)
  const [showFlow, setShowFlow] = useState(false)
  const [showChecks, setShowChecks] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Clear old timeout IDs from previous cycles
      timeoutIds.length = 0

      // Reset
      setIsEnabled(false)
      setShowPhoneLock(false)
      setShowFlow(false)
      setShowChecks(false)

      // Enable toggle
      timeoutIds.push(setTimeout(() => setIsEnabled(true), 800))

      // Show phone lock
      timeoutIds.push(setTimeout(() => setShowPhoneLock(true), 1200))

      // Show document flow
      timeoutIds.push(setTimeout(() => setShowFlow(true), 1800))

      // Show checkmarks
      timeoutIds.push(setTimeout(() => setShowChecks(true), 3000))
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
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-cyan-50/30 p-4">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <div className="flex w-full max-w-md items-center justify-around gap-4">
          {/* Left: Toggle section */}
          <div className="flex flex-col gap-3">
            {/* Fast Review Toggle */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
                <ClockIcon size="sm" className="text-purple-600" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-gray-700">AI Fast Review</span>
              </div>
              {/* Toggle */}
              <motion.div
                className="ml-2 flex h-5 w-10 items-center rounded-full px-0.5"
                animate={{
                  backgroundColor: isEnabled ? "#a855f7" : "#d1d5db",
                }}
              >
                <motion.div
                  variants={toggleSlide}
                  animate={isEnabled ? "on" : "off"}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="h-4 w-4 rounded-full bg-white shadow-sm"
                />
              </motion.div>
            </motion.div>

            {/* Phone field with lock */}
            <AnimatePresence>
              {showPhoneLock && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="flex items-center gap-2 rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-cyan-100">
                    <PhoneIcon size="xs" className="text-cyan-600" />
                  </div>
                  <span className="text-xs font-medium text-cyan-700">Phone</span>
                  <LockIcon size="xs" className="ml-auto text-cyan-500" />
                  <span className="text-[10px] text-cyan-600">Required</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Center: AI Processing */}
          <div className="relative flex flex-col items-center">
            {/* Incoming documents */}
            <div className="absolute top-1/2 -left-8 flex -translate-y-1/2 flex-col gap-1">
              {showFlow &&
                [0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    custom={i}
                    variants={documentFlow}
                    initial="initial"
                    animate="animate"
                    className="flex h-6 w-6 items-center justify-center rounded bg-gray-100"
                  >
                    <DocumentIcon className="text-gray-500" />
                  </motion.div>
                ))}
            </div>

            {/* AI Brain */}
            <motion.div
              animate={
                showFlow
                  ? {
                      scale: [1, 1.05, 1],
                      boxShadow: [
                        "0 0 0 0 rgba(168, 85, 247, 0)",
                        "0 0 0 8px rgba(168, 85, 247, 0.2)",
                        "0 0 0 0 rgba(168, 85, 247, 0)",
                      ],
                    }
                  : {}
              }
              transition={{ duration: 1.5, repeat: showFlow ? Infinity : 0 }}
              className="flex h-14 w-14 items-center justify-center rounded-xl bg-purple-100 shadow-lg"
            >
              <BrainIcon size="lg" className="text-purple-600" />
            </motion.div>

            {/* Speed indicator */}
            <AnimatePresence>
              {showFlow && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700"
                >
                  3x Faster
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Results */}
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: showFlow ? 1 : 0, x: showFlow ? 0 : 10 }}
                transition={{ delay: i * 0.2 + 0.5 }}
                className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2 py-1.5 shadow-sm"
              >
                <div className="h-5 w-5 rounded-full bg-gray-200" />
                <div className="flex flex-col gap-0.5">
                  <div className="h-1.5 w-10 rounded bg-gray-200" />
                  <div className="h-1 w-6 rounded bg-gray-100" />
                </div>
                <AnimatePresence>
                  {showChecks && (
                    <motion.div
                      variants={checkPop}
                      initial="hidden"
                      animate="visible"
                      transition={{ delay: i * 0.15 }}
                    >
                      <CheckCircleIcon size="xs" className="text-green-500" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
        {/* eslint-enable crocova/no-hardcoded-text */}
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("jobPostings.help.slides.fastReview.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobPostings.help.slides.fastReview.description")}
        </p>
      </motion.div>
    </div>
  )
}
