"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Badge } from "../../../atoms/badge"
import { Heading } from "../../../atoms/heading"

// Animation variants
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.3,
    },
  },
}

const badgePop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

// Animated score circle component
function AnimatedScoreCircle({
  targetScore,
  passLabel,
  failLabel,
}: {
  targetScore: number
  passLabel: string
  failLabel: string
}) {
  const [score, setScore] = useState(0)

  useEffect(() => {
    const duration = 1500 // ms
    const steps = 60
    const increment = targetScore / steps
    let current = 0

    const timer = setInterval(() => {
      current += increment
      if (current >= targetScore) {
        setScore(targetScore)
        clearInterval(timer)
      } else {
        setScore(Math.round(current))
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [targetScore])

  const passed = score >= 70
  const circumference = 2 * Math.PI * 36
  const strokeDashoffset = circumference - (score / 100) * circumference

  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg className="h-24 w-24 -rotate-90 transform">
        {/* Background circle */}
        <circle cx="48" cy="48" r="36" stroke="#e5e7eb" strokeWidth="8" fill="none" />
        {/* Progress circle */}
        <motion.circle
          cx="48"
          cy="48"
          r="36"
          stroke={passed ? "#22c55e" : "#ef4444"}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-gray-900">{score}</span>
        <span className={`text-xs font-medium ${passed ? "text-green-600" : "text-red-600"}`}>
          {passed ? passLabel : failLabel}
        </span>
      </div>
    </div>
  )
}

export function SlideCvAnalysis() {
  const t = useTranslations()

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        <div className="flex items-center gap-8">
          {/* Score Circle */}
          <AnimatedScoreCircle
            targetScore={85}
            passLabel={t("journeys.applicantHelp.slides.cvAnalysis.pass")}
            failLabel={t("journeys.applicantHelp.slides.cvAnalysis.fail")}
          />

          {/* Badges */}
          {/* eslint-disable-next-line crocova/no-hardcoded-text -- "show" is a Framer Motion animation state */}
          <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-gray-500">
                {t("journeys.applicantHelp.slides.cvAnalysis.strengths")}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge as={motion.span} variants={badgePop} variant="success" size="md">
                  + {t("journeys.applicantHelp.slides.cvAnalysis.badges.skillMatch")}
                </Badge>
                <Badge as={motion.span} variants={badgePop} variant="success" size="md">
                  + {t("journeys.applicantHelp.slides.cvAnalysis.badges.experience")}
                </Badge>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-gray-500">
                {t("journeys.applicantHelp.slides.cvAnalysis.concerns")}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge as={motion.span} variants={badgePop} variant="error" size="md">
                  - {t("journeys.applicantHelp.slides.cvAnalysis.badges.careerGap")}
                </Badge>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("journeys.applicantHelp.slides.cvAnalysis.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("journeys.applicantHelp.slides.cvAnalysis.description")}
        </p>
      </motion.div>
    </div>
  )
}
