import { Section } from "../atoms/semantic"
import { SectionHeader } from "../molecules/section-header"
import { StatCard } from "../molecules/stat-card"

export interface Stat {
  value: string
  label: string
}

interface StatsSectionProps {
  readonly title: string
  readonly stats: Stat[]
}

export function StatsSection({ title, stats }: StatsSectionProps) {
  return (
    <Section padding="xl" bg="gray">
      <div className="mx-auto max-w-6xl px-8">
        <SectionHeader title={title} />
        <div className="mt-16 grid grid-cols-1 gap-16 md:grid-cols-3">
          {stats.map((stat) => (
            <StatCard key={`stat-${stat.label}`} value={stat.value} label={stat.label} />
          ))}
        </div>
      </div>
    </Section>
  )
}
