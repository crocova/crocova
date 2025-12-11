"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"

// Slide in animation
const slideIn: Variants = {
  hidden: { x: -20, opacity: 0 },
  show: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
}

// Preview fade animation
const previewFade: Variants = {
  hidden: { opacity: 0, x: 20 },
  show: {
    opacity: 1,
    x: 0,
    transition: { type: "spring", stiffness: 300, damping: 25, delay: 0.3 },
  },
}

export function SlidePreview() {
  const t = useTranslations()
  const [showPreview, setShowPreview] = useState(false)
  const [dividerPulse, setDividerPulse] = useState(false)
  const [dividerPosition, setDividerPosition] = useState(50)
  const [showGmailContent, setShowGmailContent] = useState(false)
  const [showButtons, setShowButtons] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setShowPreview(false)
      setDividerPulse(false)
      setDividerPosition(50)
      setShowGmailContent(false)
      setShowButtons(false)

      // Show preview pane
      timeoutIds.push(setTimeout(() => setShowPreview(true), 500))

      // Pulse divider
      timeoutIds.push(setTimeout(() => setDividerPulse(true), 1200))

      // Move divider
      timeoutIds.push(
        setTimeout(() => {
          setDividerPulse(false)
          setDividerPosition(40)
        }, 1800)
      )

      timeoutIds.push(setTimeout(() => setDividerPosition(55), 2400))

      // Show Gmail content
      timeoutIds.push(setTimeout(() => setShowGmailContent(true), 1000))

      // Show buttons
      timeoutIds.push(setTimeout(() => setShowButtons(true), 3000))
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
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-cyan-50/30 p-4">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <div className="flex h-full w-full max-w-md items-stretch overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          {/* Form Panel */}
          <motion.div
            variants={slideIn}
            initial="hidden"
            animate="show"
            style={{ width: `${dividerPosition}%` }}
            className="flex flex-col border-r border-gray-100 transition-all duration-300"
          >
            {/* Form header */}
            <div className="border-b border-gray-100 px-2 py-1.5">
              <span className="text-[10px] font-medium text-gray-400">Form</span>
            </div>

            {/* Form fields */}
            <div className="flex-1 space-y-2 p-2">
              <div className="rounded border border-gray-200 bg-gray-50 p-1.5">
                <div className="text-[8px] text-gray-400">Subject</div>
                <div className="text-[10px] text-gray-700">Welcome to Acme Corp!</div>
              </div>
              <div className="rounded border border-gray-200 bg-gray-50 p-1.5">
                <div className="text-[8px] text-gray-400">Body</div>
                <div className="space-y-0.5">
                  <div className="h-1.5 w-full rounded bg-gray-200" />
                  <div className="h-1.5 w-3/4 rounded bg-gray-200" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Divider */}
          <motion.div
            animate={
              dividerPulse
                ? {
                    backgroundColor: ["#e5e7eb", "#a855f7", "#e5e7eb"],
                    boxShadow: [
                      "0 0 0 0 rgba(168, 85, 247, 0)",
                      "0 0 0 4px rgba(168, 85, 247, 0.3)",
                      "0 0 0 0 rgba(168, 85, 247, 0)",
                    ],
                  }
                : {}
            }
            transition={{ duration: 1, repeat: dividerPulse ? Infinity : 0 }}
            className="relative w-1 cursor-col-resize bg-gray-200"
          >
            <div className="absolute top-1/2 left-1/2 h-6 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gray-300" />
          </motion.div>

          {/* Preview Panel */}
          <motion.div
            variants={previewFade}
            initial="hidden"
            animate={showPreview ? "show" : "hidden"}
            style={{ width: `${100 - dividerPosition}%` }}
            className="flex flex-col transition-all duration-300"
          >
            {/* Preview header */}
            <div className="border-b border-gray-100 px-2 py-1.5">
              <span className="text-[10px] font-medium text-gray-400">Preview</span>
            </div>

            {/* Gmail-style preview */}
            <div className="flex-1 overflow-hidden bg-gray-50 p-1.5">
              {showGmailContent && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full rounded border border-gray-200 bg-white"
                >
                  {/* Gmail header */}
                  <div className="flex items-center gap-1.5 border-b border-gray-100 px-2 py-1">
                    <div className="h-4 w-4 rounded-full bg-purple-200" />
                    <div>
                      <div className="text-[8px] font-medium text-gray-800">Acme Corp</div>
                      <div className="text-[7px] text-gray-400">to me</div>
                    </div>
                  </div>

                  {/* Email content */}
                  <div className="p-2">
                    <div className="mb-1 text-[9px] font-medium text-gray-800">
                      Welcome to Acme Corp!
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-[8px] text-gray-600">Dear John Smith,</div>
                      <div className="h-1 w-full rounded bg-gray-100" />
                      <div className="h-1 w-3/4 rounded bg-gray-100" />
                    </div>
                  </div>

                  {/* Action buttons */}
                  {showButtons && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex gap-1 border-t border-gray-100 px-2 py-1"
                    >
                      <div className="rounded border border-gray-200 px-1.5 py-0.5 text-[7px] text-gray-500">
                        Reply
                      </div>
                      <div className="rounded border border-gray-200 px-1.5 py-0.5 text-[7px] text-gray-500">
                        Forward
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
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
          {t("emailTemplates.help.slides.preview.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("emailTemplates.help.slides.preview.description")}
        </p>
      </motion.div>
    </div>
  )
}
