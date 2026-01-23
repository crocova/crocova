"use client"

import { useEffect, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CheckIcon, UserIcon, UsersIcon } from "../../../atoms/icons"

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
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

export function SlideRecipients() {
  const t = useTranslations()
  const [candidateToggle, setCandidateToggle] = useState(false)
  const [interviewerToggle, setInterviewerToggle] = useState(false)
  const [showCandidateMessage, setShowCandidateMessage] = useState(false)
  const [showInterviewerMessage, setShowInterviewerMessage] = useState(false)
  const [showCandidateCheck, setShowCandidateCheck] = useState(false)
  const [showInterviewerCheck, setShowInterviewerCheck] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setCandidateToggle(false)
      setInterviewerToggle(false)
      setShowCandidateMessage(false)
      setShowInterviewerMessage(false)
      setShowCandidateCheck(false)
      setShowInterviewerCheck(false)

      // Sequence
      timeoutIds.push(setTimeout(() => setCandidateToggle(true), 400))
      timeoutIds.push(setTimeout(() => setShowCandidateMessage(true), 800))
      timeoutIds.push(setTimeout(() => setInterviewerToggle(true), 1200))
      timeoutIds.push(setTimeout(() => setShowInterviewerMessage(true), 1600))
      timeoutIds.push(setTimeout(() => setShowCandidateCheck(true), 2000))
      timeoutIds.push(setTimeout(() => setShowInterviewerCheck(true), 2200))
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      {/* eslint-disable crocova/no-hardcoded-text */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-green-50/30 p-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex w-full max-w-md justify-center gap-4"
        >
          {/* Candidate Card */}
          <motion.div variants={item} className="relative w-40">
            <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-100">
                    <UserIcon size="xs" className="text-blue-600" />
                  </div>
                  {}
                  <span className="text-[10px] font-medium text-gray-700">Candidates</span>
                </div>
                {/* Toggle */}
                <motion.div
                  className={`h-4 w-7 rounded-full p-0.5 transition-colors ${
                    candidateToggle ? "bg-purple-600" : "bg-gray-200"
                  }`}
                >
                  <motion.div
                    animate={{ x: candidateToggle ? 12 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="h-3 w-3 rounded-full bg-white shadow-sm"
                  />
                </motion.div>
              </div>

              {/* Message Preview */}
              {showCandidateMessage && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 py-2">
                    <div className="rounded bg-blue-50 p-2">
                      {}
                      <p className="text-[8px] text-blue-700">Hi Sarah,</p>
                      {}
                      <p className="text-[8px] text-blue-600">Your interview is tomorrow...</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Check badge */}
            {showCandidateCheck && (
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 500 }}
                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-green-500"
              >
                <CheckIcon size="xs" className="text-white" />
              </motion.div>
            )}
          </motion.div>

          {/* Interviewer Card */}
          <motion.div variants={item} className="relative w-40">
            <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-100">
                    <UsersIcon size="xs" className="text-purple-600" />
                  </div>
                  {}
                  <span className="text-[10px] font-medium text-gray-700">Interviewers</span>
                </div>
                {/* Toggle */}
                <motion.div
                  className={`h-4 w-7 rounded-full p-0.5 transition-colors ${
                    interviewerToggle ? "bg-purple-600" : "bg-gray-200"
                  }`}
                >
                  <motion.div
                    animate={{ x: interviewerToggle ? 12 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="h-3 w-3 rounded-full bg-white shadow-sm"
                  />
                </motion.div>
              </div>

              {/* Message Preview */}
              {showInterviewerMessage && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 py-2">
                    <div className="rounded bg-purple-50 p-2">
                      {}
                      <p className="text-[8px] text-purple-700">Reminder:</p>
                      {}
                      <p className="text-[8px] text-purple-600">Interview with Sarah Chen...</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Check badge */}
            {showInterviewerCheck && (
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 500 }}
                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-green-500"
              >
                <CheckIcon size="xs" className="text-white" />
              </motion.div>
            )}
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
          {t("reminders.help.slide3Title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("reminders.help.slide3Description")}</p>
      </motion.div>
    </div>
  )
}
