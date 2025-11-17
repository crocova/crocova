"use client"

import { AnimatedLogo } from "@/components/ui-v3/atoms/animated-logo"
import { Logo } from "@/components/ui-v3/atoms/logo"
import { Button } from "@/components/ui-v3/atoms/button"
import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-purple-50/40 via-white to-white">
        <div className="mx-auto max-w-7xl px-8 py-24 lg:py-32">
          <div className="relative flex flex-col items-center lg:block">
            {/* Massive Gear Logo - Fixed on Right Side */}
            <div className="mb-12 lg:absolute lg:top-1/2 lg:right-0 lg:mb-0 lg:-translate-y-1/2">
              <AnimatedLogo
                size="xl"
                className="h-[229px] w-[229px] sm:h-[286px] sm:w-[286px] lg:h-[430px] lg:w-[430px]"
              />
            </div>

            {/* Text Content - Left Side */}
            <div className="relative z-10 flex flex-col text-center lg:max-w-3xl lg:text-left">
              <h1 className="font-primary mb-6 text-5xl leading-tight font-bold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
                Drowning in Resumes?
                <br />
                <span className="text-[#a800b7]">Missing Great Talent?</span>
              </h1>

              <p className="font-secondary mb-8 text-xl leading-relaxed font-light text-gray-600 sm:text-2xl lg:text-3xl">
                HR teams waste 23 hours per week manually screening resumes while top candidates
                slip through the cracks. We automate the chaos.
              </p>

              <div className="mb-6 flex flex-col gap-4 sm:flex-row">
                <Link href="/demo">
                  <Button size="lg" className="px-12 py-6 text-lg shadow-xl hover:shadow-2xl">
                    Get a Demo
                  </Button>
                </Link>
              </div>

              <p className="font-secondary text-sm text-gray-500">
                Free trial · No credit card · 5 min setup
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="bg-white py-32">
        <div className="mx-auto max-w-7xl px-8">
          <h2 className="font-primary mb-16 text-center text-4xl leading-tight font-bold text-gray-900 lg:text-5xl">
            The Hiring Crisis
          </h2>

          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-16">
            {/* Problem 1 */}
            <div className="text-center">
              <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-red-100">
                <svg
                  className="h-10 w-10 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="font-primary mb-3 text-xl leading-tight font-bold text-gray-900">
                Time Hemorrhage
              </h3>
              <p className="font-secondary text-base text-gray-600">
                Your HR team spends 23+ hours weekly reading resumes manually
              </p>
            </div>

            {/* Problem 2 */}
            <div className="text-center">
              <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-red-100">
                <svg
                  className="h-10 w-10 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h3 className="font-primary mb-3 text-xl leading-tight font-bold text-gray-900">
                Missed Talent
              </h3>
              <p className="font-secondary text-base text-gray-600">
                72% of qualified candidates get rejected by resume filters
              </p>
            </div>

            {/* Problem 3 */}
            <div className="text-center">
              <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-red-100">
                <svg
                  className="h-10 w-10 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="font-primary mb-3 text-xl leading-tight font-bold text-gray-900">
                Cost Overload
              </h3>
              <p className="font-secondary text-base text-gray-600">
                Average cost per hire: $4,700. Bad hires cost 30% of annual salary
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="bg-gradient-to-b from-purple-50/40 to-white py-32">
        <div className="mx-auto max-w-7xl px-8">
          <h2 className="font-primary mb-6 text-center text-4xl leading-tight font-bold text-gray-900 lg:text-5xl">
            Meet Your Solution
          </h2>
          <p className="font-secondary mb-16 text-center text-lg text-gray-600 lg:text-xl">
            Crocova&apos;s AI handles the grunt work, you handle the decisions
          </p>

          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-16">
            {/* Solution 1 */}
            <div className="text-center">
              <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-100">
                <svg
                  className="h-10 w-10 text-[#a800b7]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="font-primary mb-3 text-xl leading-tight font-bold text-gray-900">
                Instant Screening
              </h3>
              <p className="font-secondary text-base text-gray-600">
                AI reads and ranks every resume in seconds
              </p>
            </div>

            {/* Solution 2 */}
            <div className="text-center">
              <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-100">
                <svg
                  className="h-10 w-10 text-[#a800b7]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="font-primary mb-3 text-xl leading-tight font-bold text-gray-900">
                24/7 Interviews
              </h3>
              <p className="font-secondary text-base text-gray-600">
                AI conducts pre-screening interviews anytime
              </p>
            </div>

            {/* Solution 3 */}
            <div className="text-center">
              <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-100">
                <svg
                  className="h-10 w-10 text-[#a800b7]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="font-primary mb-3 text-xl leading-tight font-bold text-gray-900">
                Zero Bias
              </h3>
              <p className="font-secondary text-base text-gray-600">
                Find talent based on skills, not keywords
              </p>
            </div>

            {/* Solution 4 */}
            <div className="text-center">
              <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-100">
                <svg
                  className="h-10 w-10 text-[#a800b7]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h3 className="font-primary mb-3 text-xl leading-tight font-bold text-gray-900">
                10x Faster
              </h3>
              <p className="font-secondary text-base text-gray-600">
                Get to your best candidates in days, not weeks
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gray-50 py-32">
        <div className="mx-auto max-w-6xl px-8">
          <h2 className="font-primary mb-16 text-center text-4xl leading-tight font-bold text-gray-900 lg:text-5xl">
            Results That Matter
          </h2>

          <div className="grid grid-cols-1 gap-16 md:grid-cols-3">
            <div className="text-center">
              <div className="font-primary mb-4 text-6xl leading-none font-bold text-[#a800b7] lg:text-7xl">
                75%
              </div>
              <p className="font-secondary text-lg text-gray-600">Faster Hiring</p>
            </div>

            <div className="text-center">
              <div className="font-primary mb-4 text-6xl leading-none font-bold text-[#a800b7] lg:text-7xl">
                10x
              </div>
              <p className="font-secondary text-lg text-gray-600">More Candidates</p>
            </div>

            <div className="text-center">
              <div className="font-primary mb-4 text-6xl leading-none font-bold text-[#a800b7] lg:text-7xl">
                92%
              </div>
              <p className="font-secondary text-lg text-gray-600">Success Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-white py-32">
        <div className="mx-auto max-w-4xl px-8 text-center">
          <h2 className="font-primary mb-6 text-4xl leading-tight font-bold text-gray-900 lg:text-5xl">
            Stop Losing Time.
            <br />
            <span className="text-[#a800b7]">Start Finding Talent.</span>
          </h2>

          <p className="font-secondary mb-10 text-lg text-gray-600 lg:text-xl">
            See how Crocova cuts your screening time by 75% in just 30 minutes
          </p>

          <Link href="/demo">
            <Button size="lg" className="h-16 px-16 py-7 text-xl shadow-xl hover:shadow-2xl">
              Book Your Demo
            </Button>
          </Link>

          <p className="font-secondary mt-6 text-sm text-gray-400">
            No sales pitch. Just a real demo showing you how to save 23 hours per week.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center">
                <Logo size="sm" className="brightness-0 invert" />
              </div>
              <span className="font-primary text-2xl font-bold">Crocova</span>
            </div>
            <p className="font-secondary text-gray-400">© 2025 Crocova. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
