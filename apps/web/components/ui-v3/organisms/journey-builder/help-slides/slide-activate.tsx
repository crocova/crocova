"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import {
  BrainIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  PhoneIcon,
  TriggerIcon,
} from "../../../atoms/icons"

// Confetti particle colors
const confettiColors = ["#a855f7", "#22c55e", "#3b82f6", "#f59e0b", "#ec4899"]

function ConfettiParticle({ delay, color }: { readonly delay: number; readonly color: string }) {
  const randomX = Math.random() * 200 - 100
  const randomRotate = Math.random() * 360

  return (
    <motion.div
      initial={{ y: 0, x: 0, opacity: 0, rotate: 0, scale: 0 }}
      animate={{
        y: [0, -80, 40],
        x: [0, randomX * 0.5, randomX],
        opacity: [0, 1, 0],
        rotate: [0, randomRotate],
        scale: [0, 1, 0.5],
      }}
      transition={{
        duration: 1.5,
        delay,
        ease: "easeOut",
      }}
      className="absolute h-2 w-2 rounded-full"
      style={{ backgroundColor: color }}
    />
  )
}

// Ripple effect
const ripple: Variants = {
  initial: { scale: 0.8, opacity: 0.8 },
  animate: {
    scale: [0.8, 1.5],
    opacity: [0.8, 0],
    transition: { duration: 0.6, ease: "easeOut" },
  },
}

// Helper to get button animation based on state
function getButtonAnimationForState(isActivating: boolean, isActive: boolean) {
  if (isActivating) {
    return { scale: [1, 0.95, 1] }
  }
  if (isActive) {
    return {}
  }
  return {
    boxShadow: [
      "0 0 0 0 rgba(168, 0, 183, 0)",
      "0 0 0 8px rgba(168, 0, 183, 0.15)",
      "0 0 0 0 rgba(168, 0, 183, 0)",
    ],
  }
}

export function SlideActivate() {
  const t = useTranslations()
  const [isActivating, setIsActivating] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setIsActivating(false)
      setIsActive(false)
      setShowConfetti(false)

      // Start activation
      timeoutIds.push(setTimeout(() => setIsActivating(true), 1000))

      // Complete activation
      timeoutIds.push(
        setTimeout(() => {
          setIsActivating(false)
          setIsActive(true)
          setShowConfetti(true)
        }, 2000)
      )

      // Hide confetti
      timeoutIds.push(setTimeout(() => setShowConfetti(false), 3500))
    }

    runAnimation()
    const interval = setInterval(runAnimation, 5500)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="relative mb-8 flex h-48 w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-green-50/30 p-6">
        {/* Mini pipeline */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex items-center gap-2"
        >
          {/* Trigger */}
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
            <TriggerIcon size="xs" className="text-purple-600" />
          </div>
          <div className="h-0.5 w-4 bg-gray-300" />
          {/* Step 1 */}
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
            <BrainIcon size="xs" className="text-amber-600" />
          </div>
          <div className="h-0.5 w-4 bg-gray-300" />
          {/* Step 2 */}
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
            <PhoneIcon size="xs" className="text-blue-600" />
          </div>
          <div className="h-0.5 w-4 bg-gray-300" />
          {/* End */}
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
            <CheckCircleIcon size="xs" className="text-gray-600" />
          </div>
        </motion.div>

        {/* Activate Button & Status */}
        <div className="relative flex flex-col items-center gap-3">
          {/* Status Badge */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
            <AnimatePresence mode="wait">
              {!isActive ? (
                <motion.span
                  key="draft"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-700"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  {t("journeys.filters.draft")}
                </motion.span>
              ) : (
                <motion.span
                  key="active"
                  initial={{ opacity: 0, y: -10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                  {t("journeys.filters.active")}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Activate Button */}
          <motion.div className="relative">
            {/* Ripple effect */}
            <AnimatePresence>
              {isActive && (
                <>
                  <motion.div
                    variants={ripple}
                    initial="initial"
                    animate="animate"
                    className="absolute inset-0 rounded-lg bg-green-400"
                  />
                  <motion.div
                    variants={ripple}
                    initial="initial"
                    animate="animate"
                    transition={{ delay: 0.1 }}
                    className="absolute inset-0 rounded-lg bg-green-400"
                  />
                </>
              )}
            </AnimatePresence>

            <motion.div
              animate={getButtonAnimationForState(isActivating, isActive)}
              transition={isActivating ? { duration: 0.2 } : { duration: 2, repeat: Infinity }}
              className={`relative flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white shadow-md transition-colors ${
                isActive ? "bg-green-500" : "bg-gradient-to-r from-purple-600 to-purple-500"
              }`}
            >
              {isActive ? (
                <>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <motion.path
                      d="M5 13l4 4L19 7"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    />
                  </svg>
                  {t("journeys.help.slides.activate.activated")}
                </>
              ) : (
                <>
                  {isActivating ? t("journeys.editor.activating") : t("journeys.editor.activate")}
                  <ChevronRightIcon size="xs" />
                </>
              )}
            </motion.div>
          </motion.div>

          {/* Confetti */}
          <AnimatePresence>
            {showConfetti && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {Array.from({ length: 12 }).map((_, i) => (
                  <ConfettiParticle
                    key={`confetti-${i}`}
                    delay={i * 0.05}
                    color={confettiColors[i % confettiColors.length]}
                  />
                ))}
              </div>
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
          {t("journeys.help.slides.activate.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("journeys.help.slides.activate.description")}</p>
      </motion.div>
    </div>
  )
}
