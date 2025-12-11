"use client"

import { useCallback, useState } from "react"

import type { DepartmentDto } from "@crocova/types"

import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Textarea } from "../atoms/textarea"
import { Modal, ModalBody, ModalFooter } from "./modal"

interface CreateDepartmentModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onCreated: (department: DepartmentDto) => void
}

interface FormErrors {
  name?: string
  description?: string
  general?: string
}

export function CreateDepartmentModal({ isOpen, onClose, onCreated }: CreateDepartmentModalProps) {
  const t = useTranslations()
  const { currentOrganization } = useOrganization()

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})

  const resetForm = useCallback(() => {
    setName("")
    setDescription("")
    setErrors({})
  }, [])

  const handleClose = useCallback(() => {
    resetForm()
    onClose()
  }, [resetForm, onClose])

  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {}

    if (!name.trim()) {
      newErrors.name = t("departments.validation.nameRequired")
    } else if (name.trim().length < 2) {
      newErrors.name = t("departments.validation.nameTooShort")
    } else if (name.trim().length > 100) {
      newErrors.name = t("departments.validation.nameTooLong")
    }

    if (description && description.length > 500) {
      newErrors.description = t("departments.validation.descriptionTooLong")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [name, description, t])

  const handleSubmit = useCallback(async () => {
    if (!currentOrganization) return
    if (!validate()) return

    setIsCreating(true)
    setErrors({})

    try {
      const newDepartment = await apiClient.createDepartment(currentOrganization.id, {
        name: name.trim(),
        description: description.trim() || undefined,
      })

      onCreated(newDepartment)
      resetForm()
    } catch (err) {
      console.error("Failed to create department:", err)
      setErrors({
        general: err instanceof Error ? err.message : t("departments.createError"),
      })
    } finally {
      setIsCreating(false)
    }
  }, [currentOrganization, name, description, validate, onCreated, resetForm, t])

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t("departments.create")} size="sm">
      <ModalBody>
        <p className="mb-4 text-sm text-gray-500">{t("departments.createSubtitle")}</p>

        {errors.general && (
          <div className="mb-4 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {errors.general}
          </div>
        )}

        <div className="space-y-4">
          {/* Name field */}
          <div className="space-y-1.5">
            <Label htmlFor="department-name" className="text-sm font-medium text-gray-700">
              {t("departments.name")} *
            </Label>
            <Input
              id="department-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("departments.namePlaceholder")}
              error={!!errors.name}
              disabled={isCreating}
              autoFocus
            />
            {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
          </div>

          {/* Description field */}
          <div className="space-y-1.5">
            <Label htmlFor="department-description" className="text-sm font-medium text-gray-700">
              {t("departments.description")}
              <span className="ml-1 font-normal text-gray-400">({t("common.optional")})</span>
            </Label>
            <Textarea
              id="department-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("departments.descriptionPlaceholder")}
              error={!!errors.description}
              disabled={isCreating}
              rows={3}
            />
            {errors.description && <p className="text-xs text-red-600">{errors.description}</p>}
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isCreating}>
          {t("common.cancel")}
        </Button>
        <Button onClick={handleSubmit} disabled={isCreating || !name.trim()}>
          {isCreating ? t("departments.creating") : t("common.create")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
