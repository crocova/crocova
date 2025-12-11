"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BuildingIcon, ClockIcon, JourneyIcon, SearchIcon, UsersIcon } from "../../../atoms/icons"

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
  hidden: { opacity: 0, x: -10 },
  show: {
    opacity: 1,
    x: 0,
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

export function SlideVariables() {
  const t = useTranslations()
  const [searchText, setSearchText] = useState("")
  const [highlightedVar, setHighlightedVar] = useState(false)
  const [flyingChip, setFlyingChip] = useState(false)
  const [landedChip, setLandedChip] = useState(false)
  const [showPreviewValue, setShowPreviewValue] = useState(false)

  useEffect(() => {
    let outerTimeout: NodeJS.Timeout | null = null
    let typingInterval: NodeJS.Timeout | null = null
    const innerTimeouts: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setSearchText("")
      setHighlightedVar(false)
      setFlyingChip(false)
      setLandedChip(false)
      setShowPreviewValue(false)

      // Clear previous timers
      if (typingInterval) clearInterval(typingInterval)
      innerTimeouts.forEach(clearTimeout)
      innerTimeouts.length = 0

      // Type search text
      const searchWord = "applicant"
      let i = 0
      outerTimeout = setTimeout(() => {
        typingInterval = setInterval(() => {
          setSearchText(searchWord.slice(0, i + 1))
          i++
          if (i >= searchWord.length) {
            if (typingInterval) clearInterval(typingInterval)
            typingInterval = null
            // Highlight variable
            innerTimeouts.push(setTimeout(() => setHighlightedVar(true), 400))
            // Fly chip to editor
            innerTimeouts.push(setTimeout(() => setFlyingChip(true), 1000))
            // Land chip in editor
            innerTimeouts.push(
              setTimeout(() => {
                setFlyingChip(false)
                setLandedChip(true)
              }, 1800)
            )
            // Show preview value
            innerTimeouts.push(setTimeout(() => setShowPreviewValue(true), 2400))
          }
        }, 100)
      }, 800)
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      if (outerTimeout) clearTimeout(outerTimeout)
      if (typingInterval) clearInterval(typingInterval)
      innerTimeouts.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-blue-50/30 p-4">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <div className="flex w-full max-w-md items-stretch gap-3">
          {/* Variable Palette */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="flex w-32 flex-col rounded-lg border border-gray-200 bg-white shadow-sm"
          >
            {/* Search */}
            <div className="border-b border-gray-100 px-2 py-1.5">
              <div className="flex items-center gap-1 rounded bg-gray-50 px-1.5 py-1">
                <SearchIcon size="xs" className="text-gray-400" />
                <span className="text-[10px] text-gray-500">
                  {searchText || "Search..."}
                  {searchText.length < 9 && (
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="inline-block h-2 w-0.5 bg-gray-400"
                    />
                  )}
                </span>
              </div>
            </div>

            {/* Categories */}
            <div className="flex-1 space-y-1 p-1.5">
              {/* Applicant category */}
              <motion.div variants={item}>
                <div className="flex items-center gap-1 px-1 py-0.5">
                  <UsersIcon size="xs" className="text-blue-500" />
                  <span className="text-[9px] font-medium text-gray-500">Applicant</span>
                </div>
                <motion.div
                  animate={
                    highlightedVar
                      ? {
                          backgroundColor: ["#eff6ff", "#dbeafe", "#eff6ff"],
                          scale: [1, 1.02, 1],
                        }
                      : {}
                  }
                  transition={{ duration: 0.6 }}
                  className="relative mt-0.5 ml-3 flex items-center justify-between rounded px-1 py-0.5"
                >
                  <span className="text-[9px] text-gray-600">applicantName</span>
                  {/* Flying chip source */}
                  <AnimatePresence>
                    {flyingChip && (
                      <motion.div
                        initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                        animate={{
                          x: [0, 40, 140],
                          y: [0, -30, 20],
                          scale: [1, 1.2, 1],
                        }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, ease: "easeInOut" }}
                        className="absolute right-0 z-10 rounded bg-purple-100 px-1.5 py-0.5 text-[9px] font-medium text-purple-700 shadow-lg"
                      >
                        {"{{applicantName}}"}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>

              {/* Journey category */}
              <motion.div variants={item}>
                <div className="flex items-center gap-1 px-1 py-0.5">
                  <JourneyIcon size="xs" className="text-purple-500" />
                  <span className="text-[9px] font-medium text-gray-500">Journey</span>
                </div>
              </motion.div>

              {/* Organization category */}
              <motion.div variants={item}>
                <div className="flex items-center gap-1 px-1 py-0.5">
                  <BuildingIcon size="xs" className="text-green-500" />
                  <span className="text-[9px] font-medium text-gray-500">Organization</span>
                </div>
              </motion.div>

              {/* System category */}
              <motion.div variants={item}>
                <div className="flex items-center gap-1 px-1 py-0.5">
                  <ClockIcon size="xs" className="text-amber-500" />
                  <span className="text-[9px] font-medium text-gray-500">System</span>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Editor + Preview */}
          <div className="flex flex-1 flex-col gap-2">
            {/* Editor */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="flex-1 rounded-lg border border-gray-200 bg-white p-2 shadow-sm"
            >
              <div className="mb-1 text-[9px] font-medium text-gray-400">Email Body</div>
              <div className="space-y-1 text-[10px] text-gray-600">
                <div>Dear</div>
                <div className="flex items-center gap-1">
                  {landedChip ? (
                    <motion.span
                      variants={chipPop}
                      initial="hidden"
                      animate="show"
                      className="inline-flex items-center rounded bg-purple-100 px-1.5 py-0.5 text-[9px] font-medium text-purple-700"
                    >
                      {"{{applicantName}}"}
                    </motion.span>
                  ) : (
                    <span className="text-gray-300">_______</span>
                  )}
                  ,
                </div>
                <div className="h-1.5 w-3/4 rounded bg-gray-100" />
                <div className="h-1.5 w-full rounded bg-gray-100" />
              </div>
            </motion.div>

            {/* Preview */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-lg border border-cyan-200 bg-cyan-50 p-2"
            >
              <div className="mb-1 text-[9px] font-medium text-cyan-600">Preview</div>
              <div className="space-y-0.5 text-[10px] text-cyan-800">
                <div>Dear</div>
                <AnimatePresence>
                  {showPreviewValue ? (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-1"
                    >
                      <span className="font-medium text-cyan-900">John Smith</span>,
                    </motion.div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <span className="text-cyan-400">_______</span>,
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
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
          {t("emailTemplates.help.slides.variables.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("emailTemplates.help.slides.variables.description")}
        </p>
      </motion.div>
    </div>
  )
}
