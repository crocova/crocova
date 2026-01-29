import { cn } from "@/lib/utils"

type RoleVariant = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER"
type InvitationStatusVariant = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED"
type MemberStatusVariant = "ACTIVE" | "SUSPENDED"
type GenericVariant = "success" | "warning" | "error" | "info" | "neutral"
type CustomVariant = "custom"

export type BadgeVariant =
  | RoleVariant
  | InvitationStatusVariant
  | MemberStatusVariant
  | GenericVariant
  | CustomVariant

export interface BadgeProps<T extends React.ElementType = "span"> {
  readonly children: React.ReactNode
  readonly variant?: BadgeVariant
  readonly size?: "sm" | "md"
  readonly className?: string
  readonly as?: T
  /** Custom color for the "custom" variant (hex color code) */
  readonly customColor?: string
}

const variantStyles: Record<string, string> = {
  // Role variants
  OWNER: "bg-purple-100 text-[#a800b7]",
  ADMIN: "bg-blue-100 text-blue-700",
  MEMBER: "bg-gray-100 text-gray-700",
  VIEWER: "bg-amber-100 text-amber-700",

  // Invitation status variants
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-green-100 text-green-700",
  EXPIRED: "bg-gray-100 text-gray-500",
  REVOKED: "bg-red-100 text-red-700",

  // Member status variants
  ACTIVE: "bg-green-100 text-green-700",
  SUSPENDED: "bg-red-100 text-red-700",

  // Generic variants
  success: "bg-green-100 text-green-700",
  warning: "bg-amber-100 text-amber-700",
  error: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
  neutral: "bg-gray-100 text-gray-700",
}

const sizeStyles = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
}

/**
 * Convert hex to HSL
 */
function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return { h: 0, s: 0, l: 0 }

  const r = parseInt(result[1], 16) / 255
  const g = parseInt(result[2], 16) / 255
  const b = parseInt(result[3], 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 }
}

/**
 * Convert HSL to hex
 */
function hslToHex(h: number, s: number, l: number): string {
  s /= 100
  l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0")
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

/**
 * Create a soft pastel background (like Tailwind's -100 colors)
 */
function getPastelBackground(hexColor: string): string {
  const { h } = hexToHsl(hexColor)
  return hslToHex(h, 40, 94)
}

/**
 * Create a dark text color for contrast (like Tailwind's -700 colors)
 */
function getDarkTextColor(hexColor: string): string {
  const { h } = hexToHsl(hexColor)
  return hslToHex(h, 70, 30)
}

export function Badge<T extends React.ElementType = "span">({
  children,
  variant = "neutral",
  size = "sm",
  className,
  as,
  customColor,
  ...rest
}: BadgeProps<T> & Omit<React.ComponentPropsWithoutRef<T>, keyof BadgeProps<T>>) {
  const Component = as || "span"

  // For custom variant with color, use inline styles
  if (variant === "custom" && customColor) {
    const bgColor = getPastelBackground(customColor)
    const textColor = getDarkTextColor(customColor)
    return (
      <Component
        className={cn(
          "inline-flex items-center justify-center rounded-full font-medium",
          sizeStyles[size],
          className
        )}
        style={{
          backgroundColor: bgColor,
          color: textColor,
        }}
        {...rest}
      >
        {children}
      </Component>
    )
  }

  return (
    <Component
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium",
        variantStyles[variant] || variantStyles.neutral,
        sizeStyles[size],
        className
      )}
      {...rest}
    >
      {children}
    </Component>
  )
}

// Convenience components for specific use cases
export function RoleBadge({
  role,
  size = "sm",
  className,
}: {
  readonly role: RoleVariant
  readonly size?: "sm" | "md"
  readonly className?: string
}) {
  return (
    <Badge variant={role} size={size} className={className}>
      {role}
    </Badge>
  )
}

export function StatusBadge({
  status,
  size = "sm",
  className,
}: {
  readonly status: InvitationStatusVariant | MemberStatusVariant
  readonly size?: "sm" | "md"
  readonly className?: string
}) {
  return (
    <Badge variant={status} size={size} className={className}>
      {status}
    </Badge>
  )
}
