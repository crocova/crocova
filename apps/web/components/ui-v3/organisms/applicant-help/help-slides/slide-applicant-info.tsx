"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CheckIcon, MailIcon } from "../../../atoms/icons"

// Simple copy icon component (inline since CopyIcon doesn't exist in the design system)
function CopyIconInline({ className }: { readonly className?: string }) {
  return (
    <svg
      className={className}
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

// Animation variants
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

const pulseVariant: Variants = {
  initial: { scale: 1 },
  animate: {
    scale: [1, 1.05, 1],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
}

export function SlideApplicantInfo() {
  const t = useTranslations()
  const [showCopied, setShowCopied] = useState(false)

  // Animate the copy action
  useEffect(() => {
    const timer1 = setTimeout(() => setShowCopied(true), 2000)
    const timer2 = setTimeout(() => setShowCopied(false), 3500)
    const timer3 = setTimeout(() => setShowCopied(true), 5500)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text -- animation states are not user-facing text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex items-start gap-4"
        >
          {/* Avatar */}
          <motion.div
            variants={pulseVariant}
            initial="initial"
            animate="animate"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-[#8a0194] text-xl font-semibold text-white shadow-lg"
          >
            JD
          </motion.div>

          {/* Info */}
          <motion.div variants={item} className="space-y-2">
            <div className="text-lg font-semibold text-gray-900">
              {t("journeys.applicantHelp.slides.applicantInfo.sampleName")}
            </div>

            {/* Email with copy animation */}
            <motion.div
              variants={item}
              className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm"
            >
              <MailIcon size="xs" className="text-gray-400" />
              <span className="text-sm text-gray-600">
                {t("journeys.applicantHelp.slides.applicantInfo.sampleEmail")}
              </span>
              <motion.div
                animate={{
                  scale: showCopied ? [1, 1.2, 1] : 1,
                }}
                transition={{ duration: 0.3 }}
                className="ml-2"
              >
                {showCopied ? (
                  <CheckIcon size="xs" className="text-green-500" />
                ) : (
                  <CopyIconInline className="text-gray-400" />
                )}
              </motion.div>
            </motion.div>

            {/* Copied feedback */}
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{
                opacity: showCopied ? 1 : 0,
                y: showCopied ? 0 : -5,
              }}
              transition={{ duration: 0.2 }}
              className="text-xs font-medium text-green-600"
            >
              {t("journeys.applicantHelp.slides.applicantInfo.copiedToClipboard")}
            </motion.div>

            {/* Applied date */}
            <motion.div variants={item} className="text-xs text-gray-400">
              {t("journeys.applicantHelp.slides.applicantInfo.appliedTimeAgo")}
            </motion.div>
          </motion.div>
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
          {t("journeys.applicantHelp.slides.applicantInfo.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("journeys.applicantHelp.slides.applicantInfo.description")}
        </p>
      </motion.div>
    </div>
  )
}
