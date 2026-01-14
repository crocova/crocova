"use client"

import { useEffect, useState } from "react"
import { notFound, useParams } from "next/navigation"

import { motion } from "motion/react"

import { CareerPage } from "@/components/ui-v3/pages"
import type { CareerPageData, JobPosting } from "@/components/ui-v3/pages"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

/**
 * Generate an SVG favicon with an initial character
 */
function generateInitialFavicon(name: string): string {
  const initial = name.charAt(0).toUpperCase()
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:#a855f7"/><stop offset="100%" style="stop-color:#a800b7"/></linearGradient></defs><rect width="32" height="32" fill="url(#grad)" rx="6"/><text x="16" y="22" font-family="system-ui, sans-serif" font-size="18" font-weight="600" fill="white" text-anchor="middle">${initial}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function setFavicon(url: string): void {
  let link = document.querySelector("link[rel='icon']") as HTMLLinkElement | null
  if (!link) {
    link = document.createElement("link")
    link.rel = "icon"
    document.head.appendChild(link)
  }
  link.href = url
}

/**
 * Public Career Page
 *
 * This is the public-facing careers page that candidates see.
 * It fetches data from the API and renders the shared CareerPage component.
 */
export default function CareersPage() {
  const t = useTranslations()
  const params = useParams()
  const orgSlug = params.orgSlug as string
  const locale = params.locale as string

  const [careerPage, setCareerPage] = useState<CareerPageData | null>(null)
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch career page data and jobs
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pageData, jobsData] = await Promise.all([
          apiClient.getPublicCareerPage(orgSlug) as Promise<CareerPageData>,
          apiClient.getPublicCareerPageJobs(orgSlug) as Promise<JobPosting[]>,
        ])
        setCareerPage(pageData)
        setJobs(jobsData)
      } catch {
        setError("Career page not found")
        setCareerPage(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [orgSlug])

  // Set page title and favicon
  useEffect(() => {
    if (!careerPage) return

    document.title = `Careers at ${careerPage.organizationName}`
    const faviconUrl =
      careerPage.organizationLogo || generateInitialFavicon(careerPage.organizationName)
    setFavicon(faviconUrl)

    return () => setFavicon("/favicon.svg")
  }, [careerPage])

  // Inject custom head code
  useEffect(() => {
    if (!careerPage?.customHeadCode) return

    const script = document.createElement("script")
    script.innerHTML = careerPage.customHeadCode
    document.head.appendChild(script)

    return () => {
      document.head.removeChild(script)
    }
  }, [careerPage?.customHeadCode])

  // Inject GA tracking
  useEffect(() => {
    if (!careerPage?.gaTrackingId) return

    // Add gtag script
    const gtagScript = document.createElement("script")
    gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${careerPage.gaTrackingId}`
    gtagScript.async = true
    document.head.appendChild(gtagScript)

    // Add gtag config
    const configScript = document.createElement("script")
    configScript.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${careerPage.gaTrackingId}');
    `
    document.head.appendChild(configScript)

    return () => {
      document.head.removeChild(gtagScript)
      document.head.removeChild(configScript)
    }
  }, [careerPage?.gaTrackingId])

  // Loading state - breathing animation (same as job page)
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

  // Error/not found state
  if (error || !careerPage) {
    notFound()
  }

  return (
    <>
      <CareerPage data={careerPage} jobs={jobs} locale={locale} mode="public" />

      {/* Custom body code */}
      {careerPage.customBodyCode && (
        <div dangerouslySetInnerHTML={{ __html: careerPage.customBodyCode }} />
      )}
    </>
  )
}
