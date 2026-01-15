"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { LayersIcon, RefreshIcon } from "../../../atoms/icons"

// Card animation
const cardVariants: Variants = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
}

const questionVariants: Variants = {
  hidden: { x: -10, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
}

// Demo questions - not user-facing content
/* eslint-disable crocova/no-hardcoded-text */
const DEMO_QUESTIONS = [
  { id: "q1", label: "Years of experience?" },
  { id: "q2", label: "Available start date?" },
  { id: "q3", label: "Salary expectation?" },
]
/* eslint-enable crocova/no-hardcoded-text */

export function SlideImportReuse() {
  const t = useTranslations()
  const [showCard, setShowCard] = useState(false)
  const [visibleQuestions, setVisibleQuestions] = useState<string[]>([])
  const [showBadge, setShowBadge] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setShowCard(false)
      setVisibleQuestions([])
      setShowBadge(false)

      // Show group card
      timeoutIds.push(setTimeout(() => setShowCard(true), 400))

      // Show questions one by one
      DEMO_QUESTIONS.forEach((q, index) => {
        timeoutIds.push(
          setTimeout(
            () => {
              setVisibleQuestions((prev) => [...prev, q.id])
            },
            800 + index * 400
          )
        )
      })

      // Show auto-update badge
      timeoutIds.push(setTimeout(() => setShowBadge(true), 2200))
    }

    runAnimation()
    const interval = setInterval(runAnimation, 5500)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <div className="flex w-full max-w-sm flex-col">
          <AnimatePresence>
            {showCard && (
              <motion.div
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                className="rounded-lg border-2 border-dashed border-purple-200 bg-purple-50/50 p-3"
              >
                {/* Header */}
                <div className="mb-2 flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-100 text-purple-600">
                    <LayersIcon size="xs" />
                  </div>
                  {/* eslint-disable-next-line crocova/no-hardcoded-text */}
                  <span className="text-xs font-medium text-purple-900">Interview Questions</span>
                  {showBadge && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
                      className="ml-auto flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[9px] font-medium text-purple-700"
                    >
                      <RefreshIcon size="xs" />
                      {t("jobPostings.help.customFields.slides.importReuse.autoUpdate")}
                    </motion.div>
                  )}
                </div>

                {/* Questions */}
                <div className="space-y-1.5">
                  {DEMO_QUESTIONS.filter((q) => visibleQuestions.includes(q.id)).map((q) => (
                    <motion.div
                      key={q.id}
                      variants={questionVariants}
                      initial="hidden"
                      animate="visible"
                      className="flex items-center gap-2 rounded border border-purple-100 bg-white px-2 py-1.5"
                    >
                      <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                      <span className="text-[10px] text-gray-600">{q.label}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
          {t("jobPostings.help.customFields.slides.importReuse.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobPostings.help.customFields.slides.importReuse.description")}
        </p>
      </motion.div>
    </div>
  )
}
