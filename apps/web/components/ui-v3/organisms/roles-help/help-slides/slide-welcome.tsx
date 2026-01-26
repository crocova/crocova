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

// Badge pop animation
const badgePop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 25 },
  },
}

export function SlideWelcome() {
  const t = useTranslations()
  const [showSystemCard, setShowSystemCard] = useState(false)
  const [showCustomCard, setShowCustomCard] = useState(false)
  const [showSystemBadge, setShowSystemBadge] = useState(false)
  const [showCustomBadge, setShowCustomBadge] = useState(false)
  const [showPermissions, setShowPermissions] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      setShowSystemCard(false)
      setShowCustomCard(false)
      setShowSystemBadge(false)
      setShowCustomBadge(false)
      setShowPermissions(false)

      timeoutIds.push(setTimeout(() => setShowSystemCard(true), 100))
      timeoutIds.push(setTimeout(() => setShowSystemBadge(true), 800))
      timeoutIds.push(setTimeout(() => setShowCustomCard(true), 1500))
      timeoutIds.push(setTimeout(() => setShowCustomBadge(true), 2300))
      timeoutIds.push(setTimeout(() => setShowPermissions(true), 3000))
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
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        <div className="flex gap-4">
          {/* System Role Card */}
          <motion.div
            variants={container}
            initial="hidden"
            animate={showSystemCard ? "show" : "hidden"}
            className="w-36 rounded-lg border border-gray-200 bg-white p-3 shadow-md"
          >
            <motion.div variants={item} className="mb-2 flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-blue-500" />
              <span className="text-xs font-semibold text-gray-900">Admin</span>
            </motion.div>
            <motion.div variants={item} className="mb-2 space-y-1">
              <div className="h-1.5 w-full rounded-sm bg-gray-100" />
              <div className="h-1.5 w-3/4 rounded-sm bg-gray-100" />
            </motion.div>
            <motion.div
              variants={badgePop}
              initial="hidden"
              animate={showSystemBadge ? "show" : "hidden"}
              className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-700"
            >
              System
            </motion.div>
          </motion.div>

          {/* Custom Role Card */}
          <motion.div
            variants={container}
            initial="hidden"
            animate={showCustomCard ? "show" : "hidden"}
            className="w-36 rounded-lg border border-gray-200 bg-white p-3 shadow-md"
          >
            <motion.div variants={item} className="mb-2 flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-purple-500" />
              <span className="text-xs font-semibold text-gray-900">Hiring Manager</span>
            </motion.div>
            <motion.div variants={item} className="mb-2 space-y-1">
              <div className="h-1.5 w-full rounded-sm bg-gray-100" />
              <div className="h-1.5 w-2/3 rounded-sm bg-gray-100" />
            </motion.div>
            <div className="flex items-center gap-1.5">
              <motion.div
                variants={badgePop}
                initial="hidden"
                animate={showCustomBadge ? "show" : "hidden"}
                className="inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-medium text-purple-700"
              >
                Custom
              </motion.div>
              {/* Permission dots */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: showPermissions ? 1 : 0 }}
                transition={{ duration: 0.3 }}
                className="flex gap-0.5"
              >
                <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
                <div className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                <div className="h-1.5 w-1.5 rounded-full bg-gray-300" />
              </motion.div>
            </div>
          </motion.div>
        </div>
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
          {t("rolesManagement.help.slides.welcome.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("rolesManagement.help.slides.welcome.description")}
        </p>
      </motion.div>
    </div>
  )
}
