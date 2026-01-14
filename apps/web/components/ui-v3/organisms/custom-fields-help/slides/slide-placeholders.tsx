"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"

// Card animation
const cardVariants: Variants = {
  hidden: { scale: 0.95, opacity: 0, y: 10 },
  visible: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
}

export function SlidePlaceholders() {
  const t = useTranslations()
  const [showField, setShowField] = useState(false)
  const [typedPlaceholder, setTypedPlaceholder] = useState("")
  const [showCursor, setShowCursor] = useState(false)

  const placeholderText = t("jobPostings.help.customFields.slides.placeholders.demoPlaceholder")

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setShowField(false)
      setTypedPlaceholder("")
      setShowCursor(false)

      // Show field
      timeoutIds.push(setTimeout(() => setShowField(true), 400))

      // Show cursor
      timeoutIds.push(setTimeout(() => setShowCursor(true), 800))

      // Type placeholder text
      timeoutIds.push(
        setTimeout(() => {
          let charIndex = 0
          const typeInterval = setInterval(() => {
            charIndex++
            setTypedPlaceholder(placeholderText.slice(0, charIndex))
            if (charIndex >= placeholderText.length) {
              clearInterval(typeInterval)
            }
          }, 50)
          timeoutIds.push(typeInterval as unknown as NodeJS.Timeout)
        }, 1000)
      )
    }

    runAnimation()
    const interval = setInterval(runAnimation, 5500)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [placeholderText])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-emerald-50/30 p-4">
        <div className="flex w-full max-w-sm flex-col gap-2">
          <AnimatePresence>
            {showField && (
              <motion.div
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-1.5"
              >
                {/* Label */}
                <span className="text-xs font-medium text-gray-700">
                  {t("jobPostings.help.customFields.slides.placeholders.demoQuestion")}
                </span>

                {/* Input field with typing placeholder */}
                <div className="relative">
                  <div className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 shadow-sm">
                    <div className="flex items-center">
                      <span className="text-sm text-gray-400">
                        {typedPlaceholder}
                        {showCursor && (
                          <motion.span
                            animate={{ opacity: [1, 0] }}
                            transition={{ duration: 0.5, repeat: Infinity }}
                            className="ml-0.5 inline-block h-4 w-0.5 bg-emerald-500"
                          />
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Placeholder label indicator */}
                  {typedPlaceholder.length > 10 && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute -top-1 right-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-medium text-emerald-700"
                    >
                      {t("jobPostings.help.customFields.slides.placeholders.placeholderLabel")}
                    </motion.div>
                  )}
                </div>

                {/* Helper text appearing */}
                {typedPlaceholder.length === placeholderText.length && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-[10px] text-gray-400"
                  >
                    {t("jobPostings.help.customFields.slides.placeholders.helperText")}
                  </motion.p>
                )}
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
          {t("jobPostings.help.customFields.slides.placeholders.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobPostings.help.customFields.slides.placeholders.description")}
        </p>
      </motion.div>
    </div>
  )
}
