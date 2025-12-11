import { cn } from "@/lib/utils"

type RoleVariant = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER"
type InvitationStatusVariant = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED"
type MemberStatusVariant = "ACTIVE" | "SUSPENDED"
type GenericVariant = "success" | "warning" | "error" | "info" | "neutral"

export interface BadgeProps {
  readonly children: React.ReactNode
  readonly variant?: RoleVariant | InvitationStatusVariant | MemberStatusVariant | GenericVariant
  readonly size?: "sm" | "md"
  readonly className?: string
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

export function Badge({ children, variant = "neutral", size = "sm", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {children}
    </span>
  )
}

// Convenience components for specific use cases
export function RoleBadge({
  role,
  size = "sm",
  className,
}: {
  role: RoleVariant
  size?: "sm" | "md"
  className?: string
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
  status: InvitationStatusVariant | MemberStatusVariant
  size?: "sm" | "md"
  className?: string
}) {
  return (
    <Badge variant={status} size={size} className={className}>
      {status}
    </Badge>
  )
}
