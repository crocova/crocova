"use client"

import * as React from "react"
import { Button } from "@/components/ui-v3/atoms/button"
import { Input } from "@/components/ui-v3/atoms/input"
import { Textarea } from "@/components/ui-v3/atoms/textarea"
import { FormField } from "@/components/ui-v3/molecules/form-field"

interface DemoFormProps {
  onSubmit?: (data: DemoFormData) => void
  isLoading?: boolean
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
  const [formData, setFormData] = React.useState<DemoFormData>({
    fullName: "",
    email: "",
    company: "",
    phoneNumber: "",
    companySize: "",
    message: "",
  })

  const [errors, setErrors] = React.useState<Partial<Record<keyof DemoFormData, string>>>({})

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof DemoFormData, string>> = {}

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required"
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email"
    }

    if (!formData.company.trim()) {
      newErrors.company = "Company name is required"
    }

    if (!formData.companySize) {
      newErrors.companySize = "Please select company size"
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <FormField label="Full Name" error={errors.fullName} required>
          <Input
            value={formData.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            placeholder="John Doe"
            error={!!errors.fullName}
            disabled={isLoading}
          />
        </FormField>

        <FormField label="Work Email" error={errors.email} required>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="john@company.com"
            error={!!errors.email}
            disabled={isLoading}
          />
        </FormField>

        <FormField label="Company Name" error={errors.company} required>
          <Input
            value={formData.company}
            onChange={(e) => updateField("company", e.target.value)}
            placeholder="Acme Inc."
            error={!!errors.company}
            disabled={isLoading}
          />
        </FormField>

        <FormField label="Phone Number" error={errors.phoneNumber}>
          <Input
            type="tel"
            value={formData.phoneNumber}
            onChange={(e) => updateField("phoneNumber", e.target.value)}
            placeholder="+1 (555) 000-0000"
            error={!!errors.phoneNumber}
            disabled={isLoading}
          />
        </FormField>

        <FormField
          label="Company Size"
          error={errors.companySize}
          required
          className="lg:col-span-2"
        >
          <select
            value={formData.companySize}
            onChange={(e) => updateField("companySize", e.target.value)}
            className="font-secondary flex h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base transition-colors focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-0 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isLoading}
          >
            <option value="">Select company size</option>
            <option value="1-10">1-10 employees</option>
            <option value="11-50">11-50 employees</option>
            <option value="51-200">51-200 employees</option>
            <option value="201-500">201-500 employees</option>
            <option value="501-1000">501-1,000 employees</option>
            <option value="1000+">1,000+ employees</option>
          </select>
        </FormField>

        <FormField label="How can we help you?" error={errors.message} className="lg:col-span-2">
          <Textarea
            value={formData.message}
            onChange={(e) => updateField("message", e.target.value)}
            placeholder="Tell us about your hiring needs..."
            error={!!errors.message}
            disabled={isLoading}
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-4">
        <Button type="submit" size="lg" isLoading={isLoading} className="w-full text-lg">
          Request Demo
        </Button>
        <p className="font-secondary text-center text-sm text-gray-500">
          We&apos;ll get back to you within 24 hours
        </p>
      </div>
    </form>
  )
}
