"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { JourneyStepType } from "@/types/journey"
import { STEP_TYPE_META } from "@/types/journey"

import { Button } from "../../atoms/button"
import {
  BrainIcon,
  CalendarIcon,
  CheckCircleIcon,
  PhoneIcon,
  TriggerIcon,
  UsersIcon,
  VideoIcon,
} from "../../atoms/icons"
import { Modal } from "../../molecules/modal"

interface StepTypeSelectorProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onSelect: (type: JourneyStepType) => void
  readonly hasEndStep?: boolean
}

const STEP_TYPES: JourneyStepType[] = [
  "ANALYZE_CV",
  "AI_SCREEN_CALL",
  "AI_SCREEN_VIDEO",
  "SCHEDULE_INTERVIEW",
  "END",
]

// Step types that are disabled (coming soon)
const DISABLED_STEP_TYPES: JourneyStepType[] = ["AI_SCREEN_CALL", "AI_SCREEN_VIDEO"]

const StepIcons: Record<
  JourneyStepType,
  React.ComponentType<{ size?: "xs" | "sm" | "md" | "lg"; className?: string }>
> = {
  APPLICATION_RECEIVED: TriggerIcon, // Internal trigger step
  ANALYZE_CV: BrainIcon,
  AI_SCREEN_CALL: PhoneIcon,
  AI_SCREEN_VIDEO: VideoIcon,
  HIRING_MANAGER_SCREEN: UsersIcon,
  SCHEDULE_INTERVIEW: CalendarIcon,
  END: CheckCircleIcon,
}

export function StepTypeSelector({ isOpen, onClose, onSelect, hasEndStep }: StepTypeSelectorProps) {
  const t = useTranslations()
  // Filter out END if one already exists
  const availableStepTypes = hasEndStep ? STEP_TYPES.filter((t) => t !== "END") : STEP_TYPES

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("journeys.stepTypes.selectTitle")} size="md">
      <div className="mb-4">
        <p className="text-sm text-gray-500">{t("journeys.stepTypes.selectDescription")}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {availableStepTypes.map((type) => {
          const meta = STEP_TYPE_META[type]
          const Icon = StepIcons[type]
          const isDisabled = DISABLED_STEP_TYPES.includes(type)

          return (
            <Button
              type="button"
              variant="ghost"
              key={type}
              disabled={isDisabled}
              onClick={() => {
                if (!isDisabled) {
                  onSelect(type)
                  onClose()
                }
              }}
              className={cn(
                "relative flex h-auto flex-col items-start gap-3 rounded-sm border border-gray-200 p-4 text-left",
                "transition-all duration-150",
                isDisabled
                  ? "cursor-not-allowed opacity-60"
                  : "hover:border-purple-300 hover:bg-purple-50 hover:shadow-md",
                "focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none"
              )}
            >
              {/* Coming Soon badge */}
              {isDisabled && (
                <span className="absolute top-2 right-2 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                  {t("common.comingSoon")}
                </span>
              )}
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-sm",
                  meta.colorClass,
                  isDisabled && "opacity-50"
                )}
              >
                <Icon size="md" />
              </div>
              <div>
                <p className={cn("font-medium", isDisabled ? "text-gray-500" : "text-gray-900")}>
                  {meta.label}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">{meta.description}</p>
              </div>
            </Button>
          )
        })}
      </div>

      <div className="mt-6 flex justify-end">
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t("common.cancel")}
        </Button>
      </div>
    </Modal>
  )
}
