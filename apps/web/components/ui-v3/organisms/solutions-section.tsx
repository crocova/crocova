import { Section } from "../atoms/semantic"
import { IconCard } from "../molecules/icon-card"
import { SectionHeader } from "../molecules/section-header"

export interface Solution {
  icon: React.ReactNode
  title: string
  description: string
}

interface SolutionsSectionProps {
  readonly title: string
  readonly subtitle?: string
  readonly solutions: Solution[]
}

export function SolutionsSection({ title, subtitle, solutions }: SolutionsSectionProps) {
  return (
    <Section padding="xl" bg="gradient">
      <div className="mx-auto max-w-7xl px-8">
        <SectionHeader title={title} subtitle={subtitle} />
        <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-16">
          {solutions.map((solution) => (
            <IconCard
              key={`solution-${solution.title}`}
              icon={solution.icon}
              title={solution.title}
              description={solution.description}
              theme="solution"
            />
          ))}
        </div>
      </div>
    </Section>
  )
}
