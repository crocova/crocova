"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import { motion, type Variants } from "framer-motion"

import { useLocale, useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BellIcon, CalendarIcon, CheckIcon, MailIcon, UsersIcon } from "../../../atoms/icons"

// Container animation
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
}

// Item animation
const item: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

// Confetti colors
const CONFETTI_COLORS = [
  "bg-purple-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-amber-500",
  "bg-pink-500",
  "bg-cyan-500",
]

// Generate random confetti particles
const generateConfetti = () => {
  return Array.from({ length: 12 }, (_, i) => ({
    id: i,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    x: (Math.random() - 0.5) * 200,
    y: -(50 + Math.random() * 100),
    rotation: Math.random() * 360,
    delay: i * 0.05,
  }))
}

export function SlideReady() {
  const t = useTranslations()
  const locale = useLocale()
  const [showCheck, setShowCheck] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [showBadge, setShowBadge] = useState(false)
  const [showFlow, setShowFlow] = useState(false)
  const [confettiParticles, setConfettiParticles] = useState(generateConfetti())

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setShowCheck(false)
      setShowConfetti(false)
      setShowBadge(false)
      setShowFlow(false)
      setConfettiParticles(generateConfetti())

      // Sequence
      timeoutIds.push(setTimeout(() => setShowCheck(true), 400))
      timeoutIds.push(setTimeout(() => setShowConfetti(true), 600))
      timeoutIds.push(setTimeout(() => setShowBadge(true), 1000))
      timeoutIds.push(setTimeout(() => setShowFlow(true), 1400))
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
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-purple-50/50 to-green-50/30 p-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center"
        >
          {/* Main Icon with confetti */}
          <motion.div variants={item} className="relative mb-4">
            {/* Confetti particles */}
            {showConfetti &&
              confettiParticles.map((particle) => (
                <motion.div
                  key={particle.id}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0, rotate: 0 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    x: particle.x,
                    y: particle.y,
                    scale: [0, 1, 0.8],
                    rotate: particle.rotation,
                  }}
                  transition={{
                    duration: 1.5,
                    delay: particle.delay,
                    ease: "easeOut",
                  }}
                  className={`absolute top-1/2 left-1/2 h-2 w-2 rounded-full ${particle.color}`}
                />
              ))}

            {/* Main bell icon */}
            <motion.div
              animate={
                showCheck
                  ? {
                      boxShadow: [
                        "0 0 0 0 rgba(168, 85, 247, 0)",
                        "0 0 0 12px rgba(168, 85, 247, 0.1)",
                        "0 0 0 0 rgba(168, 85, 247, 0)",
                      ],
                    }
                  : {}
              }
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg"
            >
              <BellIcon size="lg" className="text-white" />
            </motion.div>

            {/* Check badge */}
            {showCheck && (
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 500 }}
                className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500 shadow-md"
              >
                <CheckIcon size="sm" className="text-white" />
              </motion.div>
            )}
          </motion.div>

          {/* Enabled badge */}
          {showBadge && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 400 }}
              className="mb-4 rounded-full bg-green-100 px-3 py-1"
            >
              {}
              <span className="text-xs font-medium text-green-700">Enabled</span>
            </motion.div>
          )}

          {/* Flow diagram */}
          {showFlow && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="flex items-center gap-2"
            >
              {/* Interview Scheduled */}
              <div className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1.5 shadow-sm">
                <div className="flex h-5 w-5 items-center justify-center rounded bg-purple-100">
                  <CalendarIcon size="xs" className="text-purple-600" />
                </div>
                {}
                <span className="text-[9px] font-medium text-gray-700">Scheduled</span>
              </div>

              {/* Arrow */}
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                className="text-gray-400"
              >
                →
              </motion.div>

              {/* Reminders Sent */}
              <div className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1.5 shadow-sm">
                <div className="flex h-5 w-5 items-center justify-center rounded bg-blue-100">
                  <MailIcon size="xs" className="text-blue-600" />
                </div>
                {}
                <span className="text-[9px] font-medium text-gray-700">Reminded</span>
              </div>

              {/* Arrow */}
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                className="text-gray-400"
              >
                →
              </motion.div>

              {/* Everyone Prepared */}
              <div className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1.5 shadow-sm">
                <div className="flex h-5 w-5 items-center justify-center rounded bg-green-100">
                  <UsersIcon size="xs" className="text-green-600" />
                </div>
                {}
                <span className="text-[9px] font-medium text-gray-700">Prepared</span>
              </div>
            </motion.div>
          )}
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
          {t("reminders.help.slide5Title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("reminders.help.slide5Description")}</p>
        <Link
          href={`/${locale}/help/scheduler/reminders/setting-up-reminders`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-purple-600 transition-colors hover:text-purple-700"
        >
          {t("reminders.help.learnMore")}
        </Link>
      </motion.div>
    </div>
  )
}
