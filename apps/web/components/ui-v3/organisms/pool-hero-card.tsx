"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { InterviewerPoolWithMembersDto, PoolSelectionMode } from "@/types/interview-template"

import { Heading } from "../atoms/heading"
import { CalendarIcon, CheckIcon, InterviewersIcon } from "../atoms/icons"

interface PoolHeroCardProps {
  readonly pool: InterviewerPoolWithMembersDto
  readonly className?: string
}

// Selection mode display names and colors
const SELECTION_MODE_CONFIG: Record<PoolSelectionMode, { labelKey: string; color: string }> = {
  ROUND_ROBIN: { labelKey: "ROUND_ROBIN", color: "bg-purple-100 text-purple-700" },
  LOAD_BALANCED: { labelKey: "LOAD_BALANCED", color: "bg-green-100 text-green-700" },
  RANDOM: { labelKey: "RANDOM", color: "bg-amber-100 text-amber-700" },
  MANUAL: { labelKey: "MANUAL", color: "bg-blue-100 text-blue-700" },
}

interface StatCardProps {
  readonly icon: React.ReactNode
  readonly value: string | number
  readonly label: string
  readonly color: "purple" | "green" | "blue" | "amber"
}

function StatCard({ icon, value, label, color }: StatCardProps) {
  const colorClasses = {
    purple: "from-purple-50 to-purple-100/50 text-purple-600",
    green: "from-green-50 to-green-100/50 text-green-600",
    blue: "from-blue-50 to-blue-100/50 text-blue-600",
    amber: "from-amber-50 to-amber-100/50 text-amber-600",
  }

  const iconColorClasses = {
    purple: "text-purple-500",
    green: "text-green-500",
    blue: "text-blue-500",
    amber: "text-amber-500",
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-xl bg-gradient-to-br p-4 transition-all duration-200 hover:scale-105",
        colorClasses[color]
      )}
    >
      <div className={cn("mb-1", iconColorClasses[color])}>{icon}</div>
      <span className="text-2xl font-bold">{value}</span>
      <span className="text-xs font-medium opacity-70">{label}</span>
    </div>
  )
}

export function PoolHeroCard({ pool, className }: PoolHeroCardProps) {
  const t = useTranslations()
  const modeConfig = SELECTION_MODE_CONFIG[pool.selectionMode]

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-gray-100 bg-white/80 shadow-lg shadow-gray-200/50 backdrop-blur-sm",
        className
      )}
    >
      {/* Header Section */}
      <div className="p-6 pb-4">
        <div className="flex items-start gap-4">
          {/* Pool Icon with Gradient */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-200">
            <InterviewersIcon size="lg" className="text-white" />
          </div>

          {/* Pool Name and Description */}
          <div className="min-w-0 flex-1">
            <Heading level={1} size="xl" className="text-gray-900">
              {pool.name}
            </Heading>
            {pool.description && <p className="mt-1 text-gray-500">{pool.description}</p>}
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="border-t border-gray-100 bg-gray-50/50 p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {/* Members */}
          <StatCard
            icon={<InterviewersIcon size="sm" />}
            value={pool.memberCount}
            label={t("interviewerPools.stats.totalMembers")}
            color="purple"
          />

          {/* Available */}
          <StatCard
            icon={<CheckIcon size="sm" />}
            value={pool.availableMemberCount}
            label={t("interviewerPools.stats.availableMembers")}
            color="green"
          />

          {/* This Week */}
          <StatCard
            icon={<CalendarIcon size="sm" />}
            value={pool.scheduledThisWeek}
            label={t("interviewerPools.stats.thisWeek")}
            color="blue"
          />

          {/* Selection Mode */}
          <div className="flex flex-col items-center rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 text-amber-600 transition-all duration-200 hover:scale-105">
            <span
              className={cn(
                "mb-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                modeConfig.color
              )}
            >
              {t(`interviewerPools.selectionModes.${modeConfig.labelKey}`)}
            </span>
            <span className="mt-1 text-xs font-medium opacity-70">
              {t("interviewerPools.selectionMode")}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
