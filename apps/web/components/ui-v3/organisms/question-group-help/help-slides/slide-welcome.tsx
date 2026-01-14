"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { LayersIcon } from "../../../atoms/icons"

// Card animation
const cardVariants: Variants = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
}

// Question item animation
const questionVariants: Variants = {
  hidden: { x: -20, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
}

export function SlideWelcome() {
  const t = useTranslations()
  const [showCard, setShowCard] = useState(false)
  const [visibleQuestions, setVisibleQuestions] = useState(0)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setShowCard(false)
      setVisibleQuestions(0)

      // Show card
      timeoutIds.push(setTimeout(() => setShowCard(true), 400))

      // Show questions one by one with stagger
      timeoutIds.push(setTimeout(() => setVisibleQuestions(1), 1000))
      timeoutIds.push(setTimeout(() => setVisibleQuestions(2), 1400))
      timeoutIds.push(setTimeout(() => setVisibleQuestions(3), 1800))
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  const questions = [
    { label: t("jobQuestions.help.slides.welcome.demoQ1"), type: t("jobQuestions.types.text") },
    { label: t("jobQuestions.help.slides.welcome.demoQ2"), type: t("jobQuestions.types.textarea") },
    { label: t("jobQuestions.help.slides.welcome.demoQ3"), type: t("jobQuestions.types.radio") },
  ]

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <AnimatePresence>
          {showCard && (
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="w-full max-w-xs rounded-lg border border-gray-200 bg-white shadow-sm"
            >
              {/* Card Header */}
              <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-100">
                  <LayersIcon size="xs" className="text-purple-600" />
                </div>
                <span className="text-sm font-medium text-gray-800">
                  {t("jobQuestions.help.slides.welcome.demoGroupName")}
                </span>
              </div>

              {/* Questions List */}
              <div className="space-y-1 p-2">
                {questions.map((q, index) => (
                  <AnimatePresence key={`question-${q.label}`}>
                    {visibleQuestions > index && (
                      <motion.div
                        variants={questionVariants}
                        initial="hidden"
                        animate="visible"
                        className="flex items-center justify-between rounded bg-gray-50 px-2 py-1.5"
                      >
                        <span className="text-xs text-gray-700">{q.label}</span>
                        <span className="text-[10px] text-gray-400">{q.type}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("jobQuestions.help.slides.welcome.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobQuestions.help.slides.welcome.description")}
        </p>
      </motion.div>
    </div>
  )
}
