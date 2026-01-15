"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"

// Restore icon (circular arrow)
function RestoreIcon({ className }: { readonly className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </svg>
  )
}

// Clock/history icon
function HistoryIcon({ className }: { readonly className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}

// Container animation
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
}

// Version list slide in
const versionListSlide: Variants = {
  hidden: { opacity: 0, x: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
}

// Button pulse animation
const buttonPulse: Variants = {
  initial: { boxShadow: "0 0 0 0 rgba(168, 0, 183, 0)" },
  animate: {
    boxShadow: [
      "0 0 0 0 rgba(168, 0, 183, 0)",
      "0 0 0 6px rgba(168, 0, 183, 0.2)",
      "0 0 0 0 rgba(168, 0, 183, 0)",
    ],
    transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const },
  },
}

// Error shake animation
const errorShake: Variants = {
  shake: {
    x: [0, -4, 4, -4, 4, 0],
    transition: { duration: 0.4 },
  },
}

// Confetti colors
const confettiColors = ["#a855f7", "#22c55e", "#3b82f6", "#f59e0b"]

function ConfettiParticle({ delay, color }: { readonly delay: number; readonly color: string }) {
  const randomX = Math.random() * 120 - 60
  const randomRotate = Math.random() * 360

  return (
    <motion.div
      initial={{ y: 0, x: 0, opacity: 0, rotate: 0, scale: 0 }}
      animate={{
        y: [0, -50, 30],
        x: [0, randomX * 0.5, randomX],
        opacity: [0, 1, 0],
        rotate: [0, randomRotate],
        scale: [0, 1, 0.5],
      }}
      transition={{
        duration: 1.2,
        delay,
        ease: "easeOut" as const,
      }}
      className="absolute h-1.5 w-1.5 rounded-full"
      style={{ backgroundColor: color }}
    />
  )
}

export function SlideVersionHistory() {
  const t = useTranslations()
  const [showCard, setShowCard] = useState(false)
  const [currentText, setCurrentText] = useState("Join Our Team")
  const [showError, setShowError] = useState(false)
  const [showHistoryButton, setShowHistoryButton] = useState(false)
  const [showVersionList, setShowVersionList] = useState(false)
  const [highlightRestore, setHighlightRestore] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)
  const [isRestored, setIsRestored] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [versionNumber, setVersionNumber] = useState(4)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset all states
      setShowCard(false)
      setCurrentText("Join Our Team")
      setShowError(false)
      setShowHistoryButton(false)
      setShowVersionList(false)
      setHighlightRestore(false)
      setIsRestoring(false)
      setIsRestored(false)
      setShowConfetti(false)
      setVersionNumber(4)

      // 0.0s - Show card
      timeoutIds.push(setTimeout(() => setShowCard(true), 100))

      // 0.8s - Change to typo
      timeoutIds.push(
        setTimeout(() => {
          setCurrentText("Join Our Teem!")
          setVersionNumber(5)
        }, 800)
      )

      // 1.5s - Show error
      timeoutIds.push(setTimeout(() => setShowError(true), 1500))

      // 2.0s - Show history button
      timeoutIds.push(setTimeout(() => setShowHistoryButton(true), 2000))

      // 2.5s - Show version list
      timeoutIds.push(setTimeout(() => setShowVersionList(true), 2500))

      // 3.2s - Highlight restore
      timeoutIds.push(setTimeout(() => setHighlightRestore(true), 3200))

      // 3.8s - Start restoring
      timeoutIds.push(
        setTimeout(() => {
          setIsRestoring(true)
          setShowVersionList(false)
        }, 3800)
      )

      // 4.2s - Complete restore
      timeoutIds.push(
        setTimeout(() => {
          setIsRestoring(false)
          setIsRestored(true)
          setCurrentText("Join Our Team")
          setVersionNumber(6)
          setShowError(false)
          setShowConfetti(true)
        }, 4200)
      )

      // 5.5s - Hide confetti
      timeoutIds.push(setTimeout(() => setShowConfetti(false), 5500))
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
      {/* eslint-disable crocova/no-hardcoded-text */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center gap-4 overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex items-start gap-4"
        >
          {/* Career Page Card */}
          <AnimatePresence>
            {showCard && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="relative"
              >
                <motion.div
                  variants={errorShake}
                  animate={showError && !isRestored ? "shake" : undefined}
                  className={`relative rounded-xl border bg-white px-6 py-4 shadow-lg transition-colors ${
                    showError && !isRestored ? "border-red-300" : "border-gray-200"
                  }`}
                >
                  {/* Mini browser dots */}
                  <div className="mb-2 flex items-center gap-1.5">
                    <div className="h-2 w-2 rounded-full bg-red-400" />
                    <div className="h-2 w-2 rounded-full bg-yellow-400" />
                    <div className="h-2 w-2 rounded-full bg-green-400" />
                    <div className="ml-2 h-2.5 w-16 rounded-sm bg-gray-100" />
                  </div>

                  {/* Version badge */}
                  <div className="mb-2 flex justify-center">
                    <motion.span
                      key={versionNumber}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        isRestored ? "bg-green-100 text-green-700" : "bg-purple-100 text-purple-700"
                      }`}
                    >
                      v{versionNumber}
                      {isRestored && " Restored"}
                    </motion.span>
                  </div>

                  {/* Headline */}
                  <div className="text-center">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentText}
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.2 }}
                        className={`text-sm font-semibold ${
                          showError && !isRestored ? "text-red-600" : "text-gray-900"
                        }`}
                      >
                        {currentText}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Restoring overlay */}
                  <AnimatePresence>
                    {isRestoring && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/80"
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                        >
                          <RestoreIcon className="h-5 w-5 text-purple-600" />
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Confetti */}
                  <AnimatePresence>
                    {showConfetti && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        {Array.from({ length: 8 }).map((_, i) => (
                          <ConfettiParticle
                            key={`confetti-${i}`}
                            delay={i * 0.04}
                            color={confettiColors[i % confettiColors.length]}
                          />
                        ))}
                      </div>
                    )}
                  </AnimatePresence>

                  {/* Success checkmark */}
                  <AnimatePresence>
                    {isRestored && !showConfetti && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-green-500"
                      >
                        <svg className="h-3 w-3 text-white" viewBox="0 0 24 24" fill="none">
                          <motion.path
                            d="M5 13l4 4L19 7"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.3 }}
                          />
                        </svg>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Right side - History button and list */}
          <div className="flex flex-col gap-2">
            {/* History button */}
            <AnimatePresence>
              {showHistoryButton && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2"
                >
                  <motion.div
                    variants={buttonPulse}
                    initial="initial"
                    animate={!showVersionList ? "animate" : "initial"}
                    className="flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-600 shadow-sm"
                  >
                    <HistoryIcon className="h-3 w-3" />
                    History
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Version list */}
            <AnimatePresence>
              {showVersionList && (
                <motion.div
                  variants={versionListSlide}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
                >
                  {[
                    { version: 5, label: "Current", isError: true },
                    { version: 4, label: null },
                    { version: 3, label: null },
                    { version: 2, label: null },
                  ].map((v, i) => (
                    <motion.div
                      key={v.version}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className={`flex items-center justify-between gap-3 px-2 py-1 text-[10px] ${
                        highlightRestore && v.version === 4 ? "bg-purple-50" : ""
                      }`}
                    >
                      <span
                        className={`font-medium ${v.isError ? "text-red-500" : "text-gray-700"}`}
                      >
                        v{v.version}
                      </span>
                      {v.label ? (
                        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[8px] text-gray-500">
                          {v.label}
                        </span>
                      ) : (
                        <motion.div
                          animate={
                            highlightRestore && v.version === 4 ? { scale: [1, 1.2, 1] } : {}
                          }
                          transition={{
                            duration: 0.3,
                            repeat: highlightRestore && v.version === 4 ? Infinity : 0,
                            repeatDelay: 0.5,
                          }}
                          className={`rounded p-0.5 ${
                            highlightRestore && v.version === 4
                              ? "bg-purple-100 text-purple-600"
                              : "text-gray-400"
                          }`}
                        >
                          <RestoreIcon className="h-2.5 w-2.5" />
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
      {/* eslint-enable crocova/no-hardcoded-text */}

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("careerPage.help.slides.versionHistory.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("careerPage.help.slides.versionHistory.description")}
        </p>
      </motion.div>
    </div>
  )
}
