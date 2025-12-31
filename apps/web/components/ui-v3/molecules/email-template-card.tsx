"use client"

import { useEffect, useRef } from "react"

import { motion, type Variants } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { EmailTemplateWithDetailsDto } from "@/types/email-template"
import { TemplateCategory, TemplateStatus } from "@/types/email-template"

import { Avatar } from "../atoms/avatar"
import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { EditIcon, MailIcon, TrashIcon } from "../atoms/icons"
import { CardContainer } from "./card-container"

// Animation for highlighted card glow effect
const highlightGlowVariants: Variants = {
  initial: {},
  animate: {
    boxShadow: [
      "0 0 0 0 rgba(168, 0, 183, 0)",
      "0 0 0 8px rgba(168, 0, 183, 0.25)",
      "0 0 0 0 rgba(168, 0, 183, 0)",
    ],
    transition: {
      duration: 1,
      repeat: 3,
      ease: "easeInOut",
    },
  },
}

interface EmailTemplateCardProps {
  readonly template: EmailTemplateWithDetailsDto
  readonly onEdit: () => void
  readonly onDelete: () => void
  readonly canManage: boolean
  readonly isHighlighted?: boolean
}

export function EmailTemplateCard({
  template,
  onEdit,
  onDelete,
  canManage,
  isHighlighted = false,
}: EmailTemplateCardProps) {
  const t = useTranslations()
  const cardRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to card when highlighted
  useEffect(() => {
    if (isHighlighted && cardRef.current) {
      // Small delay to ensure the DOM is ready
      setTimeout(() => {
        cardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })
      }, 100)
    }
  }, [isHighlighted])

  const statusConfig: Record<
    TemplateStatus,
    { label: string; variant: "success" | "warning" | "error" | "info" | "neutral" }
  > = {
    [TemplateStatus.DRAFT]: { label: t("emailTemplates.status.draft"), variant: "warning" },
    [TemplateStatus.PUBLISHED]: {
      label: t("emailTemplates.status.published"),
      variant: "success",
    },
    [TemplateStatus.ARCHIVED]: {
      label: t("emailTemplates.status.archived"),
      variant: "neutral",
    },
  }

  const categoryConfig: Record<TemplateCategory, { label: string; color: string }> = {
    [TemplateCategory.WELCOME]: {
      label: t("emailTemplates.categories.welcome"),
      color: "bg-blue-100 text-blue-700",
    },
    [TemplateCategory.FOLLOW_UP]: {
      label: t("emailTemplates.categories.followUp"),
      color: "bg-purple-100 text-purple-700",
    },
    [TemplateCategory.REMINDER]: {
      label: t("emailTemplates.categories.reminder"),
      color: "bg-amber-100 text-amber-700",
    },
    [TemplateCategory.CONFIRMATION]: {
      label: t("emailTemplates.categories.confirmation"),
      color: "bg-green-100 text-green-700",
    },
    [TemplateCategory.REJECTION]: {
      label: t("emailTemplates.categories.rejection"),
      color: "bg-red-100 text-red-700",
    },
    [TemplateCategory.INTERVIEW_INVITATION]: {
      label: t("emailTemplates.categories.interviewInvitation"),
      color: "bg-indigo-100 text-indigo-700",
    },
    [TemplateCategory.CUSTOM]: {
      label: t("emailTemplates.categories.custom"),
      color: "bg-gray-100 text-gray-700",
    },
  }

  const formatDate = (date: Date | string) => {
    const d = date instanceof Date ? date : new Date(date)
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const status = statusConfig[template.status as TemplateStatus]
  const category = categoryConfig[template.category as TemplateCategory]

  return (
    <motion.div
      ref={cardRef}
      variants={highlightGlowVariants}
      initial="initial"
      animate={isHighlighted ? "animate" : "initial"}
      className="rounded-sm"
    >
      <CardContainer
        padding="md"
        shadow="sm"
        className={cn(
          "group cursor-pointer transition-all hover:shadow-md",
          isHighlighted && "ring-2 ring-purple-400 ring-offset-2"
        )}
      >
        <div onClick={onEdit} className="space-y-4">
          {/* Header with Icon and Badges */}
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-purple-100 text-[#a800b7]">
              <MailIcon size="md" />
            </div>
            <div className="flex items-center gap-2">
              {canManage && (
                <div
                  className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onEdit}
                    className="rounded-sm p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    title={t("common.edit")}
                  >
                    <EditIcon size="sm" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDelete}
                    className="rounded-sm p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    title={t("common.delete")}
                  >
                    <TrashIcon size="sm" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Title & Badges */}
          <div>
            <Heading level={3} size="md" className="transition-colors group-hover:text-purple-700">
              {template.name}
            </Heading>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium",
                  category.color
                )}
              >
                {category.label}
              </span>
              <Badge variant={status.variant}>{status.label}</Badge>
            </div>
            {template.description && (
              <p className="mt-2 line-clamp-2 text-sm text-gray-500">{template.description}</p>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div className="flex items-center gap-2">
              {template.createdBy && (
                <>
                  <Avatar
                    src={undefined}
                    fallback={template.createdBy.name?.[0] || template.createdBy.email[0]}
                    size="sm"
                  />
                  <span className="text-sm text-gray-600">
                    {template.createdBy.name || template.createdBy.email}
                  </span>
                </>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">{t("emailTemplates.stats.usageCount")}</p>
              <p className="text-sm font-semibold text-gray-900">{template.usageCount}</p>
            </div>
          </div>

          {/* Footer */}
          <div className="text-xs text-gray-400">
            {t("emailTemplates.stats.lastSent")}:{" "}
            {template.lastSentAt
              ? formatDate(template.lastSentAt)
              : t("emailTemplates.stats.neverSent")}
          </div>
        </div>
      </CardContainer>
    </motion.div>
  )
}

// Add New Template Card (Dashed)
interface AddEmailTemplateCardProps {
  readonly onClick: () => void
}

export function AddEmailTemplateCard({ onClick }: AddEmailTemplateCardProps) {
  const t = useTranslations()

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={cn(
        "flex h-auto min-h-[280px] flex-col items-center justify-center",
        "rounded-sm border-2 border-dashed border-gray-300 bg-gray-50 p-6",
        "text-gray-500 transition-colors",
        "hover:border-[#a800b7] hover:bg-purple-50 hover:text-[#a800b7]"
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm bg-gray-200 group-hover:bg-purple-100">
        <MailIcon size="md" />
      </div>
      <span className="text-sm font-medium">{t("emailTemplates.create")}</span>
    </Button>
  )
}
