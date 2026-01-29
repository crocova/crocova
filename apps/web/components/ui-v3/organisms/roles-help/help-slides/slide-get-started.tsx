"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"

// Confetti particle colors
const confettiColors = ["#a855f7", "#22c55e", "#3b82f6", "#f59e0b"]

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
        ease: "easeOut" as const,
      }}
      className="absolute h-2 w-2 rounded-full"
      style={{ backgroundColor: color }}
    />
  )
}

// Item animation
const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

function getDotColor(index: number): string {
  if (index < 3) return "bg-purple-400"
  if (index < 5) return "bg-green-400"
  return "bg-gray-300"
}

export function SlideGetStarted() {
  const t = useTranslations()
  const [showColor, setShowColor] = useState(false)
  const [showName, setShowName] = useState(false)
  const [showDesc, setShowDesc] = useState(false)
  const [showGrid, setShowGrid] = useState(false)
  const [showCheck, setShowCheck] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      setShowColor(false)
      setShowName(false)
      setShowDesc(false)
      setShowGrid(false)
      setShowCheck(false)
      setShowConfetti(false)

      // Card border fades in at 300ms (handled by container)
      // Color dot scales in
      timeoutIds.push(setTimeout(() => setShowColor(true), 700))

      // Name slides in
      timeoutIds.push(setTimeout(() => setShowName(true), 1200))

      // Description bar slides in
      timeoutIds.push(setTimeout(() => setShowDesc(true), 1800))

      // Mini permission grid staggers in
      timeoutIds.push(setTimeout(() => setShowGrid(true), 2400))

      // Green checkmark (SVG pathLength 0->1)
      timeoutIds.push(setTimeout(() => setShowCheck(true), 3200))

      // Confetti burst
      timeoutIds.push(setTimeout(() => setShowConfetti(true), 3500))

      // Confetti fades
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
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-green-50/30 p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 24 }}
          className="relative w-52 rounded-xl border-2 border-dashed border-gray-300 bg-white p-4 shadow-md"
        >
          {/* Color dot */}
          <motion.div
            variants={item}
            initial="hidden"
            animate={showColor ? "show" : "hidden"}
            className="mb-2 flex items-center gap-2"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: showColor ? 1 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              className="h-4 w-4 rounded-full bg-purple-500"
            />
          </motion.div>

          {/* Role name */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: showName ? 1 : 0, x: showName ? 0 : -10 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="mb-1 text-xs font-semibold text-gray-900"
          >
            Hiring Manager
          </motion.div>

          {/* Description bar */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: showDesc ? 1 : 0, x: showDesc ? 0 : -10 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="mb-3"
          >
            <div className="h-1.5 w-3/4 rounded-sm bg-gray-200" />
          </motion.div>

          {/* Mini permission grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: showGrid ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            className="flex gap-1"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: showGrid ? 1 : 0 }}
                transition={{
                  delay: i * 0.08,
                  type: "spring",
                  stiffness: 500,
                  damping: 25,
                }}
                className={`h-2 w-2 rounded-full ${getDotColor(i)}`}
              />
            ))}
          </motion.div>

          {/* Green checkmark */}
          {showCheck && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-green-500 shadow-lg"
            >
              <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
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
            </motion.div>
          )}

          {/* Confetti */}
          <AnimatePresence>
            {showConfetti && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ConfettiParticle
                    key={`confetti-${i}`}
                    delay={i * 0.06}
                    color={confettiColors[i % confettiColors.length]}
                  />
                ))}
              </div>
            )}
          </AnimatePresence>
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
          {t("rolesManagement.help.slides.getStarted.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("rolesManagement.help.slides.getStarted.description")}
        </p>
      </motion.div>
    </div>
  )
}
