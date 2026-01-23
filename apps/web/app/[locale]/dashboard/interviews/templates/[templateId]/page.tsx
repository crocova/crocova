import type { Metadata } from "next"

import en from "@/locales/en/messages.json"
import es from "@/locales/es/messages.json"
import ptBR from "@/locales/pt-BR/messages.json"

import { InterviewTemplateDetailClient } from "./client"

const messages = { en, es, "pt-BR": ptBR }

type Props = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const m = messages[locale as keyof typeof messages] || messages.en
  return {
    title: `${m.interviewTemplates.title} · Crocova`,
  }
}

export default function InterviewTemplateDetailPage() {
  return <InterviewTemplateDetailClient />
}
