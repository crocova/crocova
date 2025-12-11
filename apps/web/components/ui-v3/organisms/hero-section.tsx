"use client"

import { Heading } from "../atoms/heading"
import { Section } from "../atoms/semantic"
import { CardContainer } from "../molecules/card-container"
import { DemoForm, DemoFormData } from "./demo-form"

interface HeroSectionProps {
  readonly title: string | React.ReactNode
  readonly description: string
  readonly badges: string
  readonly formTitle: string
  readonly formSubtitle: string
  readonly onSubmit: (data: DemoFormData) => void | Promise<void>
  readonly isLoading?: boolean
}

export function HeroSection({
  title,
  description,
  badges,
  formTitle,
  formSubtitle,
  onSubmit,
  isLoading = false,
}: HeroSectionProps) {
  return (
    <Section
      padding="none"
      className="relative overflow-hidden bg-gradient-to-b from-purple-50/40 via-white to-white"
    >
      <div className="mx-auto max-w-7xl px-8 py-24 lg:py-32">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Text Content - Left Side */}
          <div className="flex flex-col text-center lg:text-left">
            <Heading level={1} size="3xl" className="mb-6 text-5xl sm:text-6xl lg:text-7xl">
              {title}
            </Heading>

            <p className="font-secondary mb-8 text-xl leading-relaxed font-light text-gray-600 sm:text-2xl lg:text-3xl">
              {description}
            </p>

            <p className="font-secondary text-sm text-gray-500">{badges}</p>
          </div>

          {/* Demo Form - Right Side */}
          <div className="w-full">
            <CardContainer>
              <Heading level={2} size="xl" className="mb-4">
                {formTitle}
              </Heading>
              <p className="font-secondary mb-6 text-sm text-gray-600">{formSubtitle}</p>
              <DemoForm onSubmit={onSubmit} isLoading={isLoading} />
            </CardContainer>
          </div>
        </div>
      </div>
    </Section>
  )
}
