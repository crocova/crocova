"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { CheckIcon } from "../../../atoms/icons"

// Card animation variants
const cardVariants: Variants = {
  inactive: {
    scale: 1,
    borderColor: "#e5e7eb",
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
  active: {
    scale: 1.02,
    borderColor: "#a855f7",
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
}

// Helper component for layout preview cards
function LayoutCard({
  isActive,
  label,
  sublabel,
  children,
}: {
  readonly isActive: boolean
  readonly label: string
  readonly sublabel: string
  readonly children: React.ReactNode
}) {
  return (
    <motion.div
      variants={cardVariants}
      animate={isActive ? "active" : "inactive"}
      className="relative flex w-36 flex-col overflow-hidden rounded-lg border-2 bg-white shadow-sm"
    >
      {/* Check indicator */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-purple-500"
          >
            <CheckIcon size="xs" className="text-white" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview area */}
      <div className="h-20 bg-gray-50">{children}</div>

      {/* Label area */}
      <div className="border-t border-gray-100 px-2 py-1.5">
        <div className="text-xs font-medium text-gray-800">{label}</div>
        <div className="text-[10px] text-gray-500">{sublabel}</div>
      </div>
    </motion.div>
  )
}

export function SlideLayoutStyles() {
  const t = useTranslations()
  const [activeLayout, setActiveLayout] = useState<"classic" | "modern">("classic")

  useEffect(() => {
    // Toggle between layouts every 3 seconds
    const interval = setInterval(() => {
      setActiveLayout((prev) => (prev === "classic" ? "modern" : "classic"))
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-4">
        <div className="flex gap-4">
          {/* Classic Layout Card */}
          <LayoutCard
            isActive={activeLayout === "classic"}
            label={t("jobPostings.help.slides.layoutStyles.classic")}
            sublabel={t("jobPostings.help.slides.layoutStyles.classicDesc")}
          >
            {/* Classic mini preview - centered layout */}
            <div className="flex flex-col items-center gap-1.5 p-2">
              <div className="h-5 w-5 rounded-full bg-purple-200" />
              <div className="h-1.5 w-16 rounded bg-gray-300" />
              <div className="h-1 w-12 rounded bg-gray-200" />
              <div className="mt-1 h-1 w-20 rounded bg-gray-200" />
              <div className="h-1 w-16 rounded bg-gray-200" />
            </div>
          </LayoutCard>

          {/* Modern Layout Card */}
          <LayoutCard
            isActive={activeLayout === "modern"}
            label={t("jobPostings.help.slides.layoutStyles.modern")}
            sublabel={t("jobPostings.help.slides.layoutStyles.modernDesc")}
          >
            {/* Modern mini preview - two-column with tabs */}
            <div className="flex gap-2 p-2">
              {/* Sidebar */}
              <div className="w-1/3 space-y-1 border-r border-gray-200 pr-2">
                <div className="h-4 w-4 rounded bg-purple-200" />
                <div className="h-1 w-full rounded bg-gray-200" />
                <div className="h-1 w-3/4 rounded bg-gray-200" />
              </div>
              {/* Main content with tabs */}
              <div className="flex-1 space-y-1.5">
                <div className="flex gap-1">
                  <div className="h-2 w-6 rounded bg-purple-200" />
                  <div className="h-2 w-6 rounded bg-gray-200" />
                </div>
                <div className="h-1 w-full rounded bg-gray-200" />
                <div className="h-1 w-4/5 rounded bg-gray-200" />
              </div>
            </div>
          </LayoutCard>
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
          {t("jobPostings.help.slides.layoutStyles.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobPostings.help.slides.layoutStyles.description")}
        </p>
      </motion.div>
    </div>
  )
}
