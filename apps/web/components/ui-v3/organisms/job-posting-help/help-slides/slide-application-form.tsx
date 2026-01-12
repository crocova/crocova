"use client"

import { useEffect, useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../../../atoms/heading"
import {
  CheckCircleIcon,
  DragHandleIcon,
  EmailIcon,
  PhoneIcon,
  PlusIcon,
  UsersIcon,
} from "../../../atoms/icons"

// Simple document icon for demo animation
function DocumentIcon({ className }: { readonly className?: string }) {
  return (
    <svg
      className={className}
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  )
}

// Field card animation
const fieldCard: Variants = {
  hidden: { scale: 0, opacity: 0, y: 20 },
  visible: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 400, damping: 25 },
  },
  exit: { scale: 0.8, opacity: 0 },
}

interface FieldItem {
  id: string
  icon: React.ComponentType<{ size?: "xs" | "sm" | "md" | "lg"; className?: string }>
  label: string
  required: boolean
  colorClass: string
  isDocIcon?: boolean
}

// Demo field data for animation - not user-facing content
/* eslint-disable crocova/no-hardcoded-text */
const FIXED_FIELDS: FieldItem[] = [
  {
    id: "name",
    icon: UsersIcon,
    label: "Name",
    required: true,
    colorClass: "bg-blue-100 text-blue-600",
  },
  {
    id: "email",
    icon: EmailIcon,
    label: "Email",
    required: true,
    colorClass: "bg-green-100 text-green-600",
  },
  {
    id: "cv",
    icon: UsersIcon,
    label: "Resume",
    required: true,
    colorClass: "bg-amber-100 text-amber-600",
    isDocIcon: true,
  },
]
/* eslint-enable crocova/no-hardcoded-text */

export function SlideApplicationForm() {
  const t = useTranslations()
  const [visibleFields, setVisibleFields] = useState<string[]>([])
  const [showPhone, setShowPhone] = useState(false)
  const [showCustom, setShowCustom] = useState(false)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [customRequired, setCustomRequired] = useState(false)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      // Reset
      setVisibleFields([])
      setShowPhone(false)
      setShowCustom(false)
      setDragIndex(null)
      setCustomRequired(false)

      // Show fields one by one
      timeoutIds.push(setTimeout(() => setVisibleFields(["name"]), 400))
      timeoutIds.push(setTimeout(() => setVisibleFields(["name", "email"]), 700))
      timeoutIds.push(setTimeout(() => setVisibleFields(["name", "email", "cv"]), 1000))

      // Show phone field
      timeoutIds.push(setTimeout(() => setShowPhone(true), 1500))

      // Show custom field
      timeoutIds.push(setTimeout(() => setShowCustom(true), 2200))

      // Drag animation
      timeoutIds.push(setTimeout(() => setDragIndex(4), 2800))
      timeoutIds.push(setTimeout(() => setDragIndex(null), 3400))

      // Toggle required
      timeoutIds.push(setTimeout(() => setCustomRequired(true), 3800))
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
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-amber-50/30 p-4">
        <div className="flex w-full max-w-sm flex-col gap-2">
          {/* Header - Demo content */}
          {/* eslint-disable crocova/no-hardcoded-text */}
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Application Fields</span>
            <motion.div
              animate={{
                scale: showCustom ? 1 : [1, 1.1, 1],
              }}
              transition={{ duration: 1, repeat: showCustom ? 0 : Infinity }}
              className="flex items-center gap-1 rounded-md bg-purple-100 px-2 py-1 text-[10px] font-medium text-purple-700"
            >
              <PlusIcon size="xs" />
              Add Field
            </motion.div>
          </div>
          {/* eslint-enable crocova/no-hardcoded-text */}

          {/* Fields list */}
          <div className="flex flex-col gap-1.5">
            <AnimatePresence mode="popLayout">
              {/* Fixed fields */}
              {FIXED_FIELDS.filter((f) => visibleFields.includes(f.id)).map((field, _index) => (
                <motion.div
                  key={field.id}
                  layout
                  variants={fieldCard}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 shadow-sm"
                >
                  <DragHandleIcon size="xs" className="text-gray-300" />
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded ${field.colorClass}`}
                  >
                    {field.isDocIcon ? <DocumentIcon /> : <field.icon size="xs" />}
                  </div>
                  <span className="flex-1 text-xs font-medium text-gray-700">{field.label}</span>
                  <CheckCircleIcon size="xs" className="text-green-500" />
                </motion.div>
              ))}

              {/* Phone field */}
              {showPhone && (
                <motion.div
                  key="phone"
                  layout
                  variants={fieldCard}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 shadow-sm"
                >
                  <DragHandleIcon size="xs" className="text-gray-300" />
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-cyan-100 text-cyan-600">
                    <PhoneIcon size="xs" />
                  </div>
                  <span className="flex-1 text-xs font-medium text-gray-700">Phone</span>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex h-4 w-8 items-center rounded-full bg-purple-500 px-0.5"
                  >
                    <motion.div
                      initial={{ x: 0 }}
                      animate={{ x: 12 }}
                      className="h-3 w-3 rounded-full bg-white"
                    />
                  </motion.div>
                </motion.div>
              )}

              {/* Custom field */}
              {showCustom && (
                <motion.div
                  key="custom"
                  layout
                  variants={fieldCard}
                  initial="hidden"
                  animate={dragIndex === 4 ? { y: [-2, -8, -2], rotate: [-1, 1, -1] } : "visible"}
                  exit="exit"
                  transition={dragIndex === 4 ? { duration: 0.6 } : undefined}
                  className={`flex items-center gap-2 rounded-lg border bg-white px-2.5 py-1.5 shadow-sm ${
                    dragIndex === 4
                      ? "border-purple-300 shadow-lg ring-2 ring-purple-200"
                      : "border-gray-200"
                  }`}
                >
                  <DragHandleIcon
                    size="xs"
                    className={dragIndex === 4 ? "text-purple-400" : "text-gray-300"}
                  />
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-100 text-purple-600">
                    <span className="text-[10px] font-bold">Aa</span>
                  </div>
                  <span className="flex-1 text-xs font-medium text-gray-700">Experience</span>
                  {/* Required toggle */}
                  <motion.div
                    className="flex h-4 w-8 items-center rounded-full px-0.5"
                    animate={{
                      backgroundColor: customRequired ? "#a855f7" : "#d1d5db",
                    }}
                  >
                    <motion.div
                      animate={{ x: customRequired ? 12 : 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="h-3 w-3 rounded-full bg-white"
                    />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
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
          {t("jobPostings.help.slides.applicationForm.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("jobPostings.help.slides.applicationForm.description")}
        </p>
      </motion.div>
    </div>
  )
}
