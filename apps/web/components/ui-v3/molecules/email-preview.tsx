"use client"

import { useMemo } from "react"

import { Avatar } from "@/components/ui-v3/atoms/avatar"
import { Button } from "@/components/ui-v3/atoms/button"
import { Heading } from "@/components/ui-v3/atoms/heading"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { TemplatePreviewData } from "@/types/email-template"
import { replaceVariables } from "@/types/email-template"

interface EmailPreviewProps {
  readonly subject: string
  readonly body: string
  readonly previewData: TemplatePreviewData
  readonly className?: string
  // Sender info (current user)
  readonly senderName?: string
  readonly senderEmail?: string
  readonly senderImage?: string | null
}

/* eslint-disable crocova/no-hardcoded-text -- Gmail UI mockup, not actual navigation */
// Gmail sidebar navigation items
const sidebarItems = [
  { icon: "inbox", label: "Inbox", count: 3, active: true },
  { icon: "star", label: "Starred" },
  { icon: "clock", label: "Snoozed" },
  { icon: "send", label: "Sent" },
  { icon: "file", label: "Drafts", count: 1 },
]
/* eslint-enable crocova/no-hardcoded-text */

export function EmailPreview({
  subject,
  body,
  previewData,
  className,
  senderName,
  senderEmail,
  senderImage,
}: EmailPreviewProps) {
  const t = useTranslations()

  // Replace variables in subject and body
  const renderedSubject = useMemo(() => {
    return replaceVariables(subject, previewData)
  }, [subject, previewData])

  const renderedBody = useMemo(() => {
    let html = replaceVariables(body, previewData)
    // Preserve empty paragraphs by adding <br> (browsers collapse empty <p></p>)
    html = html.replace(/<p><\/p>/g, "<p><br></p>")
    return html
  }, [body, previewData])

  return (
    <div className={cn("@container flex h-full flex-col bg-white", className)}>
      {/* Gmail Top Header Bar */}
      <div className="flex h-14 flex-shrink-0 items-center border-b border-gray-200 bg-white px-4">
        {/* Left: Menu + Logo */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            className="h-10 w-10 rounded-full p-0"
            title={t("emailTemplates.preview.gmailMenu")}
          >
            <svg
              className="h-6 w-6 text-gray-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </Button>
          <div className="flex items-center gap-1">
            <svg className="h-8 w-8 text-[#a800b7]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
            </svg>
            <span className="text-[22px] font-normal text-gray-700">Crocoo</span>
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="mx-8 flex max-w-2xl flex-1">
          <div className="flex w-full items-center gap-3 rounded-full bg-[#eaf1fb] px-4 py-2.5 transition-colors hover:bg-[#dde6f5] hover:shadow-sm">
            <svg
              className="h-5 w-5 text-gray-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <span className="flex-1 text-base text-gray-600">
              {t("emailTemplates.preview.gmailSearchMail")}
            </span>
            <Button
              variant="ghost"
              className="h-6 w-6 rounded p-0"
              title={t("emailTemplates.preview.gmailSearchOptions")}
            >
              <svg
                className="h-5 w-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
            </Button>
          </div>
        </div>

        {/* Right: Icons */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            className="h-10 w-10 rounded-full p-0"
            title={t("emailTemplates.preview.gmailSupport")}
          >
            <svg
              className="h-5 w-5 text-gray-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </Button>
          <Button
            variant="ghost"
            className="h-10 w-10 rounded-full p-0"
            title={t("emailTemplates.preview.gmailSettings")}
          >
            <svg
              className="h-5 w-5 text-gray-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </Button>
          <Button
            variant="ghost"
            className="h-10 w-10 rounded-full p-0"
            title={t("emailTemplates.preview.gmailApps")}
          >
            <svg className="h-5 w-5 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="5" cy="5" r="2" />
              <circle cx="12" cy="5" r="2" />
              <circle cx="19" cy="5" r="2" />
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
              <circle cx="5" cy="19" r="2" />
              <circle cx="12" cy="19" r="2" />
              <circle cx="19" cy="19" r="2" />
            </svg>
          </Button>
          <Avatar
            src={senderImage}
            alt={senderName || "User"}
            fallback={senderName?.[0] || senderEmail?.[0]}
            size="sm"
            className="ml-2"
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Gmail Left Sidebar - hidden when narrow */}
        <div className="hidden w-[180px] flex-shrink-0 flex-col border-r border-gray-200 bg-[#f6f8fc] @[1000px]:flex">
          {/* Compose Button */}
          <div className="p-3">
            <Button className="flex h-auto items-center gap-3 rounded-2xl bg-[#c2e7ff] px-5 py-3.5 text-sm font-medium text-[#001d35] shadow-sm transition-shadow hover:bg-[#c2e7ff] hover:shadow-md">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              {t("emailTemplates.preview.gmailCompose")}
            </Button>
          </div>

          {/* Navigation */}
          {/* eslint-disable-next-line crocova/no-html-in-compositions -- Gmail visual preview, not functional navigation */}
          <nav className="flex-1 px-2 py-1">
            {sidebarItems.map((item) => (
              <Button
                key={item.label}
                variant="ghost"
                className={cn(
                  "flex h-auto w-full items-center justify-start gap-3 rounded-r-full px-4 py-1.5 text-sm transition-colors",
                  item.active
                    ? "bg-[#d3e3fd] font-semibold text-[#001d35] hover:bg-[#d3e3fd]"
                    : "text-gray-700 hover:bg-gray-200/60"
                )}
              >
                <SidebarIcon name={item.icon} active={item.active} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.count && (
                  <span className={cn("text-xs", item.active ? "font-semibold" : "text-gray-500")}>
                    {item.count}
                  </span>
                )}
              </Button>
            ))}
          </nav>
        </div>

        {/* Main Email Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Gmail Toolbar */}
          <div className="flex items-center gap-1 border-b border-gray-200 bg-white px-2 py-1.5">
            <Button
              variant="ghost"
              className="h-9 w-9 rounded-full p-0"
              title={t("emailTemplates.preview.gmailBack")}
            >
              <svg
                className="h-5 w-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </Button>
            <Button
              variant="ghost"
              className="h-9 w-9 rounded-full p-0"
              title={t("emailTemplates.preview.gmailArchive")}
            >
              <svg
                className="h-5 w-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
            </Button>
            <Button
              variant="ghost"
              className="h-9 w-9 rounded-full p-0"
              title={t("emailTemplates.preview.gmailReportSpam")}
            >
              <svg
                className="h-5 w-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </Button>
            <Button
              variant="ghost"
              className="h-9 w-9 rounded-full p-0"
              title={t("emailTemplates.preview.gmailDelete")}
            >
              <svg
                className="h-5 w-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </Button>
            <div className="mx-2 h-5 w-px bg-gray-300" />
            <Button
              variant="ghost"
              className="h-9 w-9 rounded-full p-0"
              title={t("emailTemplates.preview.gmailMarkUnread")}
            >
              <svg
                className="h-5 w-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </Button>
            <Button
              variant="ghost"
              className="h-9 w-9 rounded-full p-0"
              title={t("emailTemplates.preview.gmailSnooze")}
            >
              <svg
                className="h-5 w-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </Button>
            <div className="flex-1" />
            <Button
              variant="ghost"
              className="h-9 w-9 rounded-full p-0"
              title={t("emailTemplates.preview.gmailMore")}
            >
              <svg
                className="h-5 w-5 text-gray-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                />
              </svg>
            </Button>
          </div>

          {/* Gmail Email Container */}
          <div className="flex-1 overflow-auto bg-white px-6 py-4">
            <div className="mx-auto max-w-[680px]">
              {/* Subject Line */}
              <Heading level={1} size="xl" className="mb-4 font-normal text-gray-900">
                {renderedSubject || "No subject"}
              </Heading>

              {/* Sender Info Row */}
              <div className="mb-6 flex items-start gap-3">
                {/* Avatar */}
                <Avatar
                  src={senderImage}
                  alt={senderName || "Sender"}
                  fallback={senderName?.[0] || senderEmail?.[0]}
                  size="md"
                />

                {/* Sender Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{senderName || "User"}</span>
                      <span className="text-sm text-gray-500">
                        &lt;{senderEmail || "user@crocoo.com"}&gt;
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <span>
                        {new Date().toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                        ,{" "}
                        {new Date().toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </span>
                      <Button
                        variant="ghost"
                        className="h-7 w-7 rounded-full p-0"
                        title={t("emailTemplates.preview.gmailStar")}
                      >
                        <svg
                          className="h-5 w-5 text-gray-400"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                          />
                        </svg>
                      </Button>
                      <Button
                        variant="ghost"
                        className="h-7 w-7 rounded-full p-0"
                        title={t("emailTemplates.preview.gmailReply")}
                      >
                        <svg
                          className="h-5 w-5 text-gray-400"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                          />
                        </svg>
                      </Button>
                      <Button
                        variant="ghost"
                        className="h-7 w-7 rounded-full p-0"
                        title={t("emailTemplates.preview.gmailMore")}
                      >
                        <svg
                          className="h-5 w-5 text-gray-400"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                          />
                        </svg>
                      </Button>
                    </div>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 text-sm text-gray-500">
                    <span>{t("emailTemplates.preview.gmailToMe")}</span>
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Email Body */}
              {body.trim() ? (
                <div
                  className={cn(
                    "prose prose-sm max-w-none",
                    "prose-headings:font-medium prose-headings:text-gray-900",
                    "prose-p:text-gray-800 prose-p:leading-relaxed prose-p:min-h-[1.5em]",
                    "prose-a:text-[#1a73e8] prose-a:no-underline hover:prose-a:underline",
                    "prose-strong:text-gray-900 prose-strong:font-medium",
                    "prose-ul:list-disc prose-ol:list-decimal",
                    "prose-li:text-gray-800",
                    "py-4"
                  )}
                  dangerouslySetInnerHTML={{ __html: renderedBody }}
                />
              ) : (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center text-gray-400">
                    <p className="text-sm">{t("emailTemplates.preview.emptyBody")}</p>
                  </div>
                </div>
              )}

              {/* Gmail Reply/Forward Actions */}
              {body.trim() && (
                <div className="mt-8 flex gap-2">
                  <Button
                    variant="outline"
                    className="flex h-auto items-center gap-2 rounded-full border-gray-300 px-6 py-2 text-sm text-gray-700"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                      />
                    </svg>
                    {t("emailTemplates.preview.gmailReply")}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex h-auto items-center gap-2 rounded-full border-gray-300 px-6 py-2 text-sm text-gray-700"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                    {t("emailTemplates.preview.gmailForward")}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Sidebar icon component
function SidebarIcon({ name, active }: { readonly name: string; readonly active?: boolean }) {
  const iconClass = cn("h-5 w-5", active ? "text-[#001d35]" : "text-gray-600")

  switch (name) {
    case "inbox":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
      )
    case "star":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
          />
        </svg>
      )
    case "clock":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      )
    case "send":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
          />
        </svg>
      )
    case "file":
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      )
    default:
      return null
  }
}

// Compact preview for cards/modals
interface EmailPreviewCompactProps {
  readonly subject: string
  readonly body: string
  readonly previewData: TemplatePreviewData
  readonly className?: string
}

export function EmailPreviewCompact({
  subject,
  body,
  previewData,
  className,
}: EmailPreviewCompactProps) {
  const t = useTranslations()

  const renderedSubject = useMemo(() => {
    return replaceVariables(subject, previewData)
  }, [subject, previewData])

  const renderedBody = useMemo(() => {
    let html = replaceVariables(body, previewData)
    // Preserve empty paragraphs by adding <br> (browsers collapse empty <p></p>)
    html = html.replace(/<p><\/p>/g, "<p><br></p>")
    return html
  }, [body, previewData])

  return (
    <div
      className={cn(
        "rounded-sm border border-gray-200 bg-gray-50 p-4",
        "max-h-[300px] overflow-auto",
        className
      )}
    >
      <div className="space-y-3">
        <div>
          <p className="text-xs font-medium text-gray-500">
            {t("emailTemplates.preview.subject")}:
          </p>
          <p className="text-sm font-semibold text-gray-900">{renderedSubject}</p>
        </div>
        <div className="border-t border-gray-200 pt-3">
          <div
            className="prose prose-xs prose-gray max-w-none"
            dangerouslySetInnerHTML={{ __html: renderedBody }}
          />
        </div>
      </div>
    </div>
  )
}
