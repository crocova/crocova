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

// Color transition animation
const colorTransition: Variants = {
  initial: { scale: 1 },
  pulse: {
    scale: [1, 1.1, 1],
    transition: { duration: 0.3 },
  },
}

export function SlideBranding() {
  const t = useTranslations()
  const [activeColor, setActiveColor] = useState(0)
  const [logoPosition, setLogoPosition] = useState<"top" | "center">("top")

  const colors = [
    { primary: "#a800b7", secondary: "#84038e", name: "Purple" },
    { primary: "#2563eb", secondary: "#1d4ed8", name: "Blue" },
    { primary: "#059669", secondary: "#047857", name: "Green" },
    { primary: "#dc2626", secondary: "#b91c1c", name: "Red" },
  ]

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      setActiveColor(0)
      setLogoPosition("top")

      // Cycle through colors
      timeoutIds.push(setTimeout(() => setActiveColor(1), 1500))
      timeoutIds.push(setTimeout(() => setActiveColor(2), 2500))
      timeoutIds.push(setTimeout(() => setActiveColor(3), 3500))
      timeoutIds.push(setTimeout(() => setActiveColor(0), 4500))

      // Toggle logo position
      timeoutIds.push(setTimeout(() => setLogoPosition("center"), 2000))
      timeoutIds.push(setTimeout(() => setLogoPosition("top"), 4000))
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  const currentColor = colors[activeColor]

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      {/* eslint-disable crocova/no-hardcoded-text */}
      <div className="relative mb-8 flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        <motion.div variants={container} initial="hidden" animate="show" className="flex gap-6">
          {/* Mini hero preview */}
          <motion.div
            variants={item}
            className="relative w-48 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg"
          >
            {/* Hero section with animated color */}
            <motion.div
              animate={{ backgroundColor: currentColor.primary }}
              transition={{ duration: 0.3 }}
              className="relative h-20 p-3"
            >
              {/* Logo placeholder */}
              <motion.div
                animate={{
                  y: logoPosition === "center" ? 16 : 0,
                  scale: logoPosition === "center" ? 1.2 : 1,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="mx-auto h-6 w-6 rounded-md bg-white/90 shadow-sm"
              />
              {/* Headline placeholder */}
              <div className="mt-2 flex flex-col items-center gap-1">
                <div className="h-2 w-16 rounded-sm bg-white/80" />
                <div className="h-1.5 w-12 rounded-sm bg-white/60" />
              </div>
            </motion.div>
            {/* Content preview */}
            <div className="space-y-2 p-3">
              <div className="h-1.5 w-full rounded-sm bg-gray-100" />
              <div className="h-1.5 w-3/4 rounded-sm bg-gray-100" />
              <div className="flex gap-1">
                <motion.div
                  animate={{ backgroundColor: currentColor.secondary }}
                  transition={{ duration: 0.3 }}
                  className="h-4 w-4 rounded-sm"
                />
                <motion.div
                  animate={{ backgroundColor: currentColor.secondary }}
                  transition={{ duration: 0.3 }}
                  className="h-4 w-4 rounded-sm"
                />
              </div>
            </div>
          </motion.div>

          {/* Color picker preview */}
          <motion.div variants={item} className="flex flex-col gap-3">
            <div className="text-xs font-medium text-gray-500">Brand Colors</div>
            <div className="flex gap-2">
              {colors.map((color, index) => (
                <motion.button
                  key={color.name}
                  variants={colorTransition}
                  animate={index === activeColor ? "pulse" : "initial"}
                  className="relative h-8 w-8 rounded-lg border-2 shadow-sm transition-all"
                  style={{
                    backgroundColor: color.primary,
                    borderColor: index === activeColor ? color.secondary : "transparent",
                  }}
                >
                  {index === activeColor && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M5 13l4 4L19 7"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Logo position toggle */}
            <div className="mt-2 text-xs font-medium text-gray-500">Logo Position</div>
            <div className="flex gap-2">
              <motion.div
                animate={{
                  backgroundColor: logoPosition === "top" ? "#f3e8ff" : "#f9fafb",
                  borderColor: logoPosition === "top" ? "#a855f7" : "#e5e7eb",
                }}
                className="rounded-md border px-3 py-1.5 text-xs font-medium"
              >
                Top
              </motion.div>
              <motion.div
                animate={{
                  backgroundColor: logoPosition === "center" ? "#f3e8ff" : "#f9fafb",
                  borderColor: logoPosition === "center" ? "#a855f7" : "#e5e7eb",
                }}
                className="rounded-md border px-3 py-1.5 text-xs font-medium"
              >
                Center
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
          {t("careerPage.help.slides.branding.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("careerPage.help.slides.branding.description")}</p>
      </motion.div>
    </div>
  )
}
