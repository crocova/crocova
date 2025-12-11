"use client"

import * as React from "react"

import { Button } from "@/components/ui-v3/atoms/button"
import { Dropdown, DropdownOption } from "@/components/ui-v3/atoms/dropdown"
import { Form } from "@/components/ui-v3/atoms/form"
import { Input } from "@/components/ui-v3/atoms/input"
import { Textarea } from "@/components/ui-v3/atoms/textarea"
import { FormField } from "@/components/ui-v3/molecules/form-field"
import { useTranslations } from "@/lib/i18n"

interface DemoFormProps {
  readonly onSubmit?: (data: DemoFormData) => void
  readonly isLoading?: boolean
}

export interface DemoFormData {
  fullName: string
  email: string
  company: string
  phoneNumber: string
  companySize: string
  message: string
}

export function DemoForm({ onSubmit, isLoading }: DemoFormProps) {
  const t = useTranslations()
  const [formData, setFormData] = React.useState<DemoFormData>({
    fullName: "",
    email: "",
    company: "",
    phoneNumber: "",
    companySize: "",
    message: "",
  })

  const [errors, setErrors] = React.useState<Partial<Record<keyof DemoFormData, string>>>({})

  // Company size options
  const companySizeOptions: DropdownOption[] = [
    { value: "1-10", label: t("demo.form.fields.companySize.options.1-10") },
    { value: "11-50", label: t("demo.form.fields.companySize.options.11-50") },
    { value: "51-200", label: t("demo.form.fields.companySize.options.51-200") },
    { value: "201-500", label: t("demo.form.fields.companySize.options.201-500") },
    { value: "501-1000", label: t("demo.form.fields.companySize.options.501-1000") },
    { value: "1000+", label: t("demo.form.fields.companySize.options.1000+") },
  ]

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof DemoFormData, string>> = {}

    if (!formData.fullName.trim()) {
      newErrors.fullName = t("demo.form.validation.nameRequired")
    }

    if (!formData.email.trim()) {
      newErrors.email = t("demo.form.validation.emailRequired")
    } else if (!validateEmail(formData.email)) {
      newErrors.email = t("demo.form.validation.emailInvalid")
    }

    if (!formData.company.trim()) {
      newErrors.company = t("demo.form.validation.companyRequired")
    }

    if (!formData.companySize) {
      newErrors.companySize = t("demo.form.validation.sizeRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (validateForm()) {
      onSubmit?.(formData)
    }
  }

  const updateField = (field: keyof DemoFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <Form onSubmit={handleSubmit} spacing="lg">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <FormField label={t("demo.form.fields.fullName.label")} error={errors.fullName} required>
          <Input
            value={formData.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            placeholder={t("demo.form.fields.fullName.placeholder")}
            error={!!errors.fullName}
            disabled={isLoading}
          />
        </FormField>

        <FormField label={t("demo.form.fields.email.label")} error={errors.email} required>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder={t("demo.form.fields.email.placeholder")}
            error={!!errors.email}
            disabled={isLoading}
          />
        </FormField>

        <FormField label={t("demo.form.fields.company.label")} error={errors.company} required>
          <Input
            value={formData.company}
            onChange={(e) => updateField("company", e.target.value)}
            placeholder={t("demo.form.fields.company.placeholder")}
            error={!!errors.company}
            disabled={isLoading}
          />
        </FormField>

        <FormField label={t("demo.form.fields.phone.label")} error={errors.phoneNumber}>
          <Input
            type="tel"
            value={formData.phoneNumber}
            onChange={(e) => updateField("phoneNumber", e.target.value)}
            placeholder={t("demo.form.fields.phone.placeholder")}
            error={!!errors.phoneNumber}
            disabled={isLoading}
          />
        </FormField>

        <FormField
          label={t("demo.form.fields.companySize.label")}
          error={errors.companySize}
          required
          className="lg:col-span-2"
        >
          <Dropdown
            options={companySizeOptions}
            value={formData.companySize}
            onChange={(value) => updateField("companySize", value)}
            placeholder={t("demo.form.fields.companySize.placeholder")}
            error={!!errors.companySize}
            disabled={isLoading}
            className="w-full"
          />
        </FormField>

        <FormField
          label={t("demo.form.fields.message.label")}
          error={errors.message}
          className="lg:col-span-2"
        >
          <Textarea
            value={formData.message}
            onChange={(e) => updateField("message", e.target.value)}
            placeholder={t("demo.form.fields.message.placeholder")}
            error={!!errors.message}
            disabled={isLoading}
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-4">
        <Button type="submit" size="lg" isLoading={isLoading} className="w-full text-lg">
          {isLoading ? t("demo.form.submitting") : t("demo.form.submit")}
        </Button>
        <p className="font-secondary text-center text-sm text-gray-500">{t("demo.form.footer")}</p>
      </div>
    </Form>
  )
}
