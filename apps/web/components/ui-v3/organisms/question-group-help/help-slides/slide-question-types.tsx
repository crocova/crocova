"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { ChevronIcon } from "../../../atoms/icons"

// Card pop animation
const cardVariants: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

interface TypeCardProps {
  readonly icon: React.ReactNode
  readonly label: string
  readonly description: string
  readonly delay: number
  readonly isVisible: boolean
}

function TypeCard({ icon, label, description, delay, isVisible }: TypeCardProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay }}
          className="flex w-28 flex-col items-center rounded-lg border border-gray-200 bg-white p-3 shadow-sm"
        >
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
            {icon}
          </div>
          <span className="text-xs font-medium text-gray-800">{label}</span>
          <span className="mt-0.5 text-[10px] text-gray-400">{description}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Simple icon representations for question types
function TextTypeIcon() {
  return <span className="text-sm font-bold text-purple-600">Aa</span>
}

function TextareaTypeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      className="text-purple-600"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="2" y="2" width="12" height="12" rx="1" />
      <line x1="4" y1="5" x2="12" y2="5" />
      <line x1="4" y1="8" x2="10" y2="8" />
      <line x1="4" y1="11" x2="8" y2="11" />
    </svg>
  )
}

function RadioTypeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-purple-600">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="3" fill="currentColor" />
    </svg>
  )
}

export function SlideQuestionTypes() {
  const t = useTranslations()
  const [showCards, setShowCards] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      setShowCards(false)
      timeoutIds.push(setTimeout(() => setShowCards(true), 400))
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  const types = [
    {
      icon: <TextTypeIcon />,
      label: t("jobQuestions.help.slides.questionTypes.text"),
      description: t("jobQuestions.help.slides.questionTypes.textDesc"),
      delay: 0,
    },
    {
      icon: <TextareaTypeIcon />,
      label: t("jobQuestions.help.slides.questionTypes.textarea"),
      description: t("jobQuestions.help.slides.questionTypes.textareaDesc"),
      delay: 0.1,
    },
    {
      icon: <RadioTypeIcon />,
      label: t("jobQuestions.help.slides.questionTypes.radio"),
      description: t("jobQuestions.help.slides.questionTypes.radioDesc"),
      delay: 0.2,
    },
    {
      icon: <ChevronIcon size="sm" direction="down" className="text-purple-600" />,
      label: t("jobQuestions.help.slides.questionTypes.dropdown"),
      description: t("jobQuestions.help.slides.questionTypes.dropdownDesc"),
      delay: 0.3,
    },
  ]

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <div className="grid grid-cols-2 gap-3">
          {types.map((type) => (
            <TypeCard
              key={`type-${type.label}`}
              icon={type.icon}
              label={type.label}
              description={type.description}
              delay={type.delay}
              isVisible={showCards}
            />
          ))}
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
          {t("jobQuestions.help.slides.questionTypes.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobQuestions.help.slides.questionTypes.description")}
        </p>
      </motion.div>
    </div>
  )
}
