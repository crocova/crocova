"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CalendarIcon, ClockIcon, PlusIcon } from "../../../atoms/icons"

// Container animation
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
}

// Item animation
const item: Variants = {
  hidden: { opacity: 0, y: -10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

// Timing chip data
const TIMING_CHIPS = [
  { label: "24h", color: "amber", position: 15 },
  { label: "2h", color: "blue", position: 55 },
  { label: "1h", color: "green", position: 70 },
  { label: "15m", color: "purple", position: 88 },
]

const colorClasses = {
  amber: { bg: "bg-amber-100", text: "text-amber-700", icon: "text-amber-600" },
  blue: { bg: "bg-blue-100", text: "text-blue-700", icon: "text-blue-600" },
  green: { bg: "bg-green-100", text: "text-green-700", icon: "text-green-600" },
  purple: { bg: "bg-purple-100", text: "text-purple-700", icon: "text-purple-600" },
}

export function SlideTiming() {
  const t = useTranslations()
  const [visibleChips, setVisibleChips] = useState<number[]>([])
  const [showCustom, setShowCustom] = useState(false)
  const [highlightedChip, setHighlightedChip] = useState<number | null>(null)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setVisibleChips([])
      setShowCustom(false)
      setHighlightedChip(null)

      // Show chips one by one
      TIMING_CHIPS.forEach((_, index) => {
        timeoutIds.push(
          setTimeout(
            () => {
              setVisibleChips((prev) => [...prev, index])
              setHighlightedChip(index)
            },
            400 + index * 400
          )
        )
      })

      // Show custom chip
      timeoutIds.push(
        setTimeout(
          () => {
            setShowCustom(true)
            setHighlightedChip(null)
          },
          400 + TIMING_CHIPS.length * 400 + 300
        )
      )
    }

    runAnimation()
    const interval = setInterval(runAnimation, 7000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      {/* eslint-disable crocova/no-hardcoded-text, crocova/no-nested-ternary-in-jsx */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-amber-50/30 p-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex w-full max-w-sm flex-col items-center"
        >
          {/* Timeline */}
          <motion.div variants={item} className="relative w-full">
            {/* Timeline line */}
            <div className="relative h-2 w-full rounded-full bg-gray-200">
              {/* Interview marker at end */}
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 400 }}
                className="absolute -top-3 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-purple-600 bg-white shadow-md"
              >
                <CalendarIcon size="sm" className="text-purple-600" />
              </motion.div>
            </div>

            {/* Timing chips */}
            <div className="relative mt-4 h-12">
              {TIMING_CHIPS.map((chip, index) => {
                const colors = colorClasses[chip.color as keyof typeof colorClasses]
                const isVisible = visibleChips.includes(index)
                const isHighlighted = highlightedChip === index

                return (
                  <motion.div
                    key={chip.label}
                    initial={{ opacity: 0, y: -15, scale: 0.8 }}
                    animate={
                      isVisible
                        ? {
                            opacity: 1,
                            y: 0,
                            scale: isHighlighted ? 1.1 : 1,
                          }
                        : { opacity: 0, y: -15, scale: 0.8 }
                    }
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className="absolute"
                    style={{ left: `${chip.position}%`, transform: "translateX(-50%)" }}
                  >
                    {/* Connector line */}
                    <div className={`mx-auto h-3 w-px ${colors.bg}`} />
                    {/* Chip */}
                    <div
                      className={`flex items-center gap-1 rounded-full px-2 py-1 ${colors.bg} ${
                        isHighlighted ? "shadow-md ring-2 ring-gray-300 ring-offset-1" : ""
                      }`}
                    >
                      <ClockIcon size="xs" className={colors.icon} />
                      <span className={`text-[10px] font-semibold ${colors.text}`}>
                        {chip.label}
                      </span>
                    </div>
                  </motion.div>
                )
              })}

              {/* Custom chip */}
              {showCustom && (
                <motion.div
                  initial={{ opacity: 0, y: 15, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="absolute"
                  style={{ left: "40%", transform: "translateX(-50%)" }}
                >
                  {/* Connector line */}
                  <div className="mx-auto h-3 w-px bg-gray-300" />
                  {/* Chip with plus */}
                  <div className="flex items-center gap-1 rounded-full border border-dashed border-gray-300 bg-white px-2 py-1 shadow-sm">
                    <PlusIcon size="xs" className="text-gray-500" />
                    {}
                    <span className="text-[10px] font-semibold text-gray-600">3h</span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Interview label */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute top-12 -right-1 text-center"
            >
              {}
              <span className="text-[9px] font-medium text-purple-600">Interview</span>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
      {/* eslint-enable crocova/no-hardcoded-text, crocova/no-nested-ternary-in-jsx */}

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("reminders.help.slide2Title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("reminders.help.slide2Description")}</p>
      </motion.div>
    </div>
  )
}
