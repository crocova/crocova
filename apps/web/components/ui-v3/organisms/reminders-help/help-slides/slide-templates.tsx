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
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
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

export function SlideTemplates() {
  const t = useTranslations()
  const [displayText, setDisplayText] = useState("")
  const [showVariable, setShowVariable] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [showTransform, setShowTransform] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)

  const fullText = "Hi {{candidateName}},"

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []
    let typingInterval: NodeJS.Timeout | null = null

    const runAnimation = () => {
      // Reset
      setDisplayText("")
      setShowVariable(false)
      setShowPreview(false)
      setShowTransform(false)
      setShowTooltip(false)

      // Typing animation
      let i = 0
      typingInterval = setInterval(() => {
        setDisplayText(fullText.slice(0, i + 1))
        i++
        if (i >= fullText.length) {
          if (typingInterval) clearInterval(typingInterval)
          // Show variable highlight
          timeoutIds.push(setTimeout(() => setShowVariable(true), 300))
          // Show preview panel
          timeoutIds.push(setTimeout(() => setShowPreview(true), 600))
          // Transform variable to actual value
          timeoutIds.push(setTimeout(() => setShowTransform(true), 1200))
          // Show tooltip
          timeoutIds.push(setTimeout(() => setShowTooltip(true), 1800))
        }
      }, 50)
    }

    runAnimation()
    const interval = setInterval(runAnimation, 7000)

    return () => {
      clearInterval(interval)
      if (typingInterval) clearInterval(typingInterval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  // Parse text to highlight variable
  const renderEditorText = () => {
    if (!displayText) return null

    const variableMatch = displayText.match(/(\{\{candidateName\}\})/)
    if (variableMatch && showVariable) {
      const parts = displayText.split(variableMatch[0])
      return (
        <>
          {parts[0]}
          <motion.span
            initial={{ backgroundColor: "transparent" }}
            animate={{ backgroundColor: "rgb(243 232 255)" }}
            className="rounded px-0.5 text-purple-700"
          >
            {variableMatch[0]}
          </motion.span>
          {parts[1]}
        </>
      )
    }
    return displayText
  }

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      {/* eslint-disable crocova/no-hardcoded-text */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-cyan-50/30 p-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex w-full max-w-sm gap-3"
        >
          {/* Editor Panel */}
          <motion.div variants={item} className="relative flex-1">
            <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
              {/* Toolbar */}
              <div className="flex items-center gap-1 border-b border-gray-100 px-2 py-1.5">
                <div className="h-4 w-4 rounded bg-gray-100" />
                <div className="h-4 w-4 rounded bg-gray-100" />
                <div className="h-4 w-4 rounded bg-gray-100" />
                <div className="ml-auto text-[8px] text-gray-400">
                  {}
                  Type {"{{"}
                </div>
              </div>

              {/* Content */}
              <div className="min-h-[60px] px-3 py-2">
                <p className="text-[11px] leading-relaxed text-gray-700">
                  {renderEditorText()}
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="ml-0.5 inline-block h-3 w-0.5 bg-purple-600"
                  />
                </p>
                {/* Skeleton lines */}
                <div className="mt-2 space-y-1">
                  <div className="h-2 w-full rounded bg-gray-100" />
                  <div className="h-2 w-3/4 rounded bg-gray-100" />
                </div>
              </div>
            </div>

            {/* Variable tooltip */}
            {showTooltip && (
              <motion.div
                initial={{ opacity: 0, y: 5, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 400 }}
                className="absolute right-0 -bottom-8 left-0 mx-auto w-fit"
              >
                <div className="flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-1 shadow-sm">
                  <span className="rounded bg-purple-100 px-1 text-[8px] font-medium text-purple-700">
                    candidateName
                  </span>
                  <span className="rounded bg-blue-100 px-1 text-[8px] font-medium text-blue-700">
                    interviewDate
                  </span>
                  <span className="rounded bg-green-100 px-1 text-[8px] font-medium text-green-700">
                    jobTitle
                  </span>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Preview Panel */}
          {showPreview && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="flex-1"
            >
              <div className="rounded-lg border border-cyan-200 bg-cyan-50/50 shadow-sm">
                {/* Header */}
                <div className="border-b border-cyan-100 px-2 py-1.5">
                  {}
                  <span className="text-[9px] font-medium text-cyan-700">Preview</span>
                </div>

                {/* Content */}
                <div className="min-h-[60px] px-3 py-2">
                  <p className="text-[11px] leading-relaxed text-gray-700">
                    {}
                    Hi{" "}
                    {showTransform ? (
                      <motion.span
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 500 }}
                        className="font-medium text-cyan-700"
                      >
                        Sarah Chen
                      </motion.span>
                    ) : (
                      <span className="rounded bg-purple-100 px-0.5 text-purple-700">
                        {"{{candidateName}}"}
                      </span>
                    )}
                    ,
                  </p>
                  {/* Skeleton lines */}
                  <div className="mt-2 space-y-1">
                    <div className="h-2 w-full rounded bg-cyan-100" />
                    <div className="h-2 w-3/4 rounded bg-cyan-100" />
                  </div>
                </div>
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
          {t("reminders.help.slide4Title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("reminders.help.slide4Description")}</p>
      </motion.div>
    </div>
  )
}
