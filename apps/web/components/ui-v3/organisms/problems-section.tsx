import { Section } from "../atoms/semantic"
import { IconCard } from "../molecules/icon-card"
import { SectionHeader } from "../molecules/section-header"

export interface Problem {
  icon: React.ReactNode
  title: string
  description: string
}

interface ProblemsSectionProps {
  readonly title: string
  readonly problems: Problem[]
}

export function ProblemsSection({ title, problems }: ProblemsSectionProps) {
  return (
    <Section padding="xl" bg="white">
      <div className="mx-auto max-w-7xl px-8">
        <SectionHeader title={title} />
        <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-16">
          {problems.map((problem) => (
            <IconCard
              key={`problem-${problem.title}`}
              icon={problem.icon}
              title={problem.title}
              description={problem.description}
              theme="problem"
            />
          ))}
        </div>
      </div>
    </Section>
  )
}
