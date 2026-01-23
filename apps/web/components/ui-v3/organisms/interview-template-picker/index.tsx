"use client"

import { useCallback, useState } from "react"

import { motion, type Variants } from "framer-motion"

import { useLocale, useTranslations } from "@/lib/i18n"
import { getInterviewTemplatesByCategory } from "@/lib/templates/interview-templates"
import {
  INTERVIEW_TEMPLATE_PICKER_CATEGORIES,
  type InterviewTemplatePickerCategoryWithAll,
  type InterviewTemplatePickerTemplate,
} from "@/types/interview-template-picker"

import { Checkbox } from "../../atoms/checkbox"
import { Heading } from "../../atoms/heading"
import { Label } from "../../atoms/label"
import { InterviewTemplateCategoryTabs } from "../../molecules/interview-template-category-tabs"
import { InterviewTemplatePickerCard } from "../../molecules/interview-template-picker-card"

// Animation variants
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
}

interface InterviewTemplatePickerProps {
  readonly onSelect: (template: InterviewTemplatePickerTemplate | null) => void
  readonly onSkipPreferenceChange?: (skip: boolean) => void
  readonly skipPreference?: boolean
}

export function InterviewTemplatePicker({
  onSelect,
  onSkipPreferenceChange,
  skipPreference = false,
}: InterviewTemplatePickerProps) {
  const t = useTranslations()
  const locale = useLocale()
  const [activeCategory, setActiveCategory] =
    useState<InterviewTemplatePickerCategoryWithAll>("all")
  const [dontShowAgain, setDontShowAgain] = useState(skipPreference)

  const filteredTemplates = getInterviewTemplatesByCategory(activeCategory, locale)

  const handleCategoryChange = useCallback((category: InterviewTemplatePickerCategoryWithAll) => {
    setActiveCategory(category)
  }, [])

  const handleDontShowAgainChange = useCallback(
    (checked: boolean) => {
      setDontShowAgain(checked)
      onSkipPreferenceChange?.(checked)
    },
    [onSkipPreferenceChange]
  )

  const handleStartFromScratch = useCallback(() => {
    onSelect(null)
  }, [onSelect])

  const handleSelectTemplate = useCallback(
    (template: InterviewTemplatePickerTemplate) => {
      onSelect(template)
    },
    [onSelect]
  )

  return (
    <motion.div
      className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {/* Header */}
      <motion.div
        className="mb-8 text-center"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
      >
        <Heading level={1} size="xl" className="mb-2">
          {t("interviewTemplates.picker.chooseTemplate")}
        </Heading>
        <p className="text-gray-500">{t("interviewTemplates.picker.subtitle")}</p>
      </motion.div>

      {/* Category Tabs */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.1 }}
      >
        <InterviewTemplateCategoryTabs
          categoryIds={INTERVIEW_TEMPLATE_PICKER_CATEGORIES}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
        />
      </motion.div>

      {/* Template Grid */}
      <motion.div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        key={activeCategory}
      >
        {/* Start from scratch - always first */}
        <motion.div variants={itemVariants}>
          <InterviewTemplatePickerCard template={null} onClick={handleStartFromScratch} isBlank />
        </motion.div>

        {/* Template cards */}
        {filteredTemplates.map((template) => (
          <motion.div key={template.id} variants={itemVariants}>
            <InterviewTemplatePickerCard
              template={template}
              onClick={() => handleSelectTemplate(template)}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Don't show again checkbox */}
      <motion.div
        className="mt-8 flex justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, delay: 0.3 }}
      >
        <Label className="flex cursor-pointer items-center gap-2 text-sm text-gray-500">
          <Checkbox checked={dontShowAgain} onCheckedChange={handleDontShowAgainChange} />
          <span>{t("interviewTemplates.picker.dontShowAgain")}</span>
        </Label>
      </motion.div>
    </motion.div>
  )
}
