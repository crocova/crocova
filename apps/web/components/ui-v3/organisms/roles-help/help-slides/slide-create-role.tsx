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
      delayChildren: 0.1,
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

// Color pop animation
const colorPop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

const COLORS = ["#6366F1", "#A855F7", "#EC4899", "#EF4444", "#22C55E", "#3B82F6"]
const FULL_TEXT = "Hiring Manager"

export function SlideCreateRole() {
  const t = useTranslations()
  const [displayText, setDisplayText] = useState("")
  const [showDescription, setShowDescription] = useState(false)
  const [showColors, setShowColors] = useState(false)
  const [activeColor, setActiveColor] = useState(-1)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []
    let typingInterval: NodeJS.Timeout | null = null

    const runAnimation = () => {
      setDisplayText("")
      setShowDescription(false)
      setShowColors(false)
      setActiveColor(-1)

      if (typingInterval) {
        clearInterval(typingInterval)
      }

      // Card fades in at 200ms (handled by container animation)
      // Start typing at 500ms
      timeoutIds.push(
        setTimeout(() => {
          let i = 0
          typingInterval = setInterval(() => {
            setDisplayText(FULL_TEXT.slice(0, i + 1))
            i++
            if (i >= FULL_TEXT.length) {
              if (typingInterval) clearInterval(typingInterval)
              typingInterval = null
            }
          }, 80)
        }, 500)
      )

      // Description fades in at 1800ms
      timeoutIds.push(setTimeout(() => setShowDescription(true), 1800))

      // Colors stagger in at 2500ms
      timeoutIds.push(setTimeout(() => setShowColors(true), 2500))

      // First color selected at 3200ms
      timeoutIds.push(setTimeout(() => setActiveColor(0), 3200))

      // Second color selected at 4000ms
      timeoutIds.push(setTimeout(() => setActiveColor(1), 4000))
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      if (typingInterval) clearInterval(typingInterval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      {/* eslint-disable crocova/no-hardcoded-text */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="w-56 rounded-xl border border-gray-200 bg-white p-4 shadow-lg"
        >
          {/* Name input */}
          <motion.div variants={item} className="mb-3">
            <div className="mb-1 text-[10px] font-medium text-gray-500">Role Name</div>
            <div className="flex h-7 items-center rounded-md border border-gray-200 bg-gray-50 px-2">
              <span className="text-xs text-gray-900">{displayText}</span>
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="ml-0.5 inline-block h-3.5 w-0.5 bg-purple-600"
              />
            </div>
          </motion.div>

          {/* Description */}
          <motion.div
            variants={item}
            initial={{ opacity: 0 }}
            animate={{ opacity: showDescription ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            className="mb-3"
          >
            <div className="mb-1 text-[10px] font-medium text-gray-500">Description</div>
            <div className="h-5 rounded-md border border-gray-200 bg-gray-50 px-2">
              <div className="mt-1.5 h-1.5 w-3/4 rounded-sm bg-gray-200" />
            </div>
          </motion.div>

          {/* Color picker */}
          <motion.div
            variants={container}
            initial="hidden"
            animate={showColors ? "show" : "hidden"}
          >
            <div className="mb-1 text-[10px] font-medium text-gray-500">Color</div>
            <div className="flex gap-1.5">
              {COLORS.map((color, index) => (
                <motion.div
                  key={color}
                  variants={colorPop}
                  className="relative h-5 w-5 rounded-full border-2 transition-all"
                  style={{
                    backgroundColor: color,
                    borderColor: index === activeColor ? "#1f2937" : "transparent",
                  }}
                >
                  {index === activeColor && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <svg className="h-3 w-3 text-white" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M5 13l4 4L19 7"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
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
          {t("rolesManagement.help.slides.createRole.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("rolesManagement.help.slides.createRole.description")}
        </p>
      </motion.div>
    </div>
  )
}
