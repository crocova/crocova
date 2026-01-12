"use client"

import { useEffect, useRef, useState } from "react"

import type { JourneyBuilderReturn } from "@/hooks/use-journey-builder"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import { SendIcon, SparklesIcon } from "../../atoms/icons"
import { Input } from "../../atoms/input"
import { List, ListItem } from "../../atoms/list"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface CopilotPanelProps {
  readonly builder: JourneyBuilderReturn
}

export function CopilotPanel({ builder: _builder }: CopilotPanelProps) {
  const t = useTranslations()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // TODO: Implement actual AI call
    // For now, simulate response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        content: t("journeys.copilot.welcomeMessage"),
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <SparklesIcon size="md" className="text-[#a800b7]" />
          <div>
            <Heading level={3} size="sm">
              {t("journeys.copilot.title")}
            </Heading>
            <p className="text-xs text-gray-500">{t("journeys.copilot.subtitle")}</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <EmptyState
            title={t("journeys.copilot.title")}
            tryAsking={t("journeys.copilot.tryAsking")}
            suggestions={[t("journeys.copilot.suggestion1"), t("journeys.copilot.suggestion2")]}
          />
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-3">
        <div className="flex items-center gap-2">
          <Input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("journeys.copilot.placeholder")}
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleSend()
              }
            }}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            size="sm"
            className="shrink-0 bg-[#a800b7] hover:bg-[#8a0194]"
          >
            <SendIcon size="xs" />
          </Button>
        </div>
      </div>
    </div>
  )
}

function EmptyState({
  title,
  tryAsking,
  suggestions,
}: {
  readonly title: string
  readonly tryAsking: string
  readonly suggestions: string[]
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
      <SparklesIcon size="lg" className="mb-3 text-[#a800b7]" />
      <Heading level={3} size="xs" className="text-gray-900">
        {title}
      </Heading>
      <p className="mt-1 text-xs text-gray-500">{tryAsking}</p>
      <List variant="none" spacing="sm" className="mt-2 text-xs text-gray-600">
        {suggestions.map((suggestion, index) => (
          <ListItem key={index}>&quot;{suggestion}&quot;</ListItem>
        ))}
      </List>
    </div>
  )
}

function MessageBubble({ message }: { readonly message: Message }) {
  const isUser = message.role === "user"

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[80%] rounded-lg px-4 py-2",
          isUser ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-900"
        )}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="rounded-lg bg-gray-100 px-4 py-2">
        <div className="flex gap-1">
          <span
            className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
            style={{ animationDelay: "0ms" }}
          />
          <span
            className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
            style={{ animationDelay: "150ms" }}
          />
          <span
            className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
            style={{ animationDelay: "300ms" }}
          />
        </div>
      </div>
    </div>
  )
}
