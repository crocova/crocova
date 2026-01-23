"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { InterviewTemplateWithDetailsDto } from "@/types/interview-template"

import { Label } from "../atoms/label"
import { SearchableSelect, type SearchableSelectOption } from "../atoms/searchable-select"
import { CreateInterviewTemplateModal } from "./create-interview-template-modal"

// Special value for the "Add new template" option
const ADD_NEW_TEMPLATE_VALUE = "__add_new_template__"

interface InterviewTemplateSelectorProps {
  readonly value?: string | null
  readonly onChange: (templateId: string | null, template?: InterviewTemplateWithDetailsDto) => void
  readonly disabled?: boolean
  readonly error?: boolean
  readonly label?: string
  readonly showLabel?: boolean
  readonly placeholder?: string
  readonly className?: string
  /** Called after a new template is created */
  readonly onTemplateCreated?: (template: InterviewTemplateWithDetailsDto) => void
}

export function InterviewTemplateSelector({
  value,
  onChange,
  disabled = false,
  error = false,
  label,
  showLabel = true,
  placeholder,
  className,
  onTemplateCreated,
}: InterviewTemplateSelectorProps) {
  const { currentOrganization, isAdmin } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()
  const [templates, setTemplates] = useState<InterviewTemplateWithDetailsDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Check if user can create templates (Owner or Admin)
  const canCreateTemplate = isAdmin

  useEffect(() => {
    async function fetchTemplates() {
      if (!currentOrganization) return

      try {
        setIsLoading(true)
        const response = await apiClient.getInterviewTemplates(currentOrganization.id)
        // Handle both old format (array) and new format ({ data, meta })
        setTemplates(Array.isArray(response) ? response : response.data)
      } catch (err) {
        console.error("Failed to fetch interview templates:", err)
        notify.error(t("notifications.fetchFailed"))
      } finally {
        setIsLoading(false)
      }
    }

    fetchTemplates()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [currentOrganization])

  const handleChange = useCallback(
    (newValue: string | number | null) => {
      if (newValue === ADD_NEW_TEMPLATE_VALUE) {
        // Open modal instead of selecting
        setIsModalOpen(true)
        return
      }
      const template = templates.find((t) => t.id === newValue)
      onChange(newValue as string | null, template)
    },
    [onChange, templates]
  )

  const handleTemplateCreated = useCallback(
    (newTemplate: InterviewTemplateWithDetailsDto) => {
      // Add the new template to the list
      setTemplates((prev) => [newTemplate, ...prev])
      // Select it (pass both id and full template)
      onChange(newTemplate.id, newTemplate)
      // Close modal
      setIsModalOpen(false)
      // Notify parent if callback provided
      onTemplateCreated?.(newTemplate)
    },
    [onChange, onTemplateCreated]
  )

  const displayLabel = label || t("interviewTemplates.selector.label")
  const displayPlaceholder = isLoading
    ? t("common.loading")
    : placeholder || t("interviewTemplates.selector.placeholder")

  const options: SearchableSelectOption[] = useMemo(() => {
    const templateOptions = templates.map((template) => ({
      value: template.id,
      label: template.name,
      description: template.departmentName
        ? `${template.departmentName} • ${template.duration}min`
        : `${template.duration}min`,
    }))

    // Add "Create new template" option at the end if user has permission
    if (canCreateTemplate) {
      templateOptions.push({
        value: ADD_NEW_TEMPLATE_VALUE,
        label: `+ ${t("interviewTemplates.selector.createNew")}`,
        description: "",
      })
    }

    return templateOptions
  }, [templates, canCreateTemplate, t])

  // Get the currently selected template for display
  const selectedTemplate = useMemo(() => {
    if (!value) return null
    return templates.find((t) => t.id === value)
  }, [value, templates])

  return (
    <>
      <div className={cn("space-y-1.5", className)}>
        {showLabel && <Label className="text-sm font-medium text-gray-700">{displayLabel}</Label>}
        <SearchableSelect
          value={value ?? null}
          onChange={handleChange}
          options={options}
          placeholder={displayPlaceholder}
          searchPlaceholder={t("common.search")}
          emptyMessage={t("interviewTemplates.selector.noTemplates")}
          disabled={disabled || isLoading}
          isLoading={isLoading}
          error={error}
          size="md"
        />
        {selectedTemplate && (
          <p className="text-xs text-gray-500">
            {selectedTemplate.format === "VIDEO_CALL" && t("interviewTemplates.formats.VIDEO_CALL")}
            {selectedTemplate.format === "PHONE" && t("interviewTemplates.formats.PHONE")}
            {selectedTemplate.format === "IN_PERSON" && t("interviewTemplates.formats.IN_PERSON")}
            {" • "}
            {selectedTemplate.interviewerCount === 1
              ? t("interviewTemplates.form.oneOnOne")
              : t("interviewTemplates.form.panel", { count: selectedTemplate.interviewerCount })}
          </p>
        )}
      </div>

      <CreateInterviewTemplateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={handleTemplateCreated}
      />
    </>
  )
}
