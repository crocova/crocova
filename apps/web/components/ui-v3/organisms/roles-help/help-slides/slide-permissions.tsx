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
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
}

// Item animation
const item: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

// Check pop animation
const checkPop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

const RESOURCES = ["Job Postings", "Applications", "Applicants"]
const LEVELS = ["None", "Viewer", "Manager"]

export function SlidePermissions() {
  const t = useTranslations()
  const [levels, setLevels] = useState<Record<string, number>>({
    "Job Postings": 0,
    Applications: 0,
    Applicants: 0,
  })
  const [showCheck, setShowCheck] = useState(false)
  const [showTable, setShowTable] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      setLevels({ "Job Postings": 0, Applications: 0, Applicants: 0 })
      setShowCheck(false)
      setShowTable(false)

      // Table staggers in
      timeoutIds.push(setTimeout(() => setShowTable(true), 200))

      // Job Postings -> Viewer
      timeoutIds.push(setTimeout(() => setLevels((prev) => ({ ...prev, "Job Postings": 1 })), 1000))

      // Job Postings -> Manager
      timeoutIds.push(setTimeout(() => setLevels((prev) => ({ ...prev, "Job Postings": 2 })), 1800))

      // Applications -> Viewer
      timeoutIds.push(setTimeout(() => setLevels((prev) => ({ ...prev, Applications: 1 })), 2500))

      // Applicants -> Manager
      timeoutIds.push(setTimeout(() => setLevels((prev) => ({ ...prev, Applicants: 2 })), 3200))

      // Green checkmark
      timeoutIds.push(setTimeout(() => setShowCheck(true), 4000))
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
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate={showTable ? "show" : "hidden"}
          className="relative w-64 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md"
        >
          {/* Header */}
          <motion.div
            variants={item}
            className="flex border-b border-gray-100 bg-gray-50 px-3 py-1.5"
          >
            <div className="flex-1 text-[10px] font-semibold text-gray-600">Resource</div>
            {LEVELS.map((level) => (
              <div key={level} className="w-14 text-center text-[10px] font-semibold text-gray-600">
                {level}
              </div>
            ))}
          </motion.div>

          {/* Group label */}
          <motion.div variants={item} className="border-b border-gray-100 bg-gray-100 px-3 py-1">
            <span className="text-[9px] font-semibold tracking-wider text-gray-500 uppercase">
              Recruitment
            </span>
          </motion.div>

          {/* Resource rows */}
          {RESOURCES.map((resource) => (
            <motion.div
              key={resource}
              variants={item}
              className="flex items-center border-b border-gray-50 px-3 py-1.5"
            >
              <div className="flex-1 text-[10px] font-medium text-gray-800">{resource}</div>
              {LEVELS.map((_, levelIndex) => (
                <div key={levelIndex} className="flex w-14 items-center justify-center">
                  <motion.div
                    animate={{
                      scale: levels[resource] === levelIndex ? 1 : 0.8,
                      backgroundColor: levels[resource] === levelIndex ? "#9333ea" : "#e5e7eb",
                    }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                    className="h-3 w-3 rounded-full"
                  />
                </div>
              ))}
            </motion.div>
          ))}

          {/* Green checkmark overlay */}
          <motion.div
            variants={checkPop}
            initial="hidden"
            animate={showCheck ? "show" : "hidden"}
            className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500 shadow-md"
          >
            <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 13l4 4L19 7"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </motion.div>
      </div>
      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("rolesManagement.help.slides.permissions.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("rolesManagement.help.slides.permissions.description")}
        </p>
      </motion.div>
    </div>
  )
}
