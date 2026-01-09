"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { InterviewerPoolWithMembersDto } from "@/types/interview-template"

import { CalendarIcon, CheckIcon, InterviewersIcon } from "../atoms/icons"

interface PoolStatsRowProps {
  readonly pool: InterviewerPoolWithMembersDto
  readonly className?: string
}

interface CompactStatProps {
  readonly icon: React.ReactNode
  readonly value: string | number
  readonly label: string
  readonly color: "purple" | "green" | "blue"
}

function CompactStat({ icon, value, label, color }: CompactStatProps) {
  const colorClasses = {
    purple: "from-purple-50 to-purple-100/50 text-purple-600",
    green: "from-green-50 to-green-100/50 text-green-600",
    blue: "from-blue-50 to-blue-100/50 text-blue-600",
  }

  const iconColorClasses = {
    purple: "text-purple-500",
    green: "text-green-500",
    blue: "text-blue-500",
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-sm bg-gradient-to-br p-3 transition-all duration-200 hover:scale-105",
        colorClasses[color]
      )}
    >
      <div className={cn("mb-0.5", iconColorClasses[color])}>{icon}</div>
      <span className="text-xl font-bold">{value}</span>
      <span className="text-[10px] font-medium opacity-70">{label}</span>
    </div>
  )
}

export function PoolStatsRow({ pool, className }: PoolStatsRowProps) {
  const t = useTranslations()

  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      {/* Members */}
      <CompactStat
        icon={<InterviewersIcon size="xs" />}
        value={pool.memberCount}
        label={t("interviewerPools.stats.members")}
        color="purple"
      />

      {/* Active Members */}
      <CompactStat
        icon={<CheckIcon size="xs" />}
        value={pool.availableMemberCount}
        label={t("interviewerPools.stats.active")}
        color="green"
      />

      {/* Scheduled This Week */}
      <CompactStat
        icon={<CalendarIcon size="xs" />}
        value={pool.scheduledThisWeek}
        label={t("interviewerPools.stats.scheduled")}
        color="blue"
      />
    </div>
  )
}
