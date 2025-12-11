"use client"

import type { ComponentType } from "react"
import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import { BrainIcon, PhoneIcon, PlusIcon } from "../../../atoms/icons"

// Step card animation
const stepCard: Variants = {
  hidden: { scale: 0, opacity: 0, x: -20 },
  visible: {
    scale: 1,
    opacity: 1,
    x: 0,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
  exit: { scale: 0.8, opacity: 0 },
}

// Connector animation
const connectorAnim: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 0.2 },
  },
}

interface StepConfig {
  id: string
  icon: ComponentType<{ size?: "xs" | "sm" | "md" | "lg"; className?: string }>
  colorClass: string
}

const STEPS: StepConfig[] = [
  { id: "cv", icon: BrainIcon, colorClass: "bg-amber-100 text-amber-600" },
  { id: "phone", icon: PhoneIcon, colorClass: "bg-blue-100 text-blue-600" },
]

export function SlideSteps() {
  const t = useTranslations()
  const [visibleSteps, setVisibleSteps] = useState<string[]>([])
  const [dragStep, setDragStep] = useState<string | null>(null)

  // Animate steps appearing one by one
  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setVisibleSteps([])
      setDragStep(null)

      // Add first step
      timeoutIds.push(setTimeout(() => setVisibleSteps(["cv"]), 800))

      // Add second step
      timeoutIds.push(setTimeout(() => setVisibleSteps(["cv", "phone"]), 1800))

      // Show drag animation
      timeoutIds.push(setTimeout(() => setDragStep("phone"), 2800))

      // Complete drag
      timeoutIds.push(
        setTimeout(() => {
          setDragStep(null)
          setVisibleSteps(["phone", "cv"]) // Swapped order
        }, 3600)
      )
    }

    runAnimation()
    const interval = setInterval(runAnimation, 5500)

    return () => {
      clearInterval(interval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  const orderedSteps = visibleSteps.map((id) => STEPS.find((s) => s.id === id)!)

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-amber-50/30 p-6">
        <div className="flex items-center gap-2">
          {/* Steps */}
          <AnimatePresence mode="popLayout">
            {orderedSteps.map((step, index) => (
              <motion.div
                key={step.id}
                layout
                variants={stepCard}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex items-center gap-2"
              >
                {/* Connector before (except first) */}
                {index > 0 && (
                  <motion.div
                    variants={connectorAnim}
                    initial="hidden"
                    animate="visible"
                    className="h-0.5 w-6 origin-left bg-gray-300"
                  />
                )}

                {/* Step card */}
                <motion.div
                  animate={
                    dragStep === step.id
                      ? {
                          y: [-2, -8, -2],
                          rotate: [-1, 1, -1],
                        }
                      : {}
                  }
                  transition={{
                    duration: 0.8,
                    repeat: dragStep === step.id ? 1 : 0,
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-sm ${
                    dragStep === step.id ? "shadow-lg ring-2 ring-purple-200" : ""
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${step.colorClass}`}
                  >
                    <step.icon size="sm" />
                  </div>
                </motion.div>

                {/* Connector after last step before add button */}
                {index === orderedSteps.length - 1 && (
                  <motion.div
                    variants={connectorAnim}
                    initial="hidden"
                    animate="visible"
                    className="h-0.5 w-6 origin-left bg-gray-300"
                  />
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Add Step Button */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: 1,
              opacity: 1,
            }}
            className="flex flex-col items-center gap-1.5 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-3 py-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white">
              <PlusIcon size="sm" className="text-gray-400" />
            </div>
          </motion.div>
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
          {t("journeys.help.slides.steps.title")}
        </Heading>
        <p className="max-w-md text-gray-600">{t("journeys.help.slides.steps.description")}</p>
      </motion.div>
    </div>
  )
}
