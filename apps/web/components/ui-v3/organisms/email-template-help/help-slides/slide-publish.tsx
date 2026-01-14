"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { ChevronRightIcon, EmailIcon, JourneyIcon } from "../../../atoms/icons"

// Confetti particle colors
const confettiColors = ["#a855f7", "#22c55e", "#3b82f6", "#f59e0b", "#ec4899"]

function ConfettiParticle({ delay, color }: { readonly delay: number; readonly color: string }) {
  const [randomValues] = useState(() => ({
    x: Math.random() * 200 - 100,
    rotate: Math.random() * 360,
  }))

  return (
    <motion.div
      initial={{ y: 0, x: 0, opacity: 0, rotate: 0, scale: 0 }}
      animate={{
        y: [0, -80, 40],
        x: [0, randomValues.x * 0.5, randomValues.x],
        opacity: [0, 1, 0],
        rotate: [0, randomValues.rotate],
        scale: [0, 1, 0.5],
      }}
      transition={{
        duration: 1.5,
        delay,
        ease: "easeOut" as const,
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
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
}

// Counter animation
function AnimatedCounter({
  value,
  isAnimating,
}: {
  readonly value: number
  readonly isAnimating: boolean
}) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    if (!isAnimating) {
      setDisplayValue(0)
      return
    }

    let current = 0
    const increment = Math.ceil(value / 20)
    const interval = setInterval(() => {
      current += increment
      if (current >= value) {
        setDisplayValue(value)
        clearInterval(interval)
      } else {
        setDisplayValue(current)
      }
    }, 50)

    return () => clearInterval(interval)
  }, [isAnimating, value])

  return <span>{displayValue}</span>
}

// Helper to get button animation based on state
function getButtonAnimationForState(isPublishing: boolean, isPublished: boolean) {
  if (isPublishing) {
    return { scale: [1, 0.95, 1] }
  }
  if (isPublished) {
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

export function SlidePublish() {
  const t = useTranslations()
  const [isPublishing, setIsPublishing] = useState(false)
  const [isPublished, setIsPublished] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [showJourney, setShowJourney] = useState(false)
  const [showCounter, setShowCounter] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setIsPublishing(false)
      setIsPublished(false)
      setShowConfetti(false)
      setShowJourney(false)
      setShowCounter(false)

      // Start publishing
      timeoutIds.push(setTimeout(() => setIsPublishing(true), 1000))

      // Complete publishing
      timeoutIds.push(
        setTimeout(() => {
          setIsPublishing(false)
          setIsPublished(true)
          setShowConfetti(true)
        }, 2000)
      )

      // Show journey connection
      timeoutIds.push(setTimeout(() => setShowJourney(true), 2800))

      // Show counter
      timeoutIds.push(setTimeout(() => setShowCounter(true), 3400))

      // Hide confetti
      timeoutIds.push(setTimeout(() => setShowConfetti(false), 3500))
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
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-green-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <div className="flex items-center gap-6">
          {/* Template Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative flex flex-col items-center gap-3 rounded-xl border border-gray-200 bg-white px-6 py-4 shadow-lg"
          >
            {/* Icon */}
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <EmailIcon size="sm" className="text-purple-600" />
            </div>

            {/* Title */}
            <div className="text-sm font-semibold text-gray-900">Welcome Email</div>

            {/* Status Badge */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
              <AnimatePresence mode="wait">
                {!isPublished ? (
                  <motion.span
                    key="draft"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Draft
                  </motion.span>
                ) : (
                  <motion.span
                    key="published"
                    initial={{ opacity: 0, y: -10, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    {t("emailTemplates.help.slides.publish.published")}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Publish Button */}
            <motion.div className="relative mt-1">
              {/* Ripple effect */}
              <AnimatePresence>
                {isPublished && (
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
                animate={getButtonAnimationForState(isPublishing, isPublished)}
                transition={isPublishing ? { duration: 0.2 } : { duration: 2, repeat: Infinity }}
                className={`relative flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-white shadow-md transition-colors ${
                  isPublished ? "bg-green-500" : "bg-gradient-to-r from-purple-600 to-purple-500"
                }`}
              >
                {isPublished ? (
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
                        transition={{ duration: 0.4, ease: "easeOut" as const }}
                      />
                    </svg>
                    {t("emailTemplates.help.slides.publish.published")}
                  </>
                ) : (
                  <>
                    {isPublishing ? "Publishing..." : "Publish"}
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
          </motion.div>

          {/* Journey Connection */}
          <AnimatePresence>
            {showJourney && (
              <>
                {/* Arrow */}
                <motion.div
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  className="flex items-center"
                >
                  <div className="h-0.5 w-8 bg-gradient-to-r from-purple-300 to-purple-500" />
                  <div className="border-y-4 border-l-6 border-y-transparent border-l-purple-500" />
                </motion.div>

                {/* Journey Node */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="flex flex-col items-center gap-2 rounded-lg border border-purple-200 bg-purple-50 px-4 py-3"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
                    <JourneyIcon size="sm" className="text-purple-600" />
                  </div>
                  <span className="text-[10px] font-medium text-purple-700">Journey</span>

                  {/* Counter */}
                  {showCounter && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700"
                    >
                      Sent: <AnimatedCounter value={127} isAnimating={showCounter} />
                    </motion.div>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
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
          {t("emailTemplates.help.slides.publish.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("emailTemplates.help.slides.publish.description")}
        </p>
      </motion.div>
    </div>
  )
}
