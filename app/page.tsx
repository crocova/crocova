"use client"

import { Logo } from "@/components/ui-v3/atoms/logo"
import { Button } from "@/components/ui-v3/atoms/button"
import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-purple-50/40 via-white to-white">
        <div className="mx-auto max-w-6xl px-8 py-32 lg:py-40">
          <div className="flex flex-col items-center text-center">
            <Logo size="xl" className="mb-12 h-24 w-24 lg:h-32 lg:w-32" />

            <h1 className="mb-8 max-w-4xl text-6xl font-bold tracking-tight text-gray-900 lg:text-7xl xl:text-8xl">
              Hire Smarter
              <br />
              <span className="text-[#a800b7]">Hire Faster</span>
            </h1>

            <p className="mb-12 max-w-2xl text-2xl font-light text-gray-600 lg:text-3xl">
              AI screens CVs and interviews candidates while you focus on the best talent
            </p>

            <div className="mb-8 flex flex-col gap-4 sm:flex-row">
              <Link href="/demo">
                <Button size="lg" className="h-16 px-16 py-7 text-xl shadow-xl hover:shadow-2xl">
                  Get a Demo
                </Button>
              </Link>
            </div>

            <p className="text-sm text-gray-400">Free trial · No credit card · 5 min setup</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-white py-32">
        <div className="mx-auto max-w-7xl px-8">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-16">
            {/* Feature 1 */}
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
              <h3 className="mb-3 text-2xl font-bold text-gray-900">AI CV Analysis</h3>
              <p className="text-lg text-gray-600">Instant resume screening and ranking</p>
            </div>

            {/* Feature 2 */}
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
              <h3 className="mb-3 text-2xl font-bold text-gray-900">Video Screening</h3>
              <p className="text-lg text-gray-600">AI conducts initial interviews 24/7</p>
            </div>

            {/* Feature 3 */}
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
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="mb-3 text-2xl font-bold text-gray-900">10x Reach</h3>
              <p className="text-lg text-gray-600">Review more candidates faster</p>
            </div>

            {/* Feature 4 */}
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
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="mb-3 text-2xl font-bold text-gray-900">Auto Schedule</h3>
              <p className="text-lg text-gray-600">Smart interview coordination</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gray-50 py-32">
        <div className="mx-auto max-w-6xl px-8">
          <h2 className="mb-20 text-center text-5xl font-bold text-gray-900 lg:text-6xl">
            Results That Matter
          </h2>

          <div className="grid grid-cols-1 gap-16 md:grid-cols-3">
            <div className="text-center">
              <div className="mb-4 text-7xl font-bold text-[#a800b7] lg:text-8xl">75%</div>
              <p className="text-xl text-gray-600">Faster Hiring</p>
            </div>

            <div className="text-center">
              <div className="mb-4 text-7xl font-bold text-[#a800b7] lg:text-8xl">10x</div>
              <p className="text-xl text-gray-600">More Candidates</p>
            </div>

            <div className="text-center">
              <div className="mb-4 text-7xl font-bold text-[#a800b7] lg:text-8xl">92%</div>
              <p className="text-xl text-gray-600">Success Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-white py-32">
        <div className="mx-auto max-w-4xl px-8 text-center">
          <h2 className="mb-8 text-5xl font-bold text-gray-900 lg:text-6xl">
            Ready to Transform
            <br />
            Your Hiring?
          </h2>

          <p className="mb-12 text-2xl text-gray-600">See Crocova in action in 30 minutes</p>

          <Link href="/demo">
            <Button size="lg" className="h-16 px-16 py-7 text-xl shadow-xl hover:shadow-2xl">
              Book Your Demo
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-4">
              <Logo size="sm" className="brightness-0 invert" />
              <span className="text-2xl font-bold">Crocova</span>
            </div>
            <p className="text-gray-400">© 2025 Crocova. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
