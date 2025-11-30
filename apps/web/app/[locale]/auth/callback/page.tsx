"use client"

import { useEffect } from "react"

import { useAuth } from "@/contexts/auth"

export default function OAuthCallbackPage() {
  const { isLoading } = useAuth()

  useEffect(() => {
    // The AuthProvider handles the callback automatically
    // This page just shows a loading state
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="border-primary mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-t-2 border-b-2"></div>
        <p className="text-gray-600">{isLoading ? "Authenticating..." : "Redirecting..."}</p>
      </div>
    </div>
  )
}
