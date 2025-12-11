"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { EmailTemplatePickerTemplate } from "@/types/email-template-picker"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import {
  BellIcon,
  CheckIcon,
  ClockIcon,
  EditIcon,
  MailIcon,
  PlusIcon,
  SendIcon,
} from "../atoms/icons"

interface EmailTemplatePickerCardProps {
  readonly template: EmailTemplatePickerTemplate | null
  readonly onClick: () => void
  readonly isBlank?: boolean
}

// Map icon names to components
const iconMap: Record<
  string,
  React.ComponentType<{ size?: "xs" | "sm" | "md" | "lg"; className?: string }>
> = {
  MailIcon,
  CheckIcon,
  CalendarIcon: ClockIcon,
  RefreshIcon: SendIcon,
  BellIcon,
  FileTextIcon: EditIcon,
  PlusIcon,
  ClockIcon,
  EditIcon,
  SendIcon,
}

export function EmailTemplatePickerCard({
  template,
  onClick,
  isBlank = false,
}: EmailTemplatePickerCardProps) {
  const t = useTranslations()
  const IconComponent = template ? iconMap[template.icon] || MailIcon : PlusIcon

  if (isBlank) {
    return (
      <Button
        variant="ghost"
        onClick={onClick}
        className={cn(
          "group relative h-auto w-full rounded-sm border-2 border-dashed bg-white p-5 text-left",
          "border-gray-300 transition-all duration-200",
          "hover:border-[#a800b7] hover:bg-purple-50/50"
        )}
      >
        <div className="flex flex-col items-start">
          {/* Icon */}
          <div
            className={cn(
              "mb-3 flex h-10 w-10 items-center justify-center rounded-sm",
              "bg-gray-100 text-gray-400",
              "transition-colors duration-200",
              "group-hover:bg-purple-100 group-hover:text-[#a800b7]"
            )}
          >
            <PlusIcon size="md" />
          </div>

          {/* Title */}
          <Heading level={3} size="sm" className="mb-1 text-gray-900 group-hover:text-purple-700">
            {t("emailTemplates.picker.startFromScratch")}
          </Heading>

          {/* Description */}
          <p className="text-sm text-gray-500">{t("emailTemplates.picker.blankCanvas")}</p>
        </div>
      </Button>
    )
  }

  if (!template) return null

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={cn(
        "group relative h-auto w-full rounded-sm border bg-white p-5 text-left",
        "border-gray-200 shadow-sm transition-all duration-200",
        "hover:border-purple-300 hover:shadow-md"
      )}
    >
      <div className="flex w-full flex-col items-start">
        {/* Icon */}
        <div
          className={cn(
            "mb-3 flex h-10 w-10 items-center justify-center rounded-sm",
            "bg-purple-100 text-[#a800b7]"
          )}
        >
          <IconComponent size="md" />
        </div>

        {/* Title */}
        <Heading
          level={3}
          size="sm"
          className="mb-1 text-gray-900 transition-colors duration-200 group-hover:text-purple-700"
        >
          {template.name}
        </Heading>

        {/* Description */}
        <p className="mb-3 line-clamp-2 text-sm text-gray-500">{template.description}</p>

        {/* Preview subject line */}
        <div className="w-full overflow-hidden">
          <span className="inline-flex w-full items-center truncate rounded-sm bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
            {template.previewSubject}
          </span>
        </div>
      </div>
    </Button>
  )
}
