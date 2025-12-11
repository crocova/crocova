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

// Divider animation
const dividerAnim: Variants = {
  hidden: { scaleY: 0, opacity: 0 },
  show: {
    scaleY: 1,
    opacity: 1,
    transition: { duration: 0.3 },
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
  const [typedTitle, setTypedTitle] = useState("")
  const [showPreview, setShowPreview] = useState(false)
  const [layoutMode, setLayoutMode] = useState<"classic" | "modern">("classic")
  const fullTitle = "Product Manager"

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []
    const intervalIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setTypedTitle("")
      setShowPreview(false)
      setLayoutMode("classic")

      // Show preview pane
      timeoutIds.push(setTimeout(() => setShowPreview(true), 500))

      // Type the title
      let i = 0
      timeoutIds.push(
        setTimeout(() => {
          const typingInterval = setInterval(() => {
            setTypedTitle(fullTitle.slice(0, i + 1))
            i++
            if (i >= fullTitle.length) {
              clearInterval(typingInterval)
              // Toggle layout after typing
              timeoutIds.push(setTimeout(() => setLayoutMode("modern"), 1500))
              timeoutIds.push(setTimeout(() => setLayoutMode("classic"), 3000))
            }
          }, 100)
          intervalIds.push(typingInterval)
        }, 1000)
      )
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
      intervalIds.forEach(clearInterval)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-blue-50/30 p-4">
        <div className="flex h-full w-full max-w-md items-stretch gap-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          {/* Form Panel - Demo content for animation */}
          {/* eslint-disable crocova/no-hardcoded-text */}
          <motion.div
            variants={slideIn}
            initial="hidden"
            animate="show"
            className="flex w-1/2 flex-col gap-2 border-r border-gray-100 p-3"
          >
            {/* Form header */}
            <div className="mb-1 text-xs font-medium text-gray-400">Form</div>

            {/* Title field */}
            <div className="rounded border border-gray-200 bg-gray-50 px-2 py-1.5">
              <div className="text-[10px] text-gray-400">Title</div>
              <div className="flex items-center text-xs font-medium text-gray-800">
                {typedTitle || <span className="text-gray-300">Job title...</span>}
                {typedTitle.length < fullTitle.length && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="ml-0.5 inline-block h-3 w-0.5 bg-purple-600"
                  />
                )}
              </div>
            </div>

            {/* Layout toggle */}
            <div className="mt-auto flex items-center gap-1">
              <div className="text-[10px] text-gray-400">Layout:</div>
              <motion.div
                animate={{
                  backgroundColor: layoutMode === "classic" ? "#f3e8ff" : "#e0e7ff",
                }}
                className="rounded px-1.5 py-0.5 text-[10px] font-medium"
              >
                {layoutMode === "classic" ? "Classic" : "Modern"}
              </motion.div>
            </div>
          </motion.div>
          {/* eslint-enable crocova/no-hardcoded-text */}

          {/* Divider */}
          <motion.div
            variants={dividerAnim}
            initial="hidden"
            animate={showPreview ? "show" : "hidden"}
            className="w-0.5 origin-top bg-gray-200"
          />

          {/* Preview Panel */}
          <motion.div
            variants={previewFade}
            initial="hidden"
            animate={showPreview ? "show" : "hidden"}
            className="flex w-1/2 flex-col p-3"
          >
            {/* Preview header */}
            <div className="mb-1 text-xs font-medium text-gray-400">Preview</div>

            {/* Preview content */}
            <motion.div
              animate={{
                borderRadius: layoutMode === "classic" ? "8px" : "4px",
              }}
              className="flex-1 overflow-hidden rounded-lg border border-gray-100 bg-gray-50 p-2"
            >
              {layoutMode === "classic" ? (
                // Classic layout preview
                <div className="flex flex-col items-center gap-1.5">
                  <div className="h-6 w-6 rounded-full bg-purple-200" />
                  <div className="text-[10px] font-semibold text-gray-700">
                    {typedTitle || "Job Title"}
                  </div>
                  <div className="h-1 w-16 rounded bg-gray-200" />
                  <div className="h-1 w-12 rounded bg-gray-200" />
                </div>
              ) : (
                // Modern layout preview
                <div className="flex gap-2">
                  <div className="w-1/3 space-y-1 border-r border-gray-200 pr-2">
                    <div className="h-4 w-4 rounded bg-purple-200" />
                    <div className="h-1 w-full rounded bg-gray-200" />
                    <div className="h-1 w-3/4 rounded bg-gray-200" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="text-[9px] font-semibold text-gray-700">
                      {typedTitle || "Job Title"}
                    </div>
                    <div className="flex gap-1">
                      <div className="h-3 w-8 rounded bg-blue-100" />
                      <div className="h-3 w-8 rounded bg-green-100" />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("jobPostings.help.slides.preview.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("jobPostings.help.slides.preview.description")}</p>
      </motion.div>
    </div>
  )
}
