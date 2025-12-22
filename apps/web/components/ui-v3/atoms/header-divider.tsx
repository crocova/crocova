import { cn } from "@/lib/utils"

export interface HeaderDividerProps {
  readonly className?: string
}

export function HeaderDivider({ className }: HeaderDividerProps) {
  return <div className={cn("mx-1 h-6 w-px bg-gray-200", className)} />
}
