"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BuildingIcon, GlobeIcon, PhoneIcon, VideoIcon } from "../../../atoms/icons"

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
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

export function SlideFormat() {
  const t = useTranslations()
  const [highlightedCard, setHighlightedCard] = useState<number | null>(null)
  const [showMeetingLink, setShowMeetingLink] = useState(false)

  useEffect(() => {
    const runAnimation = () => {
      setHighlightedCard(null)
      setShowMeetingLink(false)

      // Highlight video card
      setTimeout(() => setHighlightedCard(0), 800)
      // Show meeting link
      setTimeout(() => setShowMeetingLink(true), 1500)
      // Remove highlight
      setTimeout(() => setHighlightedCard(null), 3500)
      // Highlight phone
      setTimeout(() => setHighlightedCard(1), 4000)
      setTimeout(() => setHighlightedCard(null), 5000)
      // Highlight in-person
      setTimeout(() => setHighlightedCard(2), 5500)
    }

    runAnimation()
    const interval = setInterval(runAnimation, 7000)

    return () => clearInterval(interval)
  }, [])

  /* eslint-disable crocova/no-hardcoded-text */
  const formats = [
    {
      icon: VideoIcon,
      label: "Video Call",
      description: "Auto meeting link",
      color: "blue",
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
      textColor: "text-blue-700",
    },
    {
      icon: PhoneIcon,
      label: "Phone",
      description: "Quick screens",
      color: "amber",
      bgColor: "bg-amber-50",
      iconColor: "text-amber-600",
      textColor: "text-amber-700",
    },
    {
      icon: BuildingIcon,
      label: "In-Person",
      description: "Office location",
      color: "green",
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
      textColor: "text-green-700",
    },
  ]
  /* eslint-enable crocova/no-hardcoded-text */

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-blue-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <motion.div variants={container} initial="hidden" animate="show" className="flex gap-3">
          {formats.map((format, index) => (
            <motion.div
              key={format.label}
              variants={item}
              animate={highlightedCard === index ? "highlight" : "initial"}
              initial="initial"
              className="relative flex w-28 flex-col items-center rounded-xl border-2 border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
              style={{
                borderColor: highlightedCard === index ? "rgb(168 85 247)" : undefined,
                transform: highlightedCard === index ? "scale(1.05)" : undefined,
              }}
            >
              <div
                className={`mb-2 flex h-10 w-10 items-center justify-center rounded-lg ${format.bgColor}`}
              >
                <format.icon size="md" className={format.iconColor} />
              </div>
              <div className="text-xs font-medium text-gray-900">{format.label}</div>
              <div className="text-[10px] text-gray-500">{format.description}</div>

              {/* Meeting Link Animation (only for video) */}
              {index === 0 && showMeetingLink && highlightedCard === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 shadow-sm"
                >
                  <GlobeIcon size="xs" className="text-purple-600" />
                  <span className="text-[9px] font-medium text-purple-700">
                    meet.google.com/...
                  </span>
                </motion.div>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Duration indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="absolute bottom-4 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm"
        >
          <span className="text-[10px] text-gray-500">Duration:</span>
          <div className="flex gap-1">
            {[15, 30, 45, 60].map((min) => (
              <span
                key={min}
                className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                  min === 60 ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"
                }`}
              >
                {min}m
              </span>
            ))}
          </div>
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
          {t("interviewTemplates.help.slides.format.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("interviewTemplates.help.slides.format.description")}
        </p>
      </motion.div>
    </div>
  )
}
