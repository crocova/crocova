interface SectionHeaderProps {
  title: string | React.ReactNode
  subtitle?: string
  alignment?: "center" | "left"
}

export function SectionHeader({ title, subtitle, alignment = "center" }: SectionHeaderProps) {
  const alignmentClass = alignment === "center" ? "text-center" : "text-left"

  return (
    <div className={alignmentClass}>
      <h2 className="font-primary mb-6 text-4xl leading-tight font-bold text-gray-900 lg:text-5xl">
        {title}
      </h2>
      {subtitle && <p className="font-secondary text-lg text-gray-600 lg:text-xl">{subtitle}</p>}
    </div>
  )
}
