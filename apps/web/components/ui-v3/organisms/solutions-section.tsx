import { SectionHeader } from "../molecules/section-header"
import { IconCard } from "../molecules/icon-card"

export interface Solution {
  icon: React.ReactNode
  title: string
  description: string
}

interface SolutionsSectionProps {
  title: string
  subtitle?: string
  solutions: Solution[]
}

export function SolutionsSection({ title, subtitle, solutions }: SolutionsSectionProps) {
  return (
    <section className="bg-gradient-to-b from-purple-50/40 to-white py-32">
      <div className="mx-auto max-w-7xl px-8">
        <SectionHeader title={title} subtitle={subtitle} />
        <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-16">
          {solutions.map((solution, index) => (
            <IconCard
              key={index}
              icon={solution.icon}
              title={solution.title}
              description={solution.description}
              theme="solution"
            />
          ))}
        </div>
      </div>
    </section>
  )
}
