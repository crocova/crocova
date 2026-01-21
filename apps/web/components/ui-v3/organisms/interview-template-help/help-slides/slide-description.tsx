"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CalendarIcon } from "../../../atoms/icons"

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

// Chip pop animation
const chipPop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

export function SlideDescription() {
  const t = useTranslations()
  const [displayText, setDisplayText] = useState("")
  const [showVariable, setShowVariable] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const fullText = "Hello {{candidateName}},"

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []
    let typingInterval: NodeJS.Timeout | null = null

    const runAnimation = () => {
      // Reset
      setDisplayText("")
      setShowVariable(false)
      setShowPreview(false)

      // Clear previous timers
      if (typingInterval) clearInterval(typingInterval)
      timeoutIds.forEach(clearTimeout)
      timeoutIds.length = 0

      // Typing animation
      let i = 0
      timeoutIds.push(
        setTimeout(() => {
          typingInterval = setInterval(() => {
            setDisplayText(fullText.slice(0, i + 1))
            i++
            if (i >= fullText.length) {
              if (typingInterval) clearInterval(typingInterval)
              typingInterval = null
              // Show variable highlight
              timeoutIds.push(setTimeout(() => setShowVariable(true), 300))
              // Show preview
              timeoutIds.push(setTimeout(() => setShowPreview(true), 1000))
            }
          }, 60)
        }, 500)
      )
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      if (typingInterval) clearInterval(typingInterval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  // Render the text with variable highlighting
  const renderText = () => {
    if (!showVariable) {
      return (
        <span>
          {displayText}
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            className="inline-block h-3 w-0.5 bg-purple-600"
          />
        </span>
      )
    }

    const parts = displayText.split(/({{candidateName}})/)
    return parts.map((part, index) => {
      if (part === "{{candidateName}}") {
        return (
          /* eslint-disable crocova/no-hardcoded-text */
          <motion.span
            key={`part-${index}`}
            variants={chipPop}
            initial="hidden"
            animate="show"
            className="inline-flex items-center rounded bg-purple-100 px-1 py-0.5 text-purple-700"
          >
            {part}
          </motion.span>
          /* eslint-enable crocova/no-hardcoded-text */
        )
      }
      return <span key={`part-${index}`}>{part}</span>
    })
  }

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-amber-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex w-full max-w-md gap-3"
        >
          {/* Editor */}
          <motion.div
            variants={item}
            className="flex-1 rounded-xl border border-gray-200 bg-white shadow-sm"
          >
            {/* Toolbar */}
            <div className="flex items-center gap-1 border-b border-gray-100 px-3 py-2">
              <div className="h-4 w-4 rounded bg-gray-200" />
              <div className="h-4 w-4 rounded bg-gray-200" />
              <div className="mx-1 h-4 w-px bg-gray-200" />
              <div className="h-4 w-4 rounded bg-gray-200" />
              <div className="h-4 w-4 rounded bg-gray-200" />
            </div>

            {/* Content */}
            <div className="p-3">
              <div className="text-xs text-gray-800">{renderText()}</div>
              <div className="mt-2 space-y-1">
                <div className="h-2 w-full rounded bg-gray-100" />
                <div className="h-2 w-3/4 rounded bg-gray-100" />
              </div>

              {/* Variable hint */}
              {showVariable && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 flex items-center gap-1.5 text-[10px] text-gray-400"
                >
                  <span>Available:</span>
                  <span className="rounded bg-purple-50 px-1.5 py-0.5 text-purple-600">
                    {"{{interviewerNames}}"}
                  </span>
                  <span className="rounded bg-blue-50 px-1.5 py-0.5 text-blue-600">
                    {"{{jobTitle}}"}
                  </span>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Calendar Preview */}
          <AnimatePresence>
            {showPreview && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="w-36 rounded-xl border border-cyan-200 bg-cyan-50 p-3"
              >
                <div className="mb-2 flex items-center gap-1.5">
                  <CalendarIcon size="xs" className="text-cyan-600" />
                  <span className="text-[10px] font-medium text-cyan-700">Calendar Invite</span>
                </div>
                <div className="space-y-1.5">
                  <div className="text-[10px] text-cyan-800">
                    Hello <span className="font-medium text-cyan-900">John Smith</span>,
                  </div>
                  <div className="h-1.5 w-full rounded bg-cyan-100" />
                  <div className="h-1.5 w-3/4 rounded bg-cyan-100" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
          {t("interviewTemplates.help.slides.description.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("interviewTemplates.help.slides.description.description")}
        </p>
      </motion.div>
    </div>
  )
}
