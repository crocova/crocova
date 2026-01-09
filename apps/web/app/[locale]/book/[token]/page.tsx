"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

import { motion } from "framer-motion"

import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

import { BookingClient } from "./client"

/**
 * Candidate Interview Booking Page
 *
 * Public page that allows candidates to book an interview slot using a booking token.
 * The token is generated when a candidate is invited to schedule an interview.
 */
export default function BookingPage() {
  const params = useParams()
  const token = params.token as string
  const t = useTranslations()

  const [isLoading, setIsLoading] = useState(true)
  const [isValid, setIsValid] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Validate booking token on mount
  useEffect(() => {
    const validateToken = async () => {
      try {
        // Try to fetch slots - if token is invalid, this will fail
        await apiClient.getBookingSlots(token, {
          startDate: new Date().toISOString().split("T")[0],
        })
        // If we get here, token is valid
        setIsValid(true)
      } catch (err) {
        if (err instanceof Error) {
          if (err.message.includes("expired")) {
            setError(t("scheduling.portal.expired"))
          } else if (err.message.includes("invalid") || err.message.includes("not found")) {
            setError(t("scheduling.portal.invalidLink"))
          } else {
            setError(t("scheduling.portal.error"))
          }
        } else {
          setError(t("scheduling.portal.error"))
        }
        setIsValid(false)
      } finally {
        setIsLoading(false)
      }
    }

    validateToken()
  }, [token, t])

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <motion.div
          className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: [0.7, 1.3, 0.7], opacity: 1 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          role="status"
          aria-label={t("common.loading")}
        />
      </div>
    )
  }

  // Error state (invalid/expired token)
  if (error || !isValid) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="mx-auto max-w-md px-6 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <svg
              className="h-8 w-8 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            {t("scheduling.portal.invalidLink")}
          </h1>
          <p className="text-gray-600">{error || t("scheduling.portal.error")}</p>
        </div>
      </div>
    )
  }

  return <BookingClient token={token} />
}
