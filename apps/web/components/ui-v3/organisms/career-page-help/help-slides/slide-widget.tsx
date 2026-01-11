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

// Item animation
const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

// Code typing animation
const codeType: Variants = {
  hidden: { width: 0 },
  show: {
    width: "100%",
    transition: { duration: 0.8, ease: "easeOut" as const },
  },
}

export function SlideWidget() {
  const t = useTranslations()
  const [showCode, setShowCode] = useState(false)
  const [codeCopied, setCodeCopied] = useState(false)
  const [showWidget, setShowWidget] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      setShowCode(false)
      setCodeCopied(false)
      setShowWidget(false)

      // Show code block
      timeoutIds.push(setTimeout(() => setShowCode(true), 800))

      // Copy animation
      timeoutIds.push(setTimeout(() => setCodeCopied(true), 2500))

      // Show widget appearing on external site
      timeoutIds.push(setTimeout(() => setShowWidget(true), 3500))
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
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex items-center gap-4"
        >
          {/* Code Block */}
          <motion.div
            variants={item}
            className="w-44 rounded-lg border border-gray-200 bg-gray-900 p-3 shadow-lg"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] font-medium text-gray-400">Embed Code</span>
              <motion.div
                animate={{
                  backgroundColor: codeCopied ? "#22c55e" : "#374151",
                  scale: codeCopied ? [1, 1.1, 1] : 1,
                }}
                transition={{ duration: 0.2 }}
                className="rounded px-1.5 py-0.5 text-[9px] font-medium text-white"
              >
                {codeCopied ? "Copied!" : "Copy"}
              </motion.div>
            </div>

            {/* Code lines */}
            <motion.div
              variants={container}
              initial="hidden"
              animate={showCode ? "show" : "hidden"}
              className="space-y-1 font-mono"
            >
              <motion.div variants={codeType} className="overflow-hidden">
                <span className="text-[9px] text-purple-400">&lt;div</span>
                <span className="text-[9px] text-blue-400"> id=</span>
                <span className="text-[9px] text-green-400">&quot;jobs&quot;</span>
                <span className="text-[9px] text-purple-400">&gt;</span>
              </motion.div>
              <motion.div variants={codeType} className="overflow-hidden">
                <span className="text-[9px] text-purple-400">&lt;/div&gt;</span>
              </motion.div>
              <motion.div variants={codeType} className="overflow-hidden">
                <span className="text-[9px] text-purple-400">&lt;script</span>
                <span className="text-[9px] text-blue-400"> src=</span>
                <span className="text-[9px] text-green-400">&quot;...&quot;</span>
                <span className="text-[9px] text-purple-400">&gt;</span>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Arrow */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: showWidget ? 1 : 0, x: showWidget ? 0 : -10 }}
            transition={{ duration: 0.3 }}
          >
            <svg
              className="h-6 w-6 text-purple-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </motion.div>

          {/* External Website Mockup */}
          <motion.div
            variants={item}
            className="w-44 rounded-lg border border-gray-200 bg-white shadow-lg"
          >
            {/* Browser header */}
            <div className="flex items-center gap-1.5 border-b border-gray-100 px-2 py-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-red-400" />
              <div className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
              <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
              <div className="ml-1 h-2 flex-1 rounded-sm bg-gray-100 text-center text-[7px] text-gray-400">
                yoursite.com
              </div>
            </div>

            {/* Website content */}
            <div className="p-2">
              {/* Website header placeholder */}
              <div className="mb-2 h-3 w-16 rounded-sm bg-gray-200" />

              {/* Widget area */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{
                  opacity: showWidget ? 1 : 0.3,
                  scale: showWidget ? 1 : 0.9,
                  borderColor: showWidget ? "#a855f7" : "#e5e7eb",
                }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="rounded-md border-2 border-dashed p-2"
              >
                <div className="mb-1.5 text-[8px] font-semibold text-gray-700">Open Positions</div>
                {showWidget && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-1"
                  >
                    {["Engineer", "Designer"].map((job) => (
                      <div
                        key={job}
                        className="flex items-center justify-between rounded bg-gray-50 px-1.5 py-1"
                      >
                        <span className="text-[7px] font-medium text-gray-600">{job}</span>
                        <svg
                          className="h-2 w-2 text-purple-500"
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
                      </div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            </div>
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
          {t("careerPage.help.slides.widget.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("careerPage.help.slides.widget.description")}</p>
      </motion.div>
    </div>
  )
}
