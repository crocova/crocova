import { cn } from "@/lib/utils"

export interface LoadingSkeletonProps {
  readonly variant?: "card" | "table" | "list" | "text" | "page-header"
  readonly count?: number
  readonly className?: string
}

function SkeletonBox({ className }: { readonly className?: string }) {
  return <div className={cn("animate-pulse rounded bg-gray-200", className)} />
}

function CardSkeleton() {
  return <SkeletonBox className="h-64 rounded-2xl" />
}

function TableRowSkeleton() {
  return (
    <div className="flex items-center gap-4 py-4">
      <SkeletonBox className="h-10 w-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <SkeletonBox className="h-4 w-3/4" />
        <SkeletonBox className="h-3 w-1/2" />
      </div>
      <SkeletonBox className="h-6 w-20 rounded-full" />
    </div>
  )
}

function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-3 py-2">
      <SkeletonBox className="h-8 w-8 rounded" />
      <SkeletonBox className="h-4 flex-1" />
    </div>
  )
}

function TextSkeleton() {
  return (
    <div className="space-y-2">
      <SkeletonBox className="h-4 w-full" />
      <SkeletonBox className="h-4 w-5/6" />
      <SkeletonBox className="h-4 w-4/6" />
    </div>
  )
}

function PageHeaderSkeleton() {
  return (
    <div className="mb-8">
      <SkeletonBox className="h-8 w-32" />
      <SkeletonBox className="mt-2 h-4 w-48" />
    </div>
  )
}

export function LoadingSkeleton({ variant = "card", count = 1, className }: LoadingSkeletonProps) {
  const items = Array.from({ length: count }, (_, i) => i)

  const renderSkeleton = () => {
    switch (variant) {
      case "card":
        return (
          <div className={cn("grid gap-6 md:grid-cols-2 lg:grid-cols-3", className)}>
            {items.map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        )
      case "table":
        return (
          <div className={cn("divide-y divide-gray-200", className)}>
            {items.map((i) => (
              <TableRowSkeleton key={i} />
            ))}
          </div>
        )
      case "list":
        return (
          <div className={cn("space-y-1", className)}>
            {items.map((i) => (
              <ListItemSkeleton key={i} />
            ))}
          </div>
        )
      case "text":
        return (
          <div className={className}>
            {items.map((i) => (
              <TextSkeleton key={i} />
            ))}
          </div>
        )
      case "page-header":
        return <PageHeaderSkeleton />
      default:
        return null
    }
  }

  return renderSkeleton()
}

// Export individual skeleton components for custom compositions
export {
  SkeletonBox,
  CardSkeleton,
  TableRowSkeleton,
  ListItemSkeleton,
  TextSkeleton,
  PageHeaderSkeleton,
}
