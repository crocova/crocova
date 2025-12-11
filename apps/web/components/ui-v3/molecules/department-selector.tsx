"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import type { DepartmentDto, DepartmentWithCountDto } from "@crocova/types"

import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Label } from "../atoms/label"
import { SearchableSelect, type SearchableSelectOption } from "../atoms/searchable-select"
import { CreateDepartmentModal } from "./create-department-modal"

// Special value for the "Add new department" option
const ADD_NEW_DEPARTMENT_VALUE = "__add_new_department__"

interface DepartmentSelectorProps {
  readonly value?: string | null
  readonly onChange: (departmentId: string | null, departmentName?: string) => void
  readonly disabled?: boolean
  readonly error?: boolean
  readonly label?: string
  readonly showLabel?: boolean
  readonly placeholder?: string
  readonly className?: string
  /** Called after a new department is created */
  readonly onDepartmentCreated?: (department: DepartmentDto) => void
}

export function DepartmentSelector({
  value,
  onChange,
  disabled = false,
  error = false,
  label,
  showLabel = true,
  placeholder,
  className,
  onDepartmentCreated,
}: DepartmentSelectorProps) {
  const { currentOrganization, isAdmin } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()
  const [departments, setDepartments] = useState<DepartmentWithCountDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Check if user can create departments (Owner or Admin)
  const canCreateDepartment = isAdmin

  useEffect(() => {
    async function fetchDepartments() {
      if (!currentOrganization) return

      try {
        setIsLoading(true)
        const data = await apiClient.getDepartments(currentOrganization.id)
        setDepartments(data)
      } catch (err) {
        console.error("Failed to fetch departments:", err)
        notify.error(t("notifications.fetchFailed"))
      } finally {
        setIsLoading(false)
      }
    }

    fetchDepartments()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [currentOrganization])

  const handleChange = useCallback(
    (newValue: string | number | null) => {
      if (newValue === ADD_NEW_DEPARTMENT_VALUE) {
        // Open modal instead of selecting
        setIsModalOpen(true)
        return
      }
      const dept = departments.find((d) => d.id === newValue)
      onChange(newValue as string | null, dept?.name)
    },
    [onChange, departments]
  )

  const handleDepartmentCreated = useCallback(
    (newDepartment: DepartmentDto) => {
      // Add the new department to the list
      setDepartments((prev) => [...prev, { ...newDepartment, jobPostingCount: 0 }])
      // Select it (pass both id and name)
      onChange(newDepartment.id, newDepartment.name)
      // Close modal
      setIsModalOpen(false)
      // Notify parent if callback provided
      onDepartmentCreated?.(newDepartment)
    },
    [onChange, onDepartmentCreated]
  )

  const displayLabel = label || t("jobPostings.form.department")
  const displayPlaceholder = isLoading
    ? t("common.loading")
    : placeholder || t("jobPostings.form.departmentPlaceholder")

  const options: SearchableSelectOption[] = useMemo(() => {
    const departmentOptions = departments.map((dept) => ({
      value: dept.id,
      label: dept.name,
    }))

    // Add "Create new department" option at the end if user has permission
    if (canCreateDepartment) {
      departmentOptions.push({
        value: ADD_NEW_DEPARTMENT_VALUE,
        label: `+ ${t("departments.addNew")}`,
      })
    }

    return departmentOptions
  }, [departments, canCreateDepartment, t])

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
          emptyMessage={t("common.noResults")}
          disabled={disabled || isLoading}
          isLoading={isLoading}
          error={error}
          size="md"
        />
      </div>

      <CreateDepartmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={handleDepartmentCreated}
      />
    </>
  )
}
