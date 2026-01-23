"use client"

import { motion } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import type {
  InterviewerPoolWithDetailsDto,
  InterviewerSlotAssignment,
  InterviewFormat,
  InterviewTemplateWithDetailsDto,
  PoolSelectionMode,
} from "@/types/interview-template"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { BuildingIcon, ClockIcon, PhoneIcon, UsersIcon, VideoIcon } from "../atoms/icons"
import { CardContainer } from "../molecules/card-container"
import { SkeletonBox } from "../molecules/loading-skeleton"
import { Modal, ModalFooter } from "../molecules/modal"
import { EditorHeader } from "../organisms/editor-header"

// Icon type for stat cards
type IconComponent = React.ComponentType<{ size?: "xs" | "sm" | "md" | "lg"; className?: string }>

// Format icons mapping
const FORMAT_ICONS: Record<InterviewFormat, IconComponent> = {
  VIDEO_CALL: VideoIcon,
  PHONE: PhoneIcon,
  IN_PERSON: BuildingIcon,
}

// Selection mode labels
const SELECTION_MODE_LABELS: Record<PoolSelectionMode, string> = {
  ROUND_ROBIN: "Round-robin",
  LOAD_BALANCED: "Load balanced",
  RANDOM: "Random",
  MANUAL: "Manual",
}

interface InterviewTemplateDetailTemplateProps {
  // Data
  readonly template: InterviewTemplateWithDetailsDto | null
  readonly pools: InterviewerPoolWithDetailsDto[]

  // State
  readonly isLoading: boolean
  readonly canManageTemplates: boolean
  readonly showDeleteConfirm: boolean
  readonly isDeleting: boolean

  // Handlers
  readonly onEdit: () => void
  readonly onDelete: () => void
  readonly onConfirmDelete: () => void
  readonly onCancelDelete: () => void
  readonly onBack: () => void
}

// =============================================================================
// HELPER COMPONENTS
// =============================================================================

/**
 * Stat card for displaying key metrics at the top
 */
function StatCard({
  icon: Icon,
  value,
  label,
  isLoading,
}: {
  readonly icon: IconComponent
  readonly value?: string
  readonly label: string
  readonly isLoading?: boolean
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-sm p-3 transition-all duration-200 hover:scale-105"
      style={{
        background:
          "linear-gradient(to bottom right, rgba(128, 1, 138, 0.05), rgba(128, 1, 138, 0.1))",
        color: "#80018A",
      }}
    >
      <div className="mb-0.5" style={{ color: "#80018A" }}>
        <Icon size="sm" />
      </div>
      {isLoading || !value ? (
        <SkeletonBox className="my-0.5 h-6 w-16 rounded" />
      ) : (
        <span className="text-xl font-bold">{value}</span>
      )}
      <span className="text-[10px] font-medium opacity-70">{label}</span>
    </div>
  )
}

/**
 * Section header - plain uppercase text
 */
function SectionHeader({ children }: { readonly children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
        {children}
      </span>
    </div>
  )
}

/**
 * Detail row for displaying label-value pairs
 */
function DetailRow({
  label,
  value,
  children,
  isLoading,
}: {
  readonly label: string
  readonly value?: string | number | null
  readonly children?: React.ReactNode
  readonly isLoading?: boolean
}) {
  return (
    <div className="flex justify-between border-b border-gray-100 py-3 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      {isLoading ? (
        <SkeletonBox className="h-5 w-20 rounded" />
      ) : (
        children || <span className="text-sm font-medium text-gray-900">{value}</span>
      )}
    </div>
  )
}

/**
 * Interviewer slot card with resolved pool name
 */
function InterviewerSlotCard({
  slot,
  index,
  pools,
}: {
  readonly slot: InterviewerSlotAssignment
  readonly index: number
  readonly pools: InterviewerPoolWithDetailsDto[]
}) {
  const t = useTranslations()

  // Resolve pool name from ID
  const pool = slot.type === "POOL" && slot.poolId ? pools.find((p) => p.id === slot.poolId) : null

  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3 transition-all hover:border-gray-200 hover:bg-gray-50">
      <div className="flex items-start gap-3">
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
          style={{ backgroundColor: "#80018A" }}
        >
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-900">
            {slot.type === "POOL"
              ? t("interviewTemplates.fromPool")
              : t("interviewTemplates.specificPerson")}
          </p>
          {pool && (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium" style={{ color: "#80018A" }}>
                {pool.name}
              </span>
              <span className="text-xs text-gray-400">
                {pool.memberCount} {pool.memberCount === 1 ? "member" : "members"} ·{" "}
                {SELECTION_MODE_LABELS[pool.selectionMode]}
              </span>
            </div>
          )}
          {!pool && slot.type === "POOL" && slot.poolId && (
            <p className="mt-0.5 text-xs text-gray-400">{t("interviewTemplates.poolNotFound")}</p>
          )}
          {slot.type === "SPECIFIC" && slot.interviewerId && (
            <p className="mt-0.5 text-xs text-gray-500">
              {t("interviewTemplates.specificInterviewerAssigned")}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * Skeleton for interviewer slot card during loading
 */
function InterviewerSlotSkeleton({ index }: { readonly index: number }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3">
      <div className="flex items-start gap-3">
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
          style={{ backgroundColor: "#80018A" }}
        >
          {index + 1}
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <SkeletonBox className="h-4 w-24 rounded" />
          <SkeletonBox className="h-3 w-48 rounded" />
        </div>
      </div>
    </div>
  )
}

// =============================================================================
// ACTION BUILDERS
// =============================================================================

/**
 * Builds the cancel/edit action object for the header
 */
function buildEditAction(
  label: string,
  isLoading: boolean,
  canManageTemplates: boolean,
  onEdit: () => void
) {
  let handleClick: () => void
  if (isLoading) {
    handleClick = () => {}
  } else {
    handleClick = onEdit
  }

  return {
    label,
    onClick: handleClick,
    disabled: isLoading || !canManageTemplates,
    variant: "outline" as const,
  }
}

/**
 * Builds the danger action object for the header
 */
function buildDangerAction(
  canManageTemplates: boolean,
  isLoading: boolean,
  onDelete: () => void,
  label: string
) {
  if (!canManageTemplates) {
    return undefined
  }

  let handleClick: () => void
  if (isLoading) {
    handleClick = () => {}
  } else {
    handleClick = onDelete
  }

  return {
    label,
    onClick: handleClick,
    disabled: isLoading,
    variant: "warning" as const,
  }
}

// =============================================================================
// CONTENT COMPONENTS
// =============================================================================

interface TemplateSkeletonContentProps {
  readonly t: ReturnType<typeof useTranslations>
}

/**
 * Skeleton loading state content
 */
function TemplateSkeletonContent({ t }: TemplateSkeletonContentProps) {
  return (
    <>
      <div className="mb-6 grid grid-cols-3 gap-3">
        <StatCard icon={VideoIcon} label={t("interviewTemplates.format")} isLoading />
        <StatCard icon={ClockIcon} label={t("interviewTemplates.duration")} isLoading />
        <StatCard icon={UsersIcon} label={t("interviewTemplates.interviewType")} isLoading />
      </div>

      <div className="my-6 border-t border-gray-200" />

      <SectionHeader>{t("interviewTemplates.sections.scheduling")}</SectionHeader>
      <DetailRow label={t("interviewTemplates.schedulingWindow")} isLoading />
      <DetailRow label={t("interviewTemplates.bufferTime")} isLoading />

      <div className="my-6 border-t border-gray-200" />

      <SectionHeader>{t("interviewTemplates.sections.interviewers")}</SectionHeader>
      <div className="space-y-2">
        <InterviewerSlotSkeleton index={0} />
      </div>

      <div className="my-6 border-t border-gray-200" />

      <SectionHeader>{t("interviewTemplates.sections.reschedule")}</SectionHeader>
      <DetailRow label={t("interviewTemplates.allowReschedule")} isLoading />
      <DetailRow label={t("interviewTemplates.maxReschedules")} isLoading />
      <DetailRow label={t("interviewTemplates.rescheduleDeadline")} isLoading />

      <div className="mt-6 border-t border-gray-100 pt-4">
        <SkeletonBox className="h-3 w-64 rounded" />
      </div>
    </>
  )
}

interface TemplateLoadedContentProps {
  readonly template: InterviewTemplateWithDetailsDto
  readonly pools: InterviewerPoolWithDetailsDto[]
  readonly t: ReturnType<typeof useTranslations>
  readonly formatDate: (date: string) => string
}

/**
 * Loaded template content
 */
function TemplateLoadedContent({ template, pools, t, formatDate }: TemplateLoadedContentProps) {
  return (
    <>
      <div className="mb-6 grid grid-cols-3 gap-3">
        <StatCard
          icon={FORMAT_ICONS[template.format]}
          value={t(`interviewTemplates.formats.${template.format}`)}
          label={t("interviewTemplates.format")}
        />
        <StatCard
          icon={ClockIcon}
          value={`${template.duration} min`}
          label={t("interviewTemplates.duration")}
        />
        <StatCard
          icon={UsersIcon}
          value={template.interviewerCount === 1 ? "1:1" : `Panel (${template.interviewerCount})`}
          label={t("interviewTemplates.interviewType")}
        />
      </div>

      <div className="my-6 border-t border-gray-200" />

      <SectionHeader>{t("interviewTemplates.sections.scheduling")}</SectionHeader>
      <DetailRow
        label={t("interviewTemplates.schedulingWindow")}
        value={`${template.schedulingWindowDays} days`}
      />
      <DetailRow
        label={t("interviewTemplates.bufferTime")}
        value={`${template.bufferMinutes} min`}
      />

      <div className="my-6 border-t border-gray-200" />

      <SectionHeader>{t("interviewTemplates.sections.interviewers")}</SectionHeader>
      <div className="space-y-2">
        {template.interviewerSlots.map((slot, index) => (
          <InterviewerSlotCard key={index} slot={slot} index={index} pools={pools} />
        ))}
      </div>

      <div className="my-6 border-t border-gray-200" />

      <SectionHeader>{t("interviewTemplates.sections.reschedule")}</SectionHeader>
      <DetailRow label={t("interviewTemplates.allowReschedule")}>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
            template.allowReschedule ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
          }`}
        >
          {template.allowReschedule
            ? t("interviewTemplates.enabled")
            : t("interviewTemplates.disabled")}
        </span>
      </DetailRow>
      {template.allowReschedule && (
        <>
          <DetailRow
            label={t("interviewTemplates.maxReschedules")}
            value={`${template.maxReschedules} ${template.maxReschedules === 1 ? "time" : "times"}`}
          />
          <DetailRow
            label={t("interviewTemplates.rescheduleDeadline")}
            value={`${template.rescheduleDeadlineHours} ${
              template.rescheduleDeadlineHours === 1 ? "hour" : "hours"
            }`}
          />
        </>
      )}

      <div className="mt-6 border-t border-gray-100 pt-4">
        <p className="text-xs text-gray-400">
          {t("interviewTemplates.createdDate", {
            date: formatDate(template.createdAt),
          })}{" "}
          ·{" "}
          {t("interviewTemplates.lastUpdatedDate", {
            date: formatDate(template.updatedAt),
          })}
        </p>
        {template.usageCount > 0 && (
          <p className="mt-1 text-xs font-medium" style={{ color: "#80018A" }}>
            {template.usageCount === 1
              ? t("interviewTemplates.usedOnce")
              : t("interviewTemplates.usedTimes", { count: template.usageCount })}
          </p>
        )}
      </div>
    </>
  )
}

interface DeleteConfirmModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onConfirm: () => void
  readonly isDeleting: boolean
  readonly usageCount: number
  readonly t: ReturnType<typeof useTranslations>
}

/**
 * Delete confirmation modal
 */
function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
  usageCount,
  t,
}: DeleteConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("interviewTemplates.delete")} size="sm">
      <div className="py-4">
        <p className="text-gray-600">{t("interviewTemplates.deleteConfirm")}</p>
        {usageCount > 0 && (
          <p className="mt-2 text-sm text-amber-600">
            {t("interviewTemplates.deleteWarning", { count: usageCount })}
          </p>
        )}
      </div>
      <ModalFooter>
        <Button variant="outline" onClick={onClose} disabled={isDeleting}>
          {t("common.cancel")}
        </Button>
        <Button onClick={onConfirm} disabled={isDeleting} className="bg-red-600 hover:bg-red-700">
          {isDeleting ? t("common.deleting") : t("interviewTemplates.delete")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function InterviewTemplateDetailTemplate({
  template,
  pools,
  isLoading,
  canManageTemplates,
  showDeleteConfirm,
  isDeleting,
  onEdit,
  onDelete,
  onConfirmDelete,
  onCancelDelete,
  onBack,
}: InterviewTemplateDetailTemplateProps) {
  const t = useTranslations()

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
  }

  // Not found state (only after loading completes)
  if (!template && !isLoading) {
    return (
      <>
        <EditorHeader
          title={t("interviewTemplates.templateNotFound")}
          subtitle={t("interviewTemplates.templateNotFoundDescription")}
          onBack={onBack}
          cancelAction={{
            label: t("common.back"),
            onClick: onBack,
            variant: "ghost",
          }}
        />
        <div className="p-8">
          <div className="py-12 text-center">
            <Heading level={2} size="lg" className="text-gray-900">
              {t("interviewTemplates.templateNotFound")}
            </Heading>
            <p className="mt-2 text-gray-500">
              {t("interviewTemplates.templateNotFoundDescription")}
            </p>
          </div>
        </div>
      </>
    )
  }

  // Build action objects using helper functions
  const editAction = buildEditAction(
    t("interviewTemplates.edit"),
    isLoading,
    canManageTemplates,
    onEdit
  )
  const dangerAction = buildDangerAction(
    canManageTemplates,
    isLoading,
    onDelete,
    t("interviewTemplates.delete")
  )

  // Determine header content
  let headerTitle: string
  let headerSubtitle: string
  if (isLoading) {
    headerTitle = t("interviewTemplates.loadingPlaceholder")
    headerSubtitle = t("interviewTemplates.subtitle")
  } else {
    headerTitle = template!.name
    headerSubtitle = template!.description || t("interviewTemplates.subtitle")
  }

  // Main render - animation starts immediately, content swaps when data loads
  return (
    <>
      <EditorHeader
        title={headerTitle}
        subtitle={headerSubtitle}
        onBack={onBack}
        cancelAction={editAction}
        dangerAction={dangerAction}
      />

      <motion.div
        className="p-8"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
      >
        <CardContainer padding="lg" shadow="sm" className="max-w-2xl">
          {isLoading ? (
            <TemplateSkeletonContent t={t} />
          ) : (
            <TemplateLoadedContent
              template={template!}
              pools={pools}
              t={t}
              formatDate={formatDate}
            />
          )}
        </CardContainer>
      </motion.div>

      {!isLoading && template && (
        <DeleteConfirmModal
          isOpen={showDeleteConfirm}
          onClose={onCancelDelete}
          onConfirm={onConfirmDelete}
          isDeleting={isDeleting}
          usageCount={template.usageCount}
          t={t}
        />
      )}
    </>
  )
}
