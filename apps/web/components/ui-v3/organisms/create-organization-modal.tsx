"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import type { CountryDto, OrganizationDto } from "@crocova/types"

import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { SearchableSelect, type SearchableSelectOption } from "../atoms/searchable-select"
import { Modal, ModalBody, ModalFooter } from "../molecules/modal"

interface CreateOrganizationModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onCreated?: (organization: OrganizationDto) => void
}

interface FormErrors {
  name?: string
  country?: string
  general?: string
}

export function CreateOrganizationModal({
  isOpen,
  onClose,
  onCreated,
}: CreateOrganizationModalProps) {
  const t = useTranslations()
  const notify = useNotification()
  const { createOrganization } = useOrganization()

  const [name, setName] = useState("")
  const [countryId, setCountryId] = useState<string | null>(null)
  const [defaultLocale, setDefaultLocale] = useState<string>("en")
  const [isCreating, setIsCreating] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})

  // Country data
  const [countries, setCountries] = useState<CountryDto[]>([])
  const [isLoadingCountries, setIsLoadingCountries] = useState(true)

  // Fetch countries on mount
  useEffect(() => {
    async function fetchCountries() {
      try {
        setIsLoadingCountries(true)
        const data = await apiClient.getCountries()
        setCountries(data)
      } catch (err) {
        console.error("Failed to fetch countries:", err)
        notify.error(t("notifications.fetchFailed"))
      } finally {
        setIsLoadingCountries(false)
      }
    }
    if (isOpen) {
      fetchCountries()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [isOpen])

  const countryOptions: SearchableSelectOption[] = useMemo(
    () => countries.map((c) => ({ value: c.id, label: c.name })),
    [countries]
  )

  const localeOptions: SearchableSelectOption[] = useMemo(
    () => [
      { value: "en", label: t("organization.languages.en") },
      { value: "es", label: t("organization.languages.es") },
      { value: "pt-BR", label: t("organization.languages.pt-BR") },
    ],
    [t]
  )

  const resetForm = useCallback(() => {
    setName("")
    setCountryId(null)
    setDefaultLocale("en")
    setErrors({})
  }, [])

  const handleClose = useCallback(() => {
    resetForm()
    onClose()
  }, [resetForm, onClose])

  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {}

    if (!name.trim()) {
      newErrors.name = t("organization.validation.nameRequired")
    } else if (name.trim().length < 2) {
      newErrors.name = t("organization.validation.nameTooShort")
    } else if (name.trim().length > 100) {
      newErrors.name = t("organization.validation.nameTooLong")
    }

    if (!countryId) {
      newErrors.country = t("organization.validation.countryRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [name, countryId, t])

  const handleSubmit = useCallback(async () => {
    if (!validate()) return

    setIsCreating(true)
    setErrors({})

    try {
      const newOrg = await createOrganization({
        name: name.trim(),
        countryId: countryId!,
        defaultLocale,
      })

      onCreated?.(newOrg)
      handleClose()
    } catch (err) {
      console.error("Failed to create organization:", err)
      setErrors({
        general: err instanceof Error ? err.message : t("organization.createError"),
      })
    } finally {
      setIsCreating(false)
    }
  }, [validate, name, countryId, defaultLocale, createOrganization, onCreated, handleClose, t])

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t("organization.createTitle")} size="md">
      <ModalBody>
        <p className="mb-4 text-sm text-gray-500">{t("organization.createSubtitle")}</p>

        {errors.general && (
          <div className="mb-4 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {errors.general}
          </div>
        )}

        <div className="space-y-4">
          {/* Name field */}
          <div className="space-y-1.5">
            <Label htmlFor="org-name" className="text-sm font-medium text-gray-700">
              {t("organization.name")} *
            </Label>
            <Input
              id="org-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("organization.namePlaceholder")}
              error={!!errors.name}
              disabled={isCreating}
              autoFocus
            />
            {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
          </div>

          {/* Country field */}
          <div className="space-y-1.5">
            <Label htmlFor="org-country" className="text-sm font-medium text-gray-700">
              {t("organization.country")} *
            </Label>
            <SearchableSelect
              value={countryId}
              onChange={(val) => setCountryId(val as string | null)}
              options={countryOptions}
              placeholder={
                isLoadingCountries ? t("common.loading") : t("organization.selectCountry")
              }
              searchPlaceholder={t("common.search")}
              emptyMessage={t("common.noResults")}
              isLoading={isLoadingCountries}
              disabled={isLoadingCountries || isCreating}
              size="md"
            />
            {errors.country && <p className="text-xs text-red-600">{errors.country}</p>}
          </div>

          {/* Language field */}
          <div className="space-y-1.5">
            <Label htmlFor="org-locale" className="text-sm font-medium text-gray-700">
              {t("organization.language")} *
            </Label>
            <p className="text-xs text-gray-500">{t("organization.languageDescription")}</p>
            <SearchableSelect
              value={defaultLocale}
              onChange={(val) => setDefaultLocale(val as string)}
              options={localeOptions}
              placeholder={t("organization.selectLanguage")}
              searchPlaceholder={t("common.search")}
              emptyMessage={t("common.noResults")}
              disabled={isCreating}
              size="md"
            />
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isCreating}>
          {t("common.cancel")}
        </Button>
        <Button onClick={handleSubmit} disabled={isCreating || !name.trim() || !countryId}>
          {isCreating ? t("organization.creating") : t("common.create")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
