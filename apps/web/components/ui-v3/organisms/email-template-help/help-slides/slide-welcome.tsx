"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { EmailIcon } from "../../../atoms/icons"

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

// Variable chip pop animation
const chipPop: Variants = {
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
  const [showChips, setShowChips] = useState(false)
  const [showPulse, setShowPulse] = useState(false)
  const fullText = "Welcome to {{organizationName}}!"

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []
    let typingInterval: NodeJS.Timeout | null = null

    const runAnimation = () => {
      // Reset
      setDisplayText("")
      setShowChips(false)
      setShowPulse(false)

      // Typing animation
      let i = 0
      typingInterval = setInterval(() => {
        setDisplayText(fullText.slice(0, i + 1))
        i++
        if (i >= fullText.length) {
          if (typingInterval) clearInterval(typingInterval)
          // Show chips after typing
          timeoutIds.push(setTimeout(() => setShowChips(true), 300))
          // Start pulse after chips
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

  // Render the subject with variable highlighting
  const renderSubject = () => {
    const parts = displayText.split(/({{organizationName}})/)
    return parts.map((part, index) => {
      if (part === "{{organizationName}}") {
        return (
          <span
            key={`part-${index}`}
            className="inline-flex items-center rounded bg-purple-100 px-1.5 py-0.5 text-purple-700"
          >
            {part}
          </span>
        )
      }
      return <span key={`part-${index}`}>{part}</span>
    })
  }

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
          {/* Email Template Card */}
          <motion.div
            variants={cardPulse}
            initial="initial"
            animate={showPulse ? "animate" : "initial"}
            className="relative w-72 rounded-xl border border-gray-200 bg-white shadow-lg"
          >
            {/* Email Header */}
            <motion.div
              variants={item}
              className="flex items-center gap-3 border-b border-gray-100 px-4 py-3"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
                <EmailIcon size="sm" className="text-purple-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-medium text-gray-900">New Template</div>
                <div className="text-[10px] text-gray-500">Draft</div>
              </div>
            </motion.div>

            {/* Subject Line with typing animation */}
            <motion.div variants={item} className="border-b border-gray-100 px-4 py-2">
              <div className="text-[10px] text-gray-400">Subject</div>
              <div className="flex min-h-[20px] items-center text-xs font-medium text-gray-800">
                {renderSubject()}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="ml-0.5 inline-block h-4 w-0.5 bg-purple-600"
                />
              </div>
            </motion.div>

            {/* Email Body Preview */}
            <motion.div variants={item} className="px-4 py-3">
              <div className="space-y-1.5">
                <div className="h-2 w-3/4 rounded bg-gray-100" />
                <div className="h-2 w-full rounded bg-gray-100" />
                <div className="h-2 w-2/3 rounded bg-gray-100" />
              </div>

              {/* Variable Chips */}
              <motion.div
                variants={container}
                initial="hidden"
                animate={showChips ? "show" : "hidden"}
                className="mt-3 flex flex-wrap gap-1.5"
              >
                <motion.span
                  variants={chipPop}
                  className="inline-flex items-center rounded bg-purple-100 px-2 py-0.5 text-[10px] font-medium text-purple-700"
                >
                  {"{{applicantName}}"}
                </motion.span>
                <motion.span
                  variants={chipPop}
                  className="inline-flex items-center rounded bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-700"
                >
                  {"{{jobTitle}}"}
                </motion.span>
              </motion.div>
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
          {t("emailTemplates.help.slides.welcome.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("emailTemplates.help.slides.welcome.description")}
        </p>
      </motion.div>
    </div>
  )
}
