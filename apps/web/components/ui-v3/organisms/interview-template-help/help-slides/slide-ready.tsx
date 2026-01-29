"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import { motion, type Variants } from "framer-motion"

import { useLocale, useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CalendarIcon, CheckIcon, SendIcon } from "../../../atoms/icons"

// Container animation
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

// Item fade in animation
const item: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 20 },
  },
}

// Confetti particle
const confettiColors = [
  "bg-purple-400",
  "bg-blue-400",
  "bg-green-400",
  "bg-amber-400",
  "bg-pink-400",
  "bg-cyan-400",
]

export function SlideReady() {
  const t = useTranslations()
  const locale = useLocale()
  const [showConfetti, setShowConfetti] = useState(false)
  const [showCheck, setShowCheck] = useState(false)
  const [showBookingFlow, setShowBookingFlow] = useState(false)

  useEffect(() => {
    const runAnimation = () => {
      setShowConfetti(false)
      setShowCheck(false)
      setShowBookingFlow(false)

      // Show check
      setTimeout(() => setShowCheck(true), 500)
      // Show confetti
      setTimeout(() => setShowConfetti(true), 800)
      // Show booking flow
      setTimeout(() => setShowBookingFlow(true), 1500)
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-purple-50 to-green-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative flex flex-col items-center"
        >
          {/* Confetti */}
          {showConfetti && (
            <>
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={`confetti-${i}`}
                  initial={{
                    x: 0,
                    y: 0,
                    rotate: 0,
                    scale: 0,
                  }}
                  animate={{
                    x: (Math.random() - 0.5) * 200,
                    y: Math.random() * -100 - 50,
                    rotate: Math.random() * 360,
                    scale: [0, 1, 0.8],
                  }}
                  transition={{
                    duration: 1.5,
                    delay: i * 0.05,
                    ease: "easeOut",
                  }}
                  className={`absolute h-2 w-2 rounded-sm ${confettiColors[i % confettiColors.length]}`}
                />
              ))}
            </>
          )}

          {/* Main Icon */}
          <motion.div
            variants={item}
            className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg"
          >
            <CalendarIcon size="lg" className="text-white" />

            {/* Check badge */}
            {showCheck && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 20 }}
                className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500 shadow-md"
              >
                <CheckIcon size="xs" className="text-white" />
              </motion.div>
            )}
          </motion.div>

          {/* Ready text */}
          <motion.div
            variants={item}
            className="mb-4 rounded-full bg-green-100 px-4 py-1.5 text-sm font-medium text-green-700"
          >
            {t("interviewTemplates.help.slides.ready.published")}
          </motion.div>

          {/* Booking Flow Animation */}
          {showBookingFlow && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3"
            >
              {/* Journey */}
              <div className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 shadow-sm">
                <div className="flex h-5 w-5 items-center justify-center rounded bg-purple-100">
                  <SendIcon size="xs" className="text-purple-600" />
                </div>
                <span className="text-[10px] font-medium text-gray-700">Journey sends link</span>
              </div>

              {/* Arrow */}
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="text-gray-400"
              >
                →
              </motion.div>

              {/* Candidate */}
              <div className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 shadow-sm">
                <div className="flex h-5 w-5 items-center justify-center rounded bg-blue-100">
                  <CalendarIcon size="xs" className="text-blue-600" />
                </div>
                <span className="text-[10px] font-medium text-gray-700">Candidate books</span>
              </div>
            </motion.div>
          )}
        </motion.div>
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
          {t("interviewTemplates.help.slides.ready.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("interviewTemplates.help.slides.ready.description")}
        </p>
        <Link
          href={`/${locale}/help/scheduler/interview-templates/creating-templates`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-purple-600 transition-colors hover:text-purple-700"
        >
          {t("interviewTemplates.help.slides.ready.learnMore")}
        </Link>
      </motion.div>
    </div>
  )
}
