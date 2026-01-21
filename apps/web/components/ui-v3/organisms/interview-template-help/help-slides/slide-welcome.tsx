"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CalendarIcon, ClockIcon, UsersIcon, VideoIcon } from "../../../atoms/icons"

// Container animation
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
}

// Item fade in animation
const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

// Pulse animation for the card
const cardPulse: Variants = {
  initial: { boxShadow: "0 0 0 0 rgba(168, 85, 247, 0)" },
  animate: {
    boxShadow: [
      "0 0 0 0 rgba(168, 85, 247, 0)",
      "0 0 0 8px rgba(168, 85, 247, 0.15)",
      "0 0 0 0 rgba(168, 85, 247, 0)",
    ],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const },
  },
}

export function SlideWelcome() {
  const t = useTranslations()
  const [displayText, setDisplayText] = useState("")
  const [showDetails, setShowDetails] = useState(false)
  const [showPulse, setShowPulse] = useState(false)
  const fullText = "Technical Interview"

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []
    let typingInterval: NodeJS.Timeout | null = null

    const runAnimation = () => {
      // Reset
      setDisplayText("")
      setShowDetails(false)
      setShowPulse(false)

      // Typing animation
      let i = 0
      typingInterval = setInterval(() => {
        setDisplayText(fullText.slice(0, i + 1))
        i++
        if (i >= fullText.length) {
          if (typingInterval) clearInterval(typingInterval)
          // Show details after typing
          timeoutIds.push(setTimeout(() => setShowDetails(true), 300))
          // Start pulse after details
          timeoutIds.push(setTimeout(() => setShowPulse(true), 1200))
        }
      }, 60)
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      if (typingInterval) clearInterval(typingInterval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center"
        >
          {/* Interview Template Card */}
          <motion.div
            variants={cardPulse}
            initial="initial"
            animate={showPulse ? "animate" : "initial"}
            className="relative w-72 rounded-xl border border-gray-200 bg-white shadow-lg"
          >
            {/* Card Header */}
            <motion.div
              variants={item}
              className="flex items-center gap-3 border-b border-gray-100 px-4 py-3"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
                <CalendarIcon size="sm" className="text-purple-600" />
              </div>
              <div className="flex-1">
                <div className="flex min-h-[18px] items-center text-sm font-medium text-gray-900">
                  {displayText}
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="ml-0.5 inline-block h-4 w-0.5 bg-purple-600"
                  />
                </div>
                <div className="text-[10px] text-gray-500">Interview Template</div>
              </div>
            </motion.div>

            {/* Card Details */}
            <motion.div
              variants={container}
              initial="hidden"
              animate={showDetails ? "show" : "hidden"}
              className="px-4 py-3"
            >
              <div className="flex flex-wrap gap-2">
                <motion.div
                  variants={item}
                  className="flex items-center gap-1.5 rounded-full bg-blue-50 px-2 py-1"
                >
                  <VideoIcon size="xs" className="text-blue-600" />
                  <span className="text-[10px] font-medium text-blue-700">Video Call</span>
                </motion.div>
                <motion.div
                  variants={item}
                  className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-1"
                >
                  <ClockIcon size="xs" className="text-amber-600" />
                  <span className="text-[10px] font-medium text-amber-700">60 min</span>
                </motion.div>
                <motion.div
                  variants={item}
                  className="flex items-center gap-1.5 rounded-full bg-green-50 px-2 py-1"
                >
                  <UsersIcon size="xs" className="text-green-600" />
                  <span className="text-[10px] font-medium text-green-700">2 Interviewers</span>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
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
          {t("interviewTemplates.help.slides.welcome.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("interviewTemplates.help.slides.welcome.description")}
        </p>
      </motion.div>
    </div>
  )
}
