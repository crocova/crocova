"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { PlusIcon } from "../../../atoms/icons"

// Card animation
const cardVariants: Variants = {
  hidden: { scale: 0, opacity: 0, y: 20 },
  visible: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
}

export function SlideCustomQuestions() {
  const t = useTranslations()
  const [showCard, setShowCard] = useState(false)
  const [typedText, setTypedText] = useState("")

  const fullText = t("jobPostings.help.customFields.slides.customQuestions.demoQuestion")

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setShowCard(false)
      setTypedText("")

      // Show card after button pulse
      timeoutIds.push(setTimeout(() => setShowCard(true), 800))

      // Type out the label
      timeoutIds.push(
        setTimeout(() => {
          let charIndex = 0
          const typeInterval = setInterval(() => {
            charIndex++
            setTypedText(fullText.slice(0, charIndex))
            if (charIndex >= fullText.length) {
              clearInterval(typeInterval)
            }
          }, 60)
          timeoutIds.push(typeInterval as unknown as NodeJS.Timeout)
        }, 1200)
      )
    }

    runAnimation()
    const interval = setInterval(runAnimation, 5000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [fullText])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <div className="flex w-full max-w-sm flex-col gap-3">
          {/* Header with Add button */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              {t("jobPostings.help.customFields.slides.customQuestions.demoLabel")}
            </span>
            <motion.div
              animate={{
                scale: showCard ? 1 : [1, 1.15, 1],
              }}
              transition={{ duration: 0.8, repeat: showCard ? 0 : Infinity }}
              className="flex items-center gap-1 rounded-md bg-purple-100 px-2 py-1 text-[10px] font-medium text-purple-700"
            >
              <PlusIcon size="xs" />
              {t("jobPostings.help.customFields.slides.customQuestions.demoAddField")}
            </motion.div>
          </div>

          {/* Custom field card appearing */}
          <AnimatePresence>
            {showCard && (
              <motion.div
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                className="rounded-lg border border-purple-200 bg-white p-3 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded bg-purple-100 text-purple-600">
                    <span className="text-[10px] font-bold">Aa</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-medium text-gray-700">
                        {typedText}
                        <motion.span
                          animate={{ opacity: [1, 0] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                          className="ml-0.5 inline-block h-3 w-0.5 bg-purple-500"
                        />
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-400">
                      {t("jobPostings.help.customFields.slides.customQuestions.demoFieldType")}
                    </span>
                  </div>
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
          {t("jobPostings.help.customFields.slides.customQuestions.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobPostings.help.customFields.slides.customQuestions.description")}
        </p>
      </motion.div>
    </div>
  )
}
