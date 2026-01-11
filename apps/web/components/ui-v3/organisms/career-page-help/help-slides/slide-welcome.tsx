"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"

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

// Section label animation
const sectionPop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

export function SlideWelcome() {
  const t = useTranslations()
  const [displayText, setDisplayText] = useState("")
  const [showSections, setShowSections] = useState(false)
  const [showPulse, setShowPulse] = useState(false)
  const fullText = "Join Our Team"

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []
    let typingInterval: NodeJS.Timeout | null = null

    const runAnimation = () => {
      // Reset
      setDisplayText("")
      setShowSections(false)
      setShowPulse(false)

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
          // Show sections after typing
          timeoutIds.push(setTimeout(() => setShowSections(true), 300))
          // Start pulse after sections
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
      {/* eslint-disable crocova/no-hardcoded-text */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center"
        >
          {/* Career Page Card */}
          <motion.div
            variants={cardPulse}
            initial="initial"
            animate={showPulse ? "animate" : "initial"}
            className="relative rounded-xl border border-gray-200 bg-white px-8 py-5 shadow-lg"
          >
            {/* Mini browser header */}
            <motion.div variants={item} className="mb-3 flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-red-400" />
              <div className="h-2 w-2 rounded-full bg-yellow-400" />
              <div className="h-2 w-2 rounded-full bg-green-400" />
              <div className="ml-2 h-3 w-24 rounded-sm bg-gray-100" />
            </motion.div>

            {/* Headline with typing animation */}
            <motion.div variants={item} className="mb-3 text-center">
              <div className="h-6 min-w-[140px] text-lg font-semibold text-gray-900">
                {displayText}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="ml-0.5 inline-block h-5 w-0.5 bg-purple-600"
                />
              </div>
            </motion.div>

            {/* Section labels */}
            <motion.div
              variants={container}
              initial="hidden"
              animate={showSections ? "show" : "hidden"}
              className="flex flex-wrap justify-center gap-2"
            >
              <motion.div
                variants={sectionPop}
                className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700"
              >
                Hero
              </motion.div>
              <motion.div
                variants={sectionPop}
                className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700"
              >
                About
              </motion.div>
              <motion.div
                variants={sectionPop}
                className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700"
              >
                Perks
              </motion.div>
              <motion.div
                variants={sectionPop}
                className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700"
              >
                Jobs
              </motion.div>
            </motion.div>
          </motion.div>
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
          {t("careerPage.help.slides.welcome.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("careerPage.help.slides.welcome.description")}</p>
      </motion.div>
    </div>
  )
}
