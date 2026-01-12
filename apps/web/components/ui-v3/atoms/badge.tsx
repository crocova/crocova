import { cn } from "@/lib/utils"

type RoleVariant = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER"
type InvitationStatusVariant = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED"
type MemberStatusVariant = "ACTIVE" | "SUSPENDED"
type GenericVariant = "success" | "warning" | "error" | "info" | "neutral"

export type BadgeVariant =
  | RoleVariant
  | InvitationStatusVariant
  | MemberStatusVariant
  | GenericVariant

export interface BadgeProps<T extends React.ElementType = "span"> {
  readonly children: React.ReactNode
  readonly variant?: BadgeVariant
  readonly size?: "sm" | "md"
  readonly className?: string
  readonly as?: T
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

export function Badge<T extends React.ElementType = "span">({
  children,
  variant = "neutral",
  size = "sm",
  className,
  as,
  ...rest
}: BadgeProps<T> & Omit<React.ComponentPropsWithoutRef<T>, keyof BadgeProps<T>>) {
  const Component = as || "span"
  return (
    <Component
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium",
        variantStyles[variant],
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
