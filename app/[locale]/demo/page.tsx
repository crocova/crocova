"use client"

import { DemoRequestPage } from "@/components/ui-v3/templates/demo-request-page"
import { DemoFormData } from "@/components/ui-v3/organisms/demo-form"
import { useRouter } from "next/navigation"
import { useParams } from "next/navigation"

export default function DemoPage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string

  const handleSubmit = async (data: DemoFormData) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Log the form data (in production, send to your backend)
    console.log("Demo request submitted:", data)

    // Redirect to success page with locale
    router.push(`/${locale}/demo/success`)
  }

  return <DemoRequestPage onSubmit={handleSubmit} />
}
