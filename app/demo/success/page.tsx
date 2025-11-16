import { Logo } from "@/components/ui-v3/atoms/logo"
import { Button } from "@/components/ui-v3/atoms/button"
import Link from "next/link"

export default function DemoSuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-purple-50/40 to-white px-8">
      <div className="w-full max-w-2xl text-center">
        <div className="mb-8">
          <Logo size="lg" className="mx-auto mb-8" />
        </div>

        {/* Success Icon */}
        <div className="mb-8">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-12 w-12 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        <h1 className="mb-6 text-5xl font-bold text-gray-900 lg:text-6xl">Thank You!</h1>

        <p className="mb-4 text-2xl text-gray-600">Your demo request has been received</p>

        <p className="mx-auto mb-12 max-w-xl text-lg text-gray-500">
          Our team will review your information and reach out within 24 hours to schedule your
          personalized demo.
        </p>

        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/">
            <Button size="lg" className="px-12">
              Back to Home
            </Button>
          </Link>
        </div>

        {/* What's Next Section */}
        <div className="mt-16 border-t border-gray-200 pt-12">
          <h2 className="mb-8 text-2xl font-bold text-gray-900">What Happens Next?</h2>

          <div className="grid grid-cols-1 gap-8 text-left md:grid-cols-3">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-[#a800b7]">
                1
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">We&apos;ll Contact You</h3>
              <p className="text-sm text-gray-600">
                Our team will reach out to confirm your demo details
              </p>
            </div>

            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-[#a800b7]">
                2
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">Personalized Demo</h3>
              <p className="text-sm text-gray-600">See Crocova in action tailored to your needs</p>
            </div>

            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-[#a800b7]">
                3
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">Start Your Trial</h3>
              <p className="text-sm text-gray-600">Get instant access to transform your hiring</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
