import { Logo } from "@/components/ui-v3/atoms/logo"
import { Button } from "@/components/ui-v3/atoms/button"
import { SuccessIcon } from "@/components/ui-v3/atoms/success-icon"
import { StepCard } from "@/components/ui-v3/molecules/step-card"
import Link from "next/link"

interface NextStep {
  stepNumber: number
  title: string
  description: string
}

const DEFAULT_NEXT_STEPS: NextStep[] = [
  {
    stepNumber: 1,
    title: "We'll Contact You",
    description: "Our team will reach out to confirm your demo details",
  },
  {
    stepNumber: 2,
    title: "Personalized Demo",
    description: "See Crocova in action tailored to your needs",
  },
  {
    stepNumber: 3,
    title: "Start Your Trial",
    description: "Get instant access to transform your hiring",
  },
]

interface DemoSuccessPageProps {
  title?: string
  subtitle?: string
  message?: string
  nextSteps?: NextStep[]
  showNextSteps?: boolean
  homeUrl?: string
}

export function DemoSuccessPage({
  title = "Thank You!",
  subtitle = "Your demo request has been received",
  message = "Our team will review your information and reach out within 24 hours to schedule your personalized demo.",
  nextSteps = DEFAULT_NEXT_STEPS,
  showNextSteps = true,
  homeUrl = "/",
}: DemoSuccessPageProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-purple-50/40 to-white px-8">
      <div className="w-full max-w-2xl text-center">
        {/* Logo Section */}
        <div className="mb-8">
          <Logo size="lg" className="mx-auto mb-8" />
        </div>

        {/* Success Icon */}
        <div className="mb-8">
          <SuccessIcon size="md" />
        </div>

        {/* Title and Message */}
        <h1 className="font-primary mb-6 text-5xl font-bold text-gray-900 lg:text-6xl">{title}</h1>

        <p className="font-primary mb-4 text-2xl text-gray-600">{subtitle}</p>

        <p className="font-secondary mx-auto mb-12 max-w-xl text-lg text-gray-500">{message}</p>

        {/* Call to Action */}
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link href={homeUrl}>
            <Button size="lg" className="px-12">
              Back to Home
            </Button>
          </Link>
        </div>

        {/* What's Next Section */}
        {showNextSteps && nextSteps.length > 0 && (
          <div className="mt-16 border-t border-gray-200 pt-12">
            <h2 className="font-primary mb-8 text-2xl font-bold text-gray-900">
              What Happens Next?
            </h2>

            <div className="grid grid-cols-1 gap-8 text-left md:grid-cols-3">
              {nextSteps.map((step) => (
                <StepCard
                  key={step.stepNumber}
                  stepNumber={step.stepNumber}
                  title={step.title}
                  description={step.description}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
