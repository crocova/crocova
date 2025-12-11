import { Heading } from "../atoms/heading"

interface StepCardProps {
  readonly stepNumber: number
  readonly title: string
  readonly description: string
  readonly className?: string
}

export function StepCard({ stepNumber, title, description, className = "" }: StepCardProps) {
  return (
    <div className={className}>
      <div className="font-primary mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-[#a800b7]">
        {stepNumber}
      </div>
      <Heading level={3} size="sm" className="mb-2">
        {title}
      </Heading>
      <p className="font-secondary text-sm text-gray-600">{description}</p>
    </div>
  )
}
