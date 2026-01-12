"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CheckIcon, CloseIcon } from "../../../atoms/icons"

// Animation variants
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.2,
    },
  },
}

const buttonVariant: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.9 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

const approveGlow: Variants = {
  initial: {},
  animate: {
    boxShadow: [
      "0 0 0 0 rgba(34, 197, 94, 0)",
      "0 0 0 8px rgba(34, 197, 94, 0.2)",
      "0 0 0 0 rgba(34, 197, 94, 0)",
    ],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
}

// Confetti particle component
function ConfettiParticle({ delay, x }: { readonly delay: number; readonly x: number }) {
  const colors = ["#22c55e", "#8a0194", "#3b82f6", "#f59e0b", "#ec4899"]
  const color = colors[Math.floor(Math.random() * colors.length)]

  return (
    <motion.div
      initial={{ y: 0, x: 0, opacity: 0, scale: 0 }}
      animate={{
        y: [-20, -60, 20],
        x: [0, x * 0.5, x],
        opacity: [0, 1, 0],
        scale: [0, 1, 0.5],
        rotate: [0, 180, 360],
      }}
      transition={{ duration: 1.2, delay, ease: "easeOut" }}
      className="absolute h-2 w-2 rounded-full"
      style={{ backgroundColor: color }}
    />
  )
}

export function SlideActions() {
  const t = useTranslations()
  const [showConfetti, setShowConfetti] = useState(false)
  const [isApproved, setIsApproved] = useState(false)

  // Animate the approve action
  useEffect(() => {
    const timer1 = setTimeout(() => {
      setShowConfetti(true)
      setIsApproved(true)
    }, 2000)

    const timer2 = setTimeout(() => {
      setShowConfetti(false)
    }, 3500)

    const timer3 = setTimeout(() => {
      setIsApproved(false)
    }, 5000)

    const timer4 = setTimeout(() => {
      setShowConfetti(true)
      setIsApproved(true)
    }, 6000)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
      clearTimeout(timer4)
    }
  }, [])

  // Generate confetti particles
  const confettiParticles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    delay: i * 0.05,
    x: (Math.random() - 0.5) * 100,
  }))

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text -- animation states are not user-facing text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex items-center gap-4"
        >
          {/* Reject Button */}
          <motion.button
            variants={buttonVariant}
            className="flex items-center gap-2 rounded-lg border-2 border-red-200 bg-white px-5 py-3 font-medium text-red-600 shadow-sm transition-all hover:border-red-300 hover:bg-red-50"
          >
            <CloseIcon size="sm" />
            <span>{t("journeys.applicantHelp.slides.actions.reject")}</span>
          </motion.button>

          {/* Approve Button with glow and confetti */}
          <div className="relative">
            <motion.button
              variants={buttonVariant}
              animate={isApproved ? { scale: [1, 1.05, 1], transition: { duration: 0.3 } } : {}}
              className="relative flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-medium text-white shadow-sm transition-all hover:bg-green-700"
            >
              <motion.div
                variants={approveGlow}
                initial="initial"
                animate="animate"
                className="absolute inset-0 rounded-lg"
              />
              <CheckIcon size="sm" />
              <span>
                {isApproved
                  ? t("journeys.applicantHelp.slides.actions.approved")
                  : t("journeys.applicantHelp.slides.actions.approve")}
              </span>
            </motion.button>

            {/* Confetti */}
            {showConfetti && (
              <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2">
                {confettiParticles.map((particle) => (
                  <ConfettiParticle key={particle.id} delay={particle.delay} x={particle.x} />
                ))}
              </div>
            )}
          </div>
        </motion.div>
        {/* eslint-enable crocova/no-hardcoded-text */}
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("journeys.applicantHelp.slides.actions.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("journeys.applicantHelp.slides.actions.description")}
        </p>
      </motion.div>
    </div>
  )
}
