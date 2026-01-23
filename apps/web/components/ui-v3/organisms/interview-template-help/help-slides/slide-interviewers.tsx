"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { UserIcon, UsersIcon } from "../../../atoms/icons"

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

// Item fade in animation
const item: Variants = {
  hidden: { opacity: 0, x: -10 },
  show: {
    opacity: 1,
    x: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

// Slot pop animation
const slotPop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 400, damping: 20 },
  },
}

export function SlideInterviewers() {
  const t = useTranslations()
  const [sliderValue, setSliderValue] = useState(1)
  const [visibleSlots, setVisibleSlots] = useState(1)
  const [assignmentTypes, setAssignmentTypes] = useState<("pool" | "specific")[]>(["pool"])

  useEffect(() => {
    const runAnimation = () => {
      // Reset
      setSliderValue(1)
      setVisibleSlots(1)
      setAssignmentTypes(["pool"])

      // Animate slider to 3
      setTimeout(() => setSliderValue(2), 800)
      setTimeout(() => {
        setSliderValue(3)
        setVisibleSlots(2)
      }, 1200)
      setTimeout(() => setVisibleSlots(3), 1600)

      // Toggle assignment types
      setTimeout(() => setAssignmentTypes(["pool", "specific", "pool"]), 2200)
      setTimeout(() => setAssignmentTypes(["pool", "specific", "specific"]), 3000)
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => clearInterval(interval)
  }, [])

  const slots = [
    { name: "Engineering Pool", type: "pool" as const },
    { name: "Sarah Chen", type: "specific" as const },
    { name: "Design Pool", type: "pool" as const },
  ]

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-green-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex w-full max-w-sm flex-col gap-3"
        >
          {/* Slider */}
          <motion.div variants={item} className="flex items-center gap-3">
            <span className="text-xs text-gray-500">Interviewers</span>
            <div className="relative flex-1">
              <div className="h-2 rounded-full bg-gray-200">
                <motion.div
                  className="h-2 rounded-full bg-purple-500"
                  animate={{ width: `${((sliderValue - 1) / 4) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <motion.div
                className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-purple-500 bg-white shadow"
                animate={{ left: `calc(${((sliderValue - 1) / 4) * 100}% - 8px)` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <motion.span
              className="w-6 text-center text-lg font-bold text-purple-600"
              key={sliderValue}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
            >
              {sliderValue}
            </motion.span>
          </motion.div>

          {/* Interviewer Slots */}
          <motion.div variants={container} className="space-y-2">
            {slots.slice(0, visibleSlots).map((slot, index) => (
              <motion.div
                key={`slot-${index}`}
                variants={slotPop}
                initial="hidden"
                animate="show"
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-2 shadow-sm"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                  {assignmentTypes[index] === "pool" ? (
                    <UsersIcon size="sm" className="text-purple-600" />
                  ) : (
                    <UserIcon size="sm" className="text-blue-600" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium text-gray-900">Interviewer {index + 1}</div>
                  <div className="text-[10px] text-gray-500">
                    {assignmentTypes[index] === "pool" ? slots[index].name : "Sarah Chen"}
                  </div>
                </div>
                <motion.div
                  className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${
                    assignmentTypes[index] === "pool"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                  key={`${index}-${assignmentTypes[index]}`}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                >
                  {assignmentTypes[index] === "pool" ? "Pool" : "Specific"}
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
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
          {t("interviewTemplates.help.slides.interviewers.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("interviewTemplates.help.slides.interviewers.description")}
        </p>
      </motion.div>
    </div>
  )
}
