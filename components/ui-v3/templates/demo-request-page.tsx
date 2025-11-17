"use client"

import * as React from "react"
import Link from "next/link"
import { Logo } from "@/components/ui-v3/atoms/logo"
import { DemoForm, DemoFormData } from "@/components/ui-v3/organisms/demo-form"

interface DemoRequestPageProps {
  onSubmit?: (data: DemoFormData) => Promise<void>
}

export function DemoRequestPage({ onSubmit }: DemoRequestPageProps) {
  const [isLoading, setIsLoading] = React.useState(false)

  const handleSubmit = async (data: DemoFormData) => {
    setIsLoading(true)
    try {
      await onSubmit?.(data)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50/40 to-white">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-8 py-6">
          <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
            <Logo size="sm" />
            <span className="font-primary text-xl font-bold text-gray-900">Crocova</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-8 py-16 lg:py-24">
        <div className="mb-12 text-center">
          <h1 className="font-primary mb-4 text-4xl font-bold text-gray-900 lg:text-5xl">
            Request a Demo
          </h1>
          <p className="font-secondary mx-auto max-w-2xl text-xl text-gray-600">
            See how Crocova can transform your recruitment process. Schedule a personalized demo
            with our team.
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl bg-white p-8 shadow-xl lg:p-12">
          <DemoForm onSubmit={handleSubmit} isLoading={isLoading} />
        </div>

        {/* Trust Indicators */}
        <div className="mt-12 text-center">
          <div className="font-secondary flex flex-wrap items-center justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>30-day free trial</span>
            </div>
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>5-minute setup</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
