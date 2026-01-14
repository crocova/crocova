"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"

// Card animation with stagger
const cardVariants: Variants = {
  hidden: { scale: 0.8, opacity: 0, y: 15 },
  visible: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
}

// Question type definitions - demo content
/* eslint-disable crocova/no-hardcoded-text */
const QUESTION_TYPES = [
  {
    id: "short",
    icon: "Aa",
    label: "Short Text",
    color: "bg-blue-100 text-blue-600",
  },
  {
    id: "long",
    icon: "\u2261",
    label: "Long Text",
    color: "bg-green-100 text-green-600",
  },
  {
    id: "radio",
    icon: "\u25cb",
    label: "Single Choice",
    color: "bg-amber-100 text-amber-600",
  },
  {
    id: "dropdown",
    icon: "\u25bc",
    label: "Dropdown",
    color: "bg-purple-100 text-purple-600",
  },
]
/* eslint-enable crocova/no-hardcoded-text */

export function SlideQuestionTypes() {
  const t = useTranslations()
  const [visibleTypes, setVisibleTypes] = useState<string[]>([])

  useEffect(() => {
    let timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Clear any pending timeouts from previous cycle
      timeoutIds.forEach(clearTimeout)
      timeoutIds = []

      // Reset
      setVisibleTypes([])

      // Show types one by one
      QUESTION_TYPES.forEach((type, index) => {
        timeoutIds.push(
          setTimeout(
            () => {
              setVisibleTypes((prev) => [...prev, type.id])
            },
            400 + index * 300
          )
        )
      })
    }

    runAnimation()
    const interval = setInterval(runAnimation, 5000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-blue-50/30 p-4">
        <div className="grid w-full max-w-sm grid-cols-2 gap-2">
          <AnimatePresence>
            {QUESTION_TYPES.filter((type) => visibleTypes.includes(type.id)).map((type) => (
              <motion.div
                key={type.id}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm"
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded ${type.color} text-sm font-bold`}
                >
                  {type.icon}
                </div>
                <span className="text-xs font-medium text-gray-700">{type.label}</span>
              </motion.div>
            ))}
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
          {t("jobPostings.help.customFields.slides.questionTypes.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobPostings.help.customFields.slides.questionTypes.description")}
        </p>
      </motion.div>
    </div>
  )
}
