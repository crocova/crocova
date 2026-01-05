// Interviewer colors - each interviewer gets assigned one based on index
export const INTERVIEWER_COLORS = [
  {
    name: "blue",
    bg: "bg-blue-100",
    bgHover: "hover:bg-blue-200",
    border: "border-blue-400",
    text: "text-blue-700",
    dot: "bg-blue-500",
  },
  {
    name: "green",
    bg: "bg-green-100",
    bgHover: "hover:bg-green-200",
    border: "border-green-400",
    text: "text-green-700",
    dot: "bg-green-500",
  },
  {
    name: "purple",
    bg: "bg-purple-100",
    bgHover: "hover:bg-purple-200",
    border: "border-purple-400",
    text: "text-purple-700",
    dot: "bg-purple-500",
  },
  {
    name: "amber",
    bg: "bg-amber-100",
    bgHover: "hover:bg-amber-200",
    border: "border-amber-400",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
  {
    name: "rose",
    bg: "bg-rose-100",
    bgHover: "hover:bg-rose-200",
    border: "border-rose-400",
    text: "text-rose-700",
    dot: "bg-rose-500",
  },
  {
    name: "cyan",
    bg: "bg-cyan-100",
    bgHover: "hover:bg-cyan-200",
    border: "border-cyan-400",
    text: "text-cyan-700",
    dot: "bg-cyan-500",
  },
  {
    name: "indigo",
    bg: "bg-indigo-100",
    bgHover: "hover:bg-indigo-200",
    border: "border-indigo-400",
    text: "text-indigo-700",
    dot: "bg-indigo-500",
  },
  {
    name: "emerald",
    bg: "bg-emerald-100",
    bgHover: "hover:bg-emerald-200",
    border: "border-emerald-400",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
] as const

// Get color by index (wraps around if more interviewers than colors)
export function getInterviewerColor(index: number) {
  return INTERVIEWER_COLORS[index % INTERVIEWER_COLORS.length]
}

// Interview status styles
export const STATUS_STYLES = {
  SCHEDULED: {
    overlay: "",
    border: "",
  },
  COMPLETED: {
    overlay: "bg-green-50/50",
    border: "border-l-green-500",
  },
  CANCELLED: {
    overlay: "bg-gray-100/80 line-through",
    border: "border-l-gray-400",
  },
  NO_SHOW: {
    overlay: "bg-red-50/50",
    border: "border-l-red-500",
  },
  RESCHEDULED: {
    overlay: "",
    border: "border-l-yellow-500",
  },
  PENDING_SCHEDULING: {
    overlay: "bg-gray-50/50",
    border: "border-l-gray-400 border-dashed",
  },
} as const

// Default time range
export const DEFAULT_START_HOUR = 8
export const DEFAULT_END_HOUR = 18

// Day names
export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const
export const DAY_NAMES_FULL = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const

// Month names
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const

// Interview format icons
export const FORMAT_ICONS = {
  VIDEO_CALL: "📹",
  PHONE: "📞",
  IN_PERSON: "🏢",
} as const
