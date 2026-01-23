"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CalendarIcon, CheckIcon, ClockIcon, MailIcon } from "../../../atoms/icons"

// Container animation
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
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
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

export function SlideWelcome() {
  const t = useTranslations()
  const [showArrow, setShowArrow] = useState(false)
  const [showEmail, setShowEmail] = useState(false)
  const [showCheck, setShowCheck] = useState(false)
  const [showTimeBadge, setShowTimeBadge] = useState(false)

  useEffect(() => {
    let timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Clear previous timeouts to prevent memory accumulation
      timeoutIds.forEach(clearTimeout)
      timeoutIds = []

      // Reset
      setShowArrow(false)
      setShowEmail(false)
      setShowCheck(false)
      setShowTimeBadge(false)

      // Sequence the animation
      timeoutIds.push(setTimeout(() => setShowArrow(true), 400))
      timeoutIds.push(setTimeout(() => setShowEmail(true), 800))
      timeoutIds.push(setTimeout(() => setShowTimeBadge(true), 1200))
      timeoutIds.push(setTimeout(() => setShowCheck(true), 1600))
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
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex items-center gap-6"
        >
          {/* Calendar with Interview */}
          <motion.div variants={item} className="relative">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md">
              <CalendarIcon size="lg" className="text-purple-600" />
            </div>
            {/* Interview badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 400 }}
              className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-[8px] font-bold text-white"
            >
              1
            </motion.div>
          </motion.div>

          {/* Animated Arrow */}
          {showArrow && (
            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="flex items-center"
            >
              <div className="h-0.5 w-12 bg-gradient-to-r from-purple-400 to-blue-400" />
              <div className="h-0 w-0 border-y-4 border-l-6 border-y-transparent border-l-blue-400" />
            </motion.div>
          )}

          {/* Email Envelope */}
          {showEmail && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="relative"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md">
                <MailIcon size="lg" className="text-blue-600" />
              </div>

              {/* Time badge */}
              {showTimeBadge && (
                <motion.div
                  initial={{ opacity: 0, scale: 0, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 400 }}
                  className="absolute -bottom-2 -left-2 flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5"
                >
                  <ClockIcon size="xs" className="text-amber-600" />
                  <span className="text-[9px] font-medium text-amber-700">24h</span>
                </motion.div>
              )}

              {/* Check badge */}
              {showCheck && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 500 }}
                  className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-green-500"
                >
                  <CheckIcon size="xs" className="text-white" />
                </motion.div>
              )}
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
          {t("reminders.help.slide1Title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("reminders.help.slide1Description")}</p>
      </motion.div>
    </div>
  )
}
