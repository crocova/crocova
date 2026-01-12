"use client"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BrainIcon, CheckCircleIcon, PhoneIcon, TriggerIcon } from "../../../atoms/icons"

// Animation variants with proper typing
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
  hidden: { opacity: 0, scale: 0.8, y: 20 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

const connectorVariant: Variants = {
  hidden: { scaleX: 0 },
  show: {
    scaleX: 1,
    transition: { duration: 0.3, ease: "easeOut" },
  },
}

// Mini step card component
function MiniStepCard({
  icon: Icon,
  colorClass,
}: {
  readonly icon: React.ComponentType<{ size?: "xs" | "sm" | "md" | "lg"; className?: string }>
  readonly colorClass: string
}) {
  return (
    <motion.div
      variants={item}
      className="flex flex-col items-center gap-1.5"
      whileHover={{ scale: 1.05 }}
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-lg shadow-sm ${colorClass}`}
      >
        <Icon size="sm" />
      </div>
    </motion.div>
  )
}

// Animated connector line
function ConnectorLine() {
  return (
    <motion.div
      variants={connectorVariant}
      className="h-0.5 w-8 origin-left bg-gradient-to-r from-purple-300 to-purple-400"
    />
  )
}

export function SlideWelcome() {
  const t = useTranslations()

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-purple-50/30 p-6">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex items-center gap-3"
        >
          {/* Trigger */}
          <MiniStepCard icon={TriggerIcon} colorClass="bg-purple-100 text-purple-600" />

          <ConnectorLine />

          {/* Analyze CV */}
          <MiniStepCard icon={BrainIcon} colorClass="bg-amber-100 text-amber-600" />

          <ConnectorLine />

          {/* Phone Screen */}
          <MiniStepCard icon={PhoneIcon} colorClass="bg-blue-100 text-blue-600" />

          <ConnectorLine />

          {/* End */}
          <MiniStepCard icon={CheckCircleIcon} colorClass="bg-gray-100 text-gray-600" />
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
          {t("journeys.help.slides.welcome.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("journeys.help.slides.welcome.description")}</p>
      </motion.div>
    </div>
  )
}
