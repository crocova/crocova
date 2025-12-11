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

// Button click animation
const buttonClick: Variants = {
  idle: { scale: 1 },
  pressed: { scale: 0.9 },
}

// List item animation
const listItem: Variants = {
  hidden: { opacity: 0, x: -10, height: 0 },
  show: {
    opacity: 1,
    x: 0,
    height: "auto",
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
}

export function SlideRichEditor() {
  const t = useTranslations()
  const [displayText, setDisplayText] = useState("")
  const [showSelection, setShowSelection] = useState(false)
  const [isBold, setIsBold] = useState(false)
  const [boldClicked, setBoldClicked] = useState(false)
  const [isPurple, setIsPurple] = useState(false)
  const [colorClicked, setColorClicked] = useState(false)
  const [showList, setShowList] = useState(false)
  const [listClicked, setListClicked] = useState(false)
  const [visibleListItems, setVisibleListItems] = useState(0)
  const fullText = "Welcome to our team!"

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = []
    let typingInterval: NodeJS.Timeout | null = null

    const runAnimation = () => {
      // Reset
      setDisplayText("")
      setShowSelection(false)
      setIsBold(false)
      setBoldClicked(false)
      setIsPurple(false)
      setColorClicked(false)
      setShowList(false)
      setListClicked(false)
      setVisibleListItems(0)

      // Type text
      let i = 0
      typingInterval = setInterval(() => {
        setDisplayText(fullText.slice(0, i + 1))
        i++
        if (i >= fullText.length) {
          if (typingInterval) clearInterval(typingInterval)
          // Show selection
          timeoutIds.push(setTimeout(() => setShowSelection(true), 400))
          // Click bold
          timeoutIds.push(setTimeout(() => setBoldClicked(true), 900))
          timeoutIds.push(
            setTimeout(() => {
              setBoldClicked(false)
              setIsBold(true)
            }, 1100)
          )
          // Click color
          timeoutIds.push(setTimeout(() => setColorClicked(true), 1600))
          timeoutIds.push(
            setTimeout(() => {
              setColorClicked(false)
              setIsPurple(true)
            }, 1800)
          )
          // Click list
          timeoutIds.push(setTimeout(() => setListClicked(true), 2300))
          timeoutIds.push(
            setTimeout(() => {
              setListClicked(false)
              setShowList(true)
            }, 2500)
          )
          // Show list items one by one
          timeoutIds.push(setTimeout(() => setVisibleListItems(1), 2800))
          timeoutIds.push(setTimeout(() => setVisibleListItems(2), 3100))
          timeoutIds.push(setTimeout(() => setVisibleListItems(3), 3400))
        }
      }, 60)
    }

    runAnimation()
    const interval = setInterval(runAnimation, 6000)

    return () => {
      clearInterval(interval)
      if (typingInterval) clearInterval(typingInterval)
      timeoutIds.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="flex flex-col items-center">
      {/* Animation Area */}
      <div className="mb-8 flex h-48 w-full items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-amber-50/30 p-4">
        {/* eslint-disable crocova/no-hardcoded-text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="w-full max-w-sm"
        >
          {/* Editor Container */}
          <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
            {/* Toolbar */}
            <div className="flex items-center gap-1 border-b border-gray-100 px-2 py-1.5">
              {/* Bold button */}
              <motion.button
                variants={buttonClick}
                animate={boldClicked ? "pressed" : "idle"}
                className={`flex h-6 w-6 items-center justify-center rounded text-xs font-bold transition-colors ${
                  isBold ? "bg-purple-100 text-purple-700" : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                B
              </motion.button>

              {/* Italic button */}
              <div className="flex h-6 w-6 items-center justify-center rounded text-xs text-gray-500 italic hover:bg-gray-100">
                I
              </div>

              {/* Underline button */}
              <div className="flex h-6 w-6 items-center justify-center rounded text-xs text-gray-500 underline hover:bg-gray-100">
                U
              </div>

              <div className="mx-1 h-4 w-px bg-gray-200" />

              {/* Color button */}
              <motion.button
                variants={buttonClick}
                animate={colorClicked ? "pressed" : "idle"}
                className={`flex h-6 w-6 items-center justify-center rounded transition-colors ${
                  isPurple ? "bg-purple-100" : "hover:bg-gray-100"
                }`}
              >
                <div
                  className={`h-3 w-3 rounded-full border ${
                    isPurple ? "border-purple-400 bg-purple-500" : "border-gray-300 bg-gray-400"
                  }`}
                />
              </motion.button>

              <div className="mx-1 h-4 w-px bg-gray-200" />

              {/* List button */}
              <motion.button
                variants={buttonClick}
                animate={listClicked ? "pressed" : "idle"}
                className={`flex h-6 w-6 items-center justify-center rounded transition-colors ${
                  showList ? "bg-purple-100 text-purple-700" : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                <svg className="h-3 w-3" viewBox="0 0 12 12" fill="currentColor">
                  <circle cx="2" cy="3" r="1" />
                  <rect x="4" y="2.5" width="7" height="1" rx="0.5" />
                  <circle cx="2" cy="6" r="1" />
                  <rect x="4" y="5.5" width="7" height="1" rx="0.5" />
                  <circle cx="2" cy="9" r="1" />
                  <rect x="4" y="8.5" width="7" height="1" rx="0.5" />
                </svg>
              </motion.button>

              {/* Link button */}
              <motion.button
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 4 }}
                className="flex h-6 w-6 items-center justify-center rounded text-gray-500 hover:bg-gray-100"
              >
                <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor">
                  <path
                    d="M5 7a2.5 2.5 0 0 0 3.54.27l1.5-1.5a2.5 2.5 0 0 0-3.54-3.54L5.75 3"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M7 5a2.5 2.5 0 0 0-3.54-.27l-1.5 1.5a2.5 2.5 0 0 0 3.54 3.54L6.25 9"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </motion.button>
            </div>

            {/* Editor Content */}
            <div className="p-3">
              {/* Main text with selection highlight */}
              <div className="mb-3">
                <span
                  className={`text-sm ${isBold ? "font-bold" : ""} ${isPurple ? "text-purple-600" : "text-gray-800"} ${showSelection ? "bg-blue-100" : ""}`}
                >
                  {displayText}
                </span>
                {displayText.length < fullText.length && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="inline-block h-4 w-0.5 bg-gray-400"
                  />
                )}
              </div>

              {/* Bullet list */}
              {showList && (
                <motion.ul
                  variants={container}
                  initial="hidden"
                  animate="show"
                  className="ml-2 space-y-1"
                >
                  {visibleListItems >= 1 && (
                    <motion.li
                      variants={listItem}
                      className="flex items-center gap-2 text-xs text-gray-600"
                    >
                      <span className="h-1 w-1 rounded-full bg-gray-400" />
                      Competitive salary
                    </motion.li>
                  )}
                  {visibleListItems >= 2 && (
                    <motion.li
                      variants={listItem}
                      className="flex items-center gap-2 text-xs text-gray-600"
                    >
                      <span className="h-1 w-1 rounded-full bg-gray-400" />
                      Remote work
                    </motion.li>
                  )}
                  {visibleListItems >= 3 && (
                    <motion.li
                      variants={listItem}
                      className="flex items-center gap-2 text-xs text-gray-600"
                    >
                      <span className="h-1 w-1 rounded-full bg-gray-400" />
                      Health benefits
                    </motion.li>
                  )}
                </motion.ul>
              )}
            </div>
          </div>
        </motion.div>
        {/* eslint-enable crocova/no-hardcoded-text */}
      </div>

      {/* Text Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-center"
      >
        <Heading level={3} size="lg" className="mb-2 text-gray-900">
          {t("emailTemplates.help.slides.richEditor.title")}
        </Heading>
        <p className="max-w-md text-gray-600">
          {t("emailTemplates.help.slides.richEditor.description")}
        </p>
      </motion.div>
    </div>
  )
}
