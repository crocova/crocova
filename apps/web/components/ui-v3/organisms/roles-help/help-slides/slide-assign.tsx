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
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

// Sparkle pop animation
const sparklePop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: {
    scale: [0, 1.2, 1],
    opacity: [0, 1, 0],
    transition: { duration: 0.8, ease: "easeOut" as const },
  },
}

const MEMBERS = [
  { initials: "JD", name: "John D.", color: "#3B82F6" },
  { initials: "SM", name: "Sarah M.", color: "#EC4899" },
  { initials: "AK", name: "Alex K.", color: "#22C55E" },
]

export function SlideAssign() {
  const t = useTranslations()
  const [showMembers, setShowMembers] = useState(false)
  const [showPool, setShowPool] = useState(false)
  const [memberAssignments, setMemberAssignments] = useState<(string | null)[]>([null, null, null])
  const [showSparkle, setShowSparkle] = useState(false)
  const [animatingBadge, setAnimatingBadge] = useState<number | null>(null)

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []

    const runAnimation = () => {
      setShowMembers(false)
      setShowPool(false)
      setMemberAssignments([null, null, null])
      setShowSparkle(false)
      setAnimatingBadge(null)

      // Members card staggers in
      timeoutIds.push(setTimeout(() => setShowMembers(true), 300))

      // Role badges stagger in
      timeoutIds.push(setTimeout(() => setShowPool(true), 800))

      // Admin badge flies to first member
      timeoutIds.push(
        setTimeout(() => {
          setAnimatingBadge(0)
          setMemberAssignments((prev) => {
            const next = [...prev]
            next[0] = "Admin"
            return next
          })
        }, 1500)
      )

      // Hiring Mgr badge flies to second member
      timeoutIds.push(
        setTimeout(() => {
          setAnimatingBadge(1)
          setMemberAssignments((prev) => {
            const next = [...prev]
            next[1] = "Hiring Mgr"
            return next
          })
        }, 2500)
      )

      // Hiring Mgr badge duplicates to third member
      timeoutIds.push(
        setTimeout(() => {
          setAnimatingBadge(2)
          setMemberAssignments((prev) => {
            const next = [...prev]
            next[2] = "Hiring Mgr"
            return next
          })
        }, 3500)
      )

      // Sparkle particles
      timeoutIds.push(
        setTimeout(() => {
          setAnimatingBadge(null)
          setShowSparkle(true)
        }, 4300)
      )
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
        <div className="flex items-start gap-6">
          {/* Members list */}
          <motion.div
            variants={container}
            initial="hidden"
            animate={showMembers ? "show" : "hidden"}
            className="w-44 space-y-2"
          >
            {MEMBERS.map((member, index) => (
              <motion.div
                key={member.initials}
                variants={item}
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm"
              >
                <div
                  className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                  style={{ backgroundColor: member.color }}
                >
                  {member.initials}
                </div>
                <span className="flex-1 text-[10px] font-medium text-gray-800">{member.name}</span>
                {/* Assigned badge */}
                {memberAssignments[index] && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                    className={`rounded-full px-1.5 py-0.5 text-[8px] font-semibold ${
                      memberAssignments[index] === "Admin"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-purple-100 text-purple-700"
                    }`}
                  >
                    {memberAssignments[index]}
                  </motion.span>
                )}
              </motion.div>
            ))}
          </motion.div>

          {/* Role badge pool */}
          <motion.div
            variants={container}
            initial="hidden"
            animate={showPool ? "show" : "hidden"}
            className="flex flex-col gap-2 pt-1"
          >
            <motion.div
              variants={item}
              animate={{
                scale: animatingBadge === 0 ? [1, 0.8, 1] : 1,
                opacity: memberAssignments[0] ? 0.4 : 1,
              }}
              className="rounded-full bg-blue-100 px-3 py-1 text-[10px] font-semibold text-blue-700 shadow-sm"
            >
              Admin
            </motion.div>
            <motion.div
              variants={item}
              animate={{
                scale: animatingBadge === 1 || animatingBadge === 2 ? [1, 0.8, 1] : 1,
              }}
              className="rounded-full bg-purple-100 px-3 py-1 text-[10px] font-semibold text-purple-700 shadow-sm"
            >
              Hiring Mgr
            </motion.div>

            {/* Sparkle particles */}
            {showSparkle && (
              <>
                <motion.div
                  variants={sparklePop}
                  initial="hidden"
                  animate="show"
                  className="absolute top-8 right-16 h-2 w-2 rounded-full bg-purple-400"
                />
                <motion.div
                  variants={sparklePop}
                  initial="hidden"
                  animate="show"
                  transition={{ delay: 0.1 }}
                  className="absolute top-16 right-24 h-1.5 w-1.5 rounded-full bg-green-400"
                />
                <motion.div
                  variants={sparklePop}
                  initial="hidden"
                  animate="show"
                  transition={{ delay: 0.2 }}
                  className="absolute top-24 right-12 h-2 w-2 rounded-full bg-blue-400"
                />
                <motion.div
                  variants={sparklePop}
                  initial="hidden"
                  animate="show"
                  transition={{ delay: 0.15 }}
                  className="absolute top-32 right-20 h-1.5 w-1.5 rounded-full bg-amber-400"
                />
              </>
            )}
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
          {t("rolesManagement.help.slides.assign.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("rolesManagement.help.slides.assign.description")}
        </p>
      </motion.div>
    </div>
  )
}
