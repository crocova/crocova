"use client"

import type { IconType } from "react-icons"
import {
  HiOutlineAcademicCap,
  HiOutlineBriefcase,
  HiOutlineCalendar,
  HiOutlineCash,
  HiOutlineChartBar,
  HiOutlineClock,
  HiOutlineCurrencyDollar,
  HiOutlineDesktopComputer,
  HiOutlineGift,
  HiOutlineGlobe,
  HiOutlineHeart,
  HiOutlineHome,
  HiOutlineLightningBolt,
  HiOutlineOfficeBuilding,
  HiOutlinePaperAirplane,
  HiOutlineShieldCheck,
  HiOutlineSparkles,
  HiOutlineStar,
  HiOutlineSun,
  HiOutlineTrendingUp,
  HiOutlineUserGroup,
  HiOutlineUsers,
} from "react-icons/hi"

// Curated set of icons for benefits/perks
export const PERK_ICONS: Record<string, { icon: IconType; label: string }> = {
  // Compensation
  money: { icon: HiOutlineCurrencyDollar, label: "Compensation" },
  equity: { icon: HiOutlineTrendingUp, label: "Equity" },
  cash: { icon: HiOutlineCash, label: "Bonus" },

  // Time Off
  vacation: { icon: HiOutlineSun, label: "Vacation" },
  calendar: { icon: HiOutlineCalendar, label: "Time Off" },
  clock: { icon: HiOutlineClock, label: "Flexible Hours" },

  // Health & Wellness
  health: { icon: HiOutlineHeart, label: "Health" },
  medical: { icon: HiOutlineShieldCheck, label: "Insurance" },
  fitness: { icon: HiOutlineLightningBolt, label: "Fitness" },

  // Work Style
  home: { icon: HiOutlineHome, label: "Remote Work" },
  office: { icon: HiOutlineOfficeBuilding, label: "Office" },
  remote: { icon: HiOutlineGlobe, label: "Global" },
  desktop: { icon: HiOutlineDesktopComputer, label: "Equipment" },

  // Growth & Learning
  learning: { icon: HiOutlineAcademicCap, label: "Learning" },
  growth: { icon: HiOutlineChartBar, label: "Growth" },
  career: { icon: HiOutlineBriefcase, label: "Career" },

  // Team & Culture
  team: { icon: HiOutlineUserGroup, label: "Team" },
  family: { icon: HiOutlineUsers, label: "Family" },
  travel: { icon: HiOutlinePaperAirplane, label: "Travel" },

  // Extras
  gift: { icon: HiOutlineGift, label: "Perks" },
  star: { icon: HiOutlineStar, label: "Benefits" },
  sparkles: { icon: HiOutlineSparkles, label: "Special" },
}

// Default icon for unknown/emoji values
const DEFAULT_ICON = HiOutlineStar

/**
 * Get the icon component for a perk icon name
 * Falls back to default icon for unknown names (including legacy emojis)
 */
export function getPerkIcon(iconName: string): IconType {
  return PERK_ICONS[iconName]?.icon || DEFAULT_ICON
}

/**
 * Render a perk icon by name
 */
export function PerkIcon({
  name,
  className = "h-5 w-5",
}: {
  readonly name: string
  readonly className?: string
}) {
  const Icon = getPerkIcon(name)
  return <Icon className={className} />
}

/**
 * Get all available perk icons as an array for the picker
 */
export function getPerkIconList(): Array<{ name: string; icon: IconType; label: string }> {
  return Object.entries(PERK_ICONS).map(([name, { icon, label }]) => ({
    name,
    icon,
    label,
  }))
}
