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
      staggerChildren: 0.2,
      delayChildren: 0.2,
    },
  },
}

// Card slide in animation
const cardSlide: Variants = {
  hidden: { opacity: 0, x: -20, scale: 0.95 },
  show: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

// Perk icon pop animation
const perkPop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

// Job card animation
const jobCard: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

export function SlideContent() {
  const t = useTranslations()
  const [showPerks, setShowPerks] = useState(false)
  const [showJobs, setShowJobs] = useState(false)
  const [activeSection, setActiveSection] = useState(0)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      setShowPerks(false)
      setShowJobs(false)
      setActiveSection(0)

      // Show About section
      timeoutIds.push(setTimeout(() => setActiveSection(1), 800))

      // Show Perks section
      timeoutIds.push(
        setTimeout(() => {
          setActiveSection(2)
          setShowPerks(true)
        }, 2000)
      )

      // Show Jobs section
      timeoutIds.push(
        setTimeout(() => {
          setActiveSection(3)
          setShowJobs(true)
        }, 3500)
      )
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  const perkIcons = [
    { icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z", color: "bg-blue-100 text-blue-600" },
    {
      icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
      color: "bg-red-100 text-red-600",
    },
    {
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
      color: "bg-green-100 text-green-600",
    },
    {
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
      color: "bg-purple-100 text-purple-600",
    },
  ]

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      {/* eslint-disable crocova/no-hardcoded-text, @typescript-eslint/no-unused-vars */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <motion.div variants={container} initial="hidden" animate="show" className="flex gap-3">
          {/* About Section Card */}
          <motion.div
            variants={cardSlide}
            className="w-32 rounded-lg border border-gray-200 bg-white p-3 shadow-md"
            animate={{
              borderColor: activeSection === 1 ? "#a855f7" : "#e5e7eb",
              boxShadow:
                activeSection === 1
                  ? "0 0 0 2px rgba(168, 85, 247, 0.2)"
                  : "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <div className="mb-2 text-xs font-semibold text-gray-700">About Us</div>
            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-sm bg-gray-200" />
              <div className="h-1.5 w-4/5 rounded-sm bg-gray-200" />
              <div className="h-1.5 w-3/4 rounded-sm bg-gray-200" />
            </div>
          </motion.div>

          {/* Perks Section Card */}
          <motion.div
            variants={cardSlide}
            className="w-36 rounded-lg border border-gray-200 bg-white p-3 shadow-md"
            animate={{
              borderColor: activeSection === 2 ? "#a855f7" : "#e5e7eb",
              boxShadow:
                activeSection === 2
                  ? "0 0 0 2px rgba(168, 85, 247, 0.2)"
                  : "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <div className="mb-2 text-xs font-semibold text-gray-700">Perks</div>
            <motion.div
              variants={container}
              initial="hidden"
              animate={showPerks ? "show" : "hidden"}
              className="grid grid-cols-2 gap-2"
            >
              {perkIcons.map((perk) => (
                <motion.div
                  key={`perk-${perk.color}`}
                  variants={perkPop}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${perk.color}`}
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d={perk.icon} />
                  </svg>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Jobs Section Card */}
          <motion.div
            variants={cardSlide}
            className="w-36 rounded-lg border border-gray-200 bg-white p-3 shadow-md"
            animate={{
              borderColor: activeSection === 3 ? "#a855f7" : "#e5e7eb",
              boxShadow:
                activeSection === 3
                  ? "0 0 0 2px rgba(168, 85, 247, 0.2)"
                  : "0 1px 3px rgba(0,0,0,0.1)",
            }}
          >
            <div className="mb-2 text-xs font-semibold text-gray-700">Open Jobs</div>
            <motion.div
              variants={container}
              initial="hidden"
              animate={showJobs ? "show" : "hidden"}
              className="space-y-2"
            >
              {["Engineer", "Designer", "Manager"].map((job, index) => (
                <motion.div
                  key={job}
                  variants={jobCard}
                  className="flex items-center justify-between rounded-md bg-gray-50 px-2 py-1.5"
                >
                  <span className="text-[10px] font-medium text-gray-700">{job}</span>
                  <svg
                    className="h-3 w-3 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
      {/* eslint-enable crocova/no-hardcoded-text, @typescript-eslint/no-unused-vars */}

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("careerPage.help.slides.content.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("careerPage.help.slides.content.description")}</p>
      </motion.div>
    </div>
  )
}
