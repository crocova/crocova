"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CheckIcon } from "../../../atoms/icons"

// Check animation
const checkVariants: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

export function SlidePlaceholders() {
  const t = useTranslations()
  const [phase, setPhase] = useState<"empty" | "placeholder" | "typing" | "done">("empty")
  const [placeholderText, setPlaceholderText] = useState("")
  const [userInput, setUserInput] = useState("")

  const placeholder = t("jobQuestions.help.slides.placeholders.examplePlaceholder")
  const userAnswer = "3"

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setPhase("empty")
      setPlaceholderText("")
      setUserInput("")

      // Start typing placeholder
      timeoutIds.push(
        setTimeout(() => {
          setPhase("placeholder")
          let charIndex = 0
          const typeInterval = setInterval(() => {
            charIndex++
            setPlaceholderText(placeholder.slice(0, charIndex))
            if (charIndex >= placeholder.length) {
              clearInterval(typeInterval)
            }
          }, 80)
          timeoutIds.push(typeInterval as unknown as NodeJS.Timeout)
        }, 600)
      )

      // Switch to user typing
      timeoutIds.push(
        setTimeout(() => {
          setPhase("typing")
          setPlaceholderText("")
          let charIndex = 0
          const typeInterval = setInterval(() => {
            charIndex++
            setUserInput(userAnswer.slice(0, charIndex))
            if (charIndex >= userAnswer.length) {
              clearInterval(typeInterval)
            }
          }, 150)
          timeoutIds.push(typeInterval as unknown as NodeJS.Timeout)
        }, 2500)
      )

      // Show done
      timeoutIds.push(
        setTimeout(() => {
          setPhase("done")
        }, 3200)
      )
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [placeholder])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <div className="w-full max-w-xs">
          {/* Input field simulation */}
          <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
            {/* Label */}
            <span className="mb-1.5 block text-xs font-medium text-gray-700">
              {t("jobQuestions.help.slides.placeholders.exampleLabel")}
            </span>

            {/* Input */}
            <div className="relative">
              <div className="flex h-9 items-center rounded border border-gray-200 bg-gray-50 px-3">
                {phase === "empty" && <span className="text-sm text-gray-300">|</span>}

                {phase === "placeholder" && (
                  <span className="text-sm text-gray-400">
                    {placeholderText}
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="ml-0.5 inline-block h-4 w-0.5 bg-gray-400"
                    />
                  </span>
                )}

                {(phase === "typing" || phase === "done") && (
                  <span className="text-sm text-gray-800">
                    {userInput}
                    {phase === "typing" && (
                      <motion.span
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                        className="ml-0.5 inline-block h-4 w-0.5 bg-purple-500"
                      />
                    )}
                  </span>
                )}
              </div>

              {/* Checkmark */}
              <AnimatePresence>
                {phase === "done" && (
                  <motion.div
                    variants={checkVariants}
                    initial="hidden"
                    animate="visible"
                    className="absolute top-1/2 right-2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-green-500"
                  >
                    <CheckIcon size="xs" className="text-white" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Helper text */}
            <p className="mt-1.5 text-[10px] text-gray-400">
              {phase === "placeholder" || phase === "empty"
                ? t("jobQuestions.help.slides.placeholders.helperPlaceholder")
                : t("jobQuestions.help.slides.placeholders.helperAnswer")}
            </p>
          </div>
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
          {t("jobQuestions.help.slides.placeholders.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobQuestions.help.slides.placeholders.description")}
        </p>
      </motion.div>
    </div>
  )
}
