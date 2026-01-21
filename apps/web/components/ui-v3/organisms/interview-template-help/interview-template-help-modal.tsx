"use client"

import { useState } from "react"

import { AnimatePresence, motion } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { ChevronLeftIcon, ChevronRightIcon } from "../../atoms/icons"
import { Modal } from "../../molecules/modal"
import {
  SlideDescription,
  SlideFormat,
  SlideInterviewers,
  SlideReady,
  SlideWelcome,
} from "./help-slides"

interface InterviewTemplateHelpModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
}

// Slide components array
const SLIDES = [SlideWelcome, SlideFormat, SlideInterviewers, SlideDescription, SlideReady]

// Slide transition variants
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 100 : -100,
    opacity: 0,
  }),
}

export function InterviewTemplateHelpModal({ isOpen, onClose }: InterviewTemplateHelpModalProps) {
  const t = useTranslations()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [direction, setDirection] = useState(0)

  const totalSlides = SLIDES.length
  const isFirstSlide = currentSlide === 0
  const isLastSlide = currentSlide === totalSlides - 1

  const goToSlide = (index: number) => {
    setDirection(index > currentSlide ? 1 : -1)
    setCurrentSlide(index)
  }

  const goNext = () => {
    if (!isLastSlide) {
      setDirection(1)
      setCurrentSlide((prev) => prev + 1)
    }
  }

  const goPrev = () => {
    if (!isFirstSlide) {
      setDirection(-1)
      setCurrentSlide((prev) => prev - 1)
    }
  }

  const handleClose = () => {
    // Reset to first slide when closing
    setCurrentSlide(0)
    setDirection(0)
    onClose()
  }

  const CurrentSlideComponent = SLIDES[currentSlide]

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="lg">
      <div className="flex flex-col">
        {/* Progress Indicator */}
        <div className="mb-6 flex justify-center gap-2">
          {SLIDES.map((_, index) => (
            <Button
              key={`slide-${index}`}
              type="button"
              variant="ghost"
              onClick={() => goToSlide(index)}
              className={cn(
                "h-2 min-w-0 rounded-full p-0 transition-all duration-300",
                index === currentSlide
                  ? "w-8 bg-purple-600 hover:bg-purple-600"
                  : "w-2 bg-gray-300 hover:bg-gray-400"
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Slide Content */}
        <div className="relative min-h-[340px] overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
              }}
            >
              <CurrentSlideComponent />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
          {/* Skip button */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700"
          >
            {t("interviewTemplates.help.navigation.skip")}
          </Button>

          {/* Navigation buttons */}
          <div className="flex items-center gap-2">
            {/* Back button */}
            {!isFirstSlide && (
              <Button type="button" variant="outline" size="sm" onClick={goPrev} className="gap-1">
                <ChevronLeftIcon size="xs" />
                {t("interviewTemplates.help.navigation.back")}
              </Button>
            )}

            {/* Next / Get Started button */}
            {isLastSlide ? (
              <Button
                type="button"
                size="sm"
                onClick={handleClose}
                className="gap-1 bg-purple-600 hover:bg-purple-700"
              >
                {t("interviewTemplates.help.navigation.getStarted")}
                <ChevronRightIcon size="xs" />
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={goNext}
                className="gap-1 bg-purple-600 hover:bg-purple-700"
              >
                {t("interviewTemplates.help.navigation.next")}
                <ChevronRightIcon size="xs" />
              </Button>
            )}
          </div>
        </div>

        {/* Slide counter */}
        <div className="mt-3 text-center text-xs text-gray-400">
          {currentSlide + 1} / {totalSlides}
        </div>
      </div>
    </Modal>
  )
}
