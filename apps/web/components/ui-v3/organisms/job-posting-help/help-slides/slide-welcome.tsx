"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BriefcaseIcon, BuildingIcon } from "../../../atoms/icons"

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

// Badge pop animation
const badgePop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

// Pulse animation for the card
const cardPulse: Variants = {
  initial: { boxShadow: "0 0 0 0 rgba(168, 0, 183, 0)" },
  animate: {
    boxShadow: [
      "0 0 0 0 rgba(168, 0, 183, 0)",
      "0 0 0 8px rgba(168, 0, 183, 0.15)",
      "0 0 0 0 rgba(168, 0, 183, 0)",
    ],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const },
  },
}

export function SlideWelcome() {
  const t = useTranslations()
  const [displayText, setDisplayText] = useState("")
  const [showBadges, setShowBadges] = useState(false)
  const [showPulse, setShowPulse] = useState(false)
  const fullText = "Senior Developer"

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []
    let typingInterval: NodeJS.Timeout | null = null

    const runAnimation = () => {
      // Reset
      setDisplayText("")
      setShowBadges(false)
      setShowPulse(false)

      // Clear any existing typing interval
      if (typingInterval) {
        clearInterval(typingInterval)
      }

      // Typing animation
      let i = 0
      typingInterval = setInterval(() => {
        setDisplayText(fullText.slice(0, i + 1))
        i++
        if (i >= fullText.length) {
          if (typingInterval) clearInterval(typingInterval)
          typingInterval = null
          // Show badges after typing
          timeoutIds.push(setTimeout(() => setShowBadges(true), 300))
          // Start pulse after badges
          timeoutIds.push(setTimeout(() => setShowPulse(true), 1200))
        }
      }, 80)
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
          {/* eslint-enable crocova/no-hardcoded-text */}
          {/* Job Posting Card */}
          <motion.div
            variants={cardPulse}
            initial="initial"
            animate={showPulse ? "animate" : "initial"}
            className="relative rounded-xl border border-gray-200 bg-white px-8 py-5 shadow-lg"
          >
            {/* Icon */}
            <motion.div
              variants={item}
              className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100"
            >
              <BriefcaseIcon size="md" className="text-purple-600" />
            </motion.div>

            {/* Title with typing animation */}
            <motion.div variants={item} className="mb-3 text-center">
              <div className="h-6 min-w-[160px] text-lg font-semibold text-gray-900">
                {displayText}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="ml-0.5 inline-block h-5 w-0.5 bg-purple-600"
                />
              </div>
            </motion.div>

            {/* Badges - Demo content for animation */}
            {/* eslint-disable crocova/no-hardcoded-text */}
            <motion.div
              variants={container}
              initial="hidden"
              animate={showBadges ? "show" : "hidden"}
              className="flex flex-wrap justify-center gap-2"
            >
              {/* Location badge */}
              <motion.div
                variants={badgePop}
                className="flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1"
              >
                <BuildingIcon size="xs" className="text-blue-500" />
                <span className="text-xs font-medium text-blue-700">San Francisco</span>
              </motion.div>

              {/* Remote badge */}
              <motion.div
                variants={badgePop}
                className="flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1"
              >
                <span className="text-xs font-medium text-green-700">Remote</span>
              </motion.div>

              {/* Department badge */}
              <motion.div
                variants={badgePop}
                className="flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1"
              >
                <span className="text-xs font-medium text-purple-700">Engineering</span>
              </motion.div>
            </motion.div>
            {/* eslint-enable crocova/no-hardcoded-text */}
          </motion.div>
        </motion.div>
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("jobPostings.help.slides.welcome.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("jobPostings.help.slides.welcome.description")}</p>
      </motion.div>
    </div>
  )
}
