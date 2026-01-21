"use client"

import { useState } from "react"

import { AnimatePresence, motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import {
  DEFAULT_CANDIDATE_MESSAGE,
  DEFAULT_INTERVIEWER_MESSAGE,
  PRESET_REMINDERS,
  REMINDER_VARIABLES,
  type ReminderSettings,
} from "@/types/reminder-settings"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { ChevronIcon, HelpCircleIcon, PlusIcon, UserIcon, UsersIcon } from "../atoms/icons"
import { ReminderChip } from "../atoms/reminder-chip"
import { SimpleRichTextEditor } from "../atoms/simple-rich-text-editor"
import { Switch } from "../atoms/switch"
import { AddReminderModal } from "../molecules/add-reminder-modal"
import { CardContainer } from "../molecules/card-container"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { ReminderTimeline } from "../molecules/reminder-timeline"
import { EditorHeader } from "../organisms/editor-header"
import { RemindersHelpModal } from "../organisms/reminders-help/reminders-help-modal"

// Staggered container animation
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

// Individual section animation: fade + slide up
const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 30 },
  },
}

interface RemindersSettingsTemplateProps {
  readonly settings: ReminderSettings
  readonly isLoading: boolean
  readonly isSaving: boolean
  readonly hasChanges: boolean
  readonly onSettingsChange: (settings: ReminderSettings) => void
  readonly onSave: () => void
  readonly onBack: () => void
}

export function RemindersSettingsTemplate({
  settings,
  isLoading,
  isSaving,
  hasChanges,
  onSettingsChange,
  onSave,
  onBack,
}: RemindersSettingsTemplateProps) {
  const t = useTranslations()
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)
  const [showHelpModal, setShowHelpModal] = useState(false)

  // Check if a preset reminder is selected
  const isPresetSelected = (hoursBefore: number) =>
    settings.reminders.some((r) => Math.abs(r.hoursBefore - hoursBefore) < 0.01)

  // Get custom reminders (non-preset)
  const customReminders = settings.reminders.filter(
    (r) => !PRESET_REMINDERS.some((p) => Math.abs(p.hoursBefore - r.hoursBefore) < 0.01)
  )

  // Toggle a preset reminder
  const handleTogglePreset = (hoursBefore: number) => {
    if (!settings.enabled) return

    const exists = isPresetSelected(hoursBefore)
    const newReminders = exists
      ? settings.reminders.filter((r) => Math.abs(r.hoursBefore - hoursBefore) >= 0.01)
      : [...settings.reminders, { hoursBefore }]

    onSettingsChange({
      ...settings,
      reminders: newReminders.sort((a, b) => b.hoursBefore - a.hoursBefore),
    })
  }

  // Add a custom reminder
  const handleAddCustom = (hoursBefore: number) => {
    onSettingsChange({
      ...settings,
      reminders: [...settings.reminders, { hoursBefore }].sort(
        (a, b) => b.hoursBefore - a.hoursBefore
      ),
    })
  }

  // Remove a custom reminder
  const handleRemoveCustom = (hoursBefore: number) => {
    onSettingsChange({
      ...settings,
      reminders: settings.reminders.filter((r) => Math.abs(r.hoursBefore - hoursBefore) >= 0.01),
    })
  }

  // Toggle enabled state
  const handleToggleEnabled = () => {
    onSettingsChange({
      ...settings,
      enabled: !settings.enabled,
    })
  }

  // Toggle recipient
  const handleToggleRecipient = (recipient: "candidates" | "interviewers") => {
    onSettingsChange({
      ...settings,
      recipients: {
        ...settings.recipients,
        [recipient]: !settings.recipients[recipient],
      },
    })
  }

  // Toggle quiet hours
  const handleToggleQuietHours = () => {
    onSettingsChange({
      ...settings,
      quietHours: {
        ...settings.quietHours,
        enabled: !settings.quietHours?.enabled,
        startHour: settings.quietHours?.startHour ?? 22,
        endHour: settings.quietHours?.endHour ?? 7,
      },
    })
  }

  // Format hour for display
  const formatHour = (hour: number) => `${hour}:00`

  return (
    <>
      {/* EditorHeader - sticky at top */}
      <EditorHeader
        title={t("reminders.title")}
        subtitle={t("reminders.subtitle")}
        onBack={onBack}
        cancelAction={{
          label: t("common.cancel"),
          onClick: onBack,
          disabled: isLoading || isSaving,
          variant: "ghost",
          className: "text-gray-600 hover:text-gray-900",
        }}
        saveAction={{
          label: hasChanges ? t("common.saveChanges") : t("common.saved"),
          loadingLabel: t("common.saving"),
          onClick: onSave,
          disabled: isLoading || !hasChanges || isSaving,
          isLoading: isSaving,
          variant: "default",
          className: "bg-[#a801b7] hover:bg-[#8a0196] text-white",
        }}
      />

      {/* Content */}
      <div className="p-8">
        <CardContainer padding="lg" shadow="sm" className="max-w-2xl">
          <motion.div
            className="space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Form Header with Help Button */}
            <motion.div
              variants={sectionVariants}
              className="flex items-start justify-between border-b border-gray-100 pb-4"
            >
              <div>
                <Heading level={3} size="sm" className="text-gray-900">
                  {t("reminders.title")}
                </Heading>
                <p className="mt-1 text-sm text-gray-500">{t("reminders.subtitle")}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowHelpModal(true)}
                className="gap-1.5 text-gray-400 hover:text-gray-600"
              >
                <HelpCircleIcon size="sm" />
                <span>{t("common.help")}</span>
              </Button>
            </motion.div>

            {/* Enable/Disable Toggle */}
            <motion.div variants={sectionVariants} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="space-y-0.5">
                  <span className="text-sm font-medium text-gray-900">
                    {t("reminders.enableReminders")}
                  </span>
                  <p className="text-xs text-gray-500">{t("reminders.enableRemindersHint")}</p>
                </div>
              </div>
              {isLoading ? (
                <SkeletonBox className="h-6 w-11 rounded-full" />
              ) : (
                <Switch checked={settings.enabled} onChange={handleToggleEnabled} size="md" />
              )}
            </motion.div>

            <motion.div variants={sectionVariants} className="border-t border-gray-100" />

            {/* Visual Timeline */}
            <AnimatePresence mode="wait">
              {!isLoading && settings.enabled && settings.reminders.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="rounded-sm bg-gray-50 p-4">
                    <ReminderTimeline reminders={settings.reminders} />
                  </div>
                  <div className="mt-6 border-t border-gray-100" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* When to Send Reminders */}
            <motion.div variants={sectionVariants} className="space-y-4">
              <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                {t("reminders.whenToSend")}
              </span>

              {/* Preset chips grid */}
              <div className="grid grid-cols-2 gap-3">
                {PRESET_REMINDERS.map((preset) => (
                  <ReminderChip
                    key={preset.hoursBefore}
                    hoursBefore={preset.hoursBefore}
                    selected={!isLoading && isPresetSelected(preset.hoursBefore)}
                    onToggle={() => handleTogglePreset(preset.hoursBefore)}
                    disabled={isLoading || !settings.enabled}
                  />
                ))}
              </div>

              {/* Custom reminders */}
              {!isLoading && customReminders.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    {t("reminders.customReminders")}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {customReminders.map((reminder) => (
                      <ReminderChip
                        key={reminder.hoursBefore}
                        hoursBefore={reminder.hoursBefore}
                        selected={true}
                        onToggle={() => handleRemoveCustom(reminder.hoursBefore)}
                        onRemove={() => handleRemoveCustom(reminder.hoursBefore)}
                        isCustom
                        disabled={!settings.enabled}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Add custom button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsAddModalOpen(true)}
                disabled={isLoading || !settings.enabled}
                className="flex items-center gap-1.5 text-gray-600 hover:text-gray-900"
              >
                <PlusIcon size="xs" />
                {t("reminders.addCustom")}
              </Button>
            </motion.div>

            <motion.div variants={sectionVariants} className="border-t border-gray-100" />

            {/* Who Receives Reminders */}
            <motion.div variants={sectionVariants} className="space-y-4">
              <span className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                {t("reminders.whoReceives")}
              </span>

              <div className="space-y-3">
                {/* Candidates toggle + inline editor */}
                <div className="overflow-hidden rounded-sm border border-gray-100 bg-gray-50/50">
                  {/* Toggle row */}
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-sm border border-gray-200 bg-white">
                        <UserIcon size="sm" className="text-gray-600" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-sm font-medium text-gray-900">
                          {t("reminders.candidates")}
                        </span>
                        <p className="text-xs text-gray-500">{t("reminders.candidatesHint")}</p>
                      </div>
                    </div>
                    {isLoading ? (
                      <SkeletonBox className="h-6 w-11 rounded-full" />
                    ) : (
                      <Switch
                        checked={settings.recipients.candidates}
                        onChange={() => handleToggleRecipient("candidates")}
                        disabled={!settings.enabled}
                        size="md"
                      />
                    )}
                  </div>

                  {/* Expandable editor */}
                  <AnimatePresence>
                    {!isLoading && settings.enabled && settings.recipients.candidates && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pt-1 pb-4">
                          <SimpleRichTextEditor
                            value={settings.candidateMessageTemplate || DEFAULT_CANDIDATE_MESSAGE}
                            onChange={(html) =>
                              onSettingsChange({
                                ...settings,
                                candidateMessageTemplate: html,
                              })
                            }
                            variables={REMINDER_VARIABLES}
                            placeholder={t("reminders.messagePlaceholder")}
                            minHeight="140px"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Interviewers toggle + inline editor */}
                <div className="overflow-hidden rounded-sm border border-gray-100 bg-gray-50/50">
                  {/* Toggle row */}
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-sm border border-gray-200 bg-white">
                        <UsersIcon size="sm" className="text-gray-600" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-sm font-medium text-gray-900">
                          {t("reminders.interviewers")}
                        </span>
                        <p className="text-xs text-gray-500">{t("reminders.interviewersHint")}</p>
                      </div>
                    </div>
                    {isLoading ? (
                      <SkeletonBox className="h-6 w-11 rounded-full" />
                    ) : (
                      <Switch
                        checked={settings.recipients.interviewers}
                        onChange={() => handleToggleRecipient("interviewers")}
                        disabled={!settings.enabled}
                        size="md"
                      />
                    )}
                  </div>

                  {/* Expandable editor */}
                  <AnimatePresence>
                    {!isLoading && settings.enabled && settings.recipients.interviewers && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pt-1 pb-4">
                          <SimpleRichTextEditor
                            value={
                              settings.interviewerMessageTemplate || DEFAULT_INTERVIEWER_MESSAGE
                            }
                            onChange={(html) =>
                              onSettingsChange({
                                ...settings,
                                interviewerMessageTemplate: html,
                              })
                            }
                            variables={REMINDER_VARIABLES}
                            placeholder={t("reminders.messagePlaceholder")}
                            minHeight="140px"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            <motion.div variants={sectionVariants} className="border-t border-gray-100" />

            {/* Advanced Options (collapsible) */}
            <motion.div variants={sectionVariants}>
              <Button
                variant="ghost"
                onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                className="-mx-2 flex h-auto w-full items-center justify-between px-2 py-2"
              >
                <span className="text-sm font-medium text-gray-900">
                  {t("reminders.advancedOptions")}
                </span>
                <ChevronIcon
                  size="sm"
                  direction={isAdvancedOpen ? "up" : "down"}
                  className="text-gray-400"
                />
              </Button>

              <AnimatePresence>
                {isAdvancedOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-4 pt-4">
                      {/* Quiet Hours */}
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-sm font-medium text-gray-900">
                            {t("reminders.quietHours")}
                          </span>
                          <p className="text-xs text-gray-500">{t("reminders.quietHoursHint")}</p>
                        </div>
                        {isLoading ? (
                          <SkeletonBox className="h-6 w-11 rounded-full" />
                        ) : (
                          <Switch
                            checked={settings.quietHours?.enabled ?? false}
                            onChange={handleToggleQuietHours}
                            disabled={!settings.enabled}
                            size="md"
                          />
                        )}
                      </div>

                      {!isLoading && settings.quietHours?.enabled && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex items-center gap-2 pl-1 text-sm text-gray-600"
                        >
                          <span>{t("reminders.from")}</span>
                          <span className="font-medium">
                            {formatHour(settings.quietHours.startHour)}
                          </span>
                          <span>{t("reminders.to")}</span>
                          <span className="font-medium">
                            {formatHour(settings.quietHours.endHour)}
                          </span>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Bottom Save Button */}
            <motion.div
              variants={sectionVariants}
              className="flex justify-end border-t border-gray-100 pt-6"
            >
              <Button
                type="button"
                size="sm"
                onClick={onSave}
                disabled={isLoading || !hasChanges || isSaving}
                className="bg-[#a801b7] text-white hover:bg-[#8a0196]"
              >
                {isSaving && t("common.saving")}
                {!isSaving && hasChanges && t("common.saveChanges")}
                {!isSaving && !hasChanges && t("common.saved")}
              </Button>
            </motion.div>
          </motion.div>
        </CardContainer>
      </div>

      {/* Add Reminder Modal */}
      <AddReminderModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddCustom}
        existingReminders={settings.reminders.map((r) => r.hoursBefore)}
      />

      {/* Help Modal */}
      <RemindersHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </>
  )
}
