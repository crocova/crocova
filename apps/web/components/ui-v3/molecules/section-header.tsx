import { Heading } from "../atoms/heading"

interface SectionHeaderProps {
  readonly title: string | React.ReactNode
  readonly subtitle?: string
  readonly alignment?: "center" | "left"
}

export function SectionHeader({ title, subtitle, alignment = "center" }: SectionHeaderProps) {
  const alignmentClass = alignment === "center" ? "text-center" : "text-left"

  return (
    <div className={alignmentClass}>
      <Heading level={2} size="3xl" className="mb-6 lg:text-5xl">
        {title}
      </Heading>
      {subtitle && <p className="font-secondary text-lg text-gray-600 lg:text-xl">{subtitle}</p>}
    </div>
  )
}
