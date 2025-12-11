"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BrainIcon, CheckCircleIcon, EmailIcon, SlackIcon } from "../../../atoms/icons"

// Badge pop animation
const badgePop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

// Envelope fly animation
const envelopeFly: Variants = {
  initial: { x: 0, y: 0, opacity: 1, scale: 1 },
  animate: {
    x: [0, 20, 60],
    y: [0, -15, -30],
    opacity: [1, 1, 0],
    scale: [1, 1.1, 0.8],
    transition: { duration: 0.8, ease: "easeOut" },
  },
}

export function SlideNotifications() {
  const t = useTranslations()
  const [showEmailBadge, setShowEmailBadge] = useState(false)
  const [showSlackBadge, setShowSlackBadge] = useState(false)
  const [sendingEmail, setSendingEmail] = useState(false)
  const [showBranches, setShowBranches] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setShowEmailBadge(false)
      setShowSlackBadge(false)
      setSendingEmail(false)
      setShowBranches(false)

      // Show branches first
      timeoutIds.push(setTimeout(() => setShowBranches(true), 400))

      // Show email badge
      timeoutIds.push(setTimeout(() => setShowEmailBadge(true), 1000))

      // Show slack badge
      timeoutIds.push(setTimeout(() => setShowSlackBadge(true), 1600))

      // Send email animation
      timeoutIds.push(setTimeout(() => setSendingEmail(true), 2400))

      // Reset sending
      timeoutIds.push(setTimeout(() => setSendingEmail(false), 3200))
    }

    runAnimation()
    const interval = setInterval(runAnimation, 5000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-blue-50/30 p-6">
        <div className="relative flex items-center gap-6">
          {/* Step Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="relative flex flex-col items-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-4 shadow-sm"
          >
            {/* Step icon */}
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
              <BrainIcon size="md" className="text-amber-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">
              {t("journeys.help.analyzeCV")}
            </span>

            {/* Notification badges */}
            <div className="absolute -top-2 -right-2 flex gap-1">
              <AnimatePresence>
                {showEmailBadge && (
                  <motion.div
                    variants={badgePop}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="flex h-6 items-center gap-0.5 rounded-full bg-blue-100 px-1.5"
                  >
                    <EmailIcon size="xs" className="text-blue-600" />
                    <span className="text-xs font-medium text-blue-600">1</span>
                  </motion.div>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {showSlackBadge && (
                  <motion.div
                    variants={badgePop}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="flex h-6 items-center gap-0.5 rounded-full bg-purple-100 px-1.5"
                  >
                    <SlackIcon size="xs" className="text-purple-600" />
                    <span className="text-xs font-medium text-purple-600">1</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Flying envelope */}
            <AnimatePresence>
              {sendingEmail && (
                <motion.div
                  variants={envelopeFly}
                  initial="initial"
                  animate="animate"
                  className="absolute top-0 -right-2"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 shadow-lg">
                    <EmailIcon size="xs" className="text-white" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Branch visualization */}
          <div className="relative h-32 w-24">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 96 128" fill="none">
              {/* Success branch (top) */}
              <motion.path
                d="M0,64 Q24,64 48,32 L96,32"
                stroke="#22c55e"
                strokeWidth="2"
                strokeDasharray="4,2"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={showBranches ? { pathLength: 1, opacity: 1 } : {}}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
              {/* Failure branch (bottom) */}
              <motion.path
                d="M0,64 Q24,64 48,96 L96,96"
                stroke="#ef4444"
                strokeWidth="2"
                strokeDasharray="4,2"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={showBranches ? { pathLength: 1, opacity: 1 } : {}}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
              />
            </svg>

            {/* Success label */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={showBranches ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: 0.6 }}
              className="absolute top-4 right-0 flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5"
            >
              <CheckCircleIcon size="xs" className="text-green-600" />
              <span className="text-xs font-medium text-green-600">
                {t("journeys.notifications.success")}
              </span>
            </motion.div>

            {/* Failure label */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={showBranches ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: 0.8 }}
              className="absolute right-0 bottom-4 flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5"
            >
              <span className="text-xs font-medium text-red-600">
                {t("journeys.notifications.failure")}
              </span>
            </motion.div>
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
          {t("journeys.help.slides.notifications.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("journeys.help.slides.notifications.description")}
        </p>
      </motion.div>
    </div>
  )
}
