import Link from "next/link"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { Section } from "../atoms/semantic"

interface CTASectionProps {
  readonly title: string | React.ReactNode
  readonly description: string
  readonly buttonText: string
  readonly buttonLink: string
  readonly subtext?: string
}

export function CTASection({
  title,
  description,
  buttonText,
  buttonLink,
  subtext,
}: CTASectionProps) {
  return (
    <Section padding="xl" bg="white">
      <div className="mx-auto max-w-4xl px-8 text-center">
        <Heading level={2} size="3xl" className="mb-6 lg:text-5xl">
          {title}
        </Heading>

        <p className="font-secondary mb-10 text-lg text-gray-600 lg:text-xl">{description}</p>

        <Link href={buttonLink}>
          <Button size="lg" className="h-16 px-16 py-7 text-xl shadow-xl hover:shadow-2xl">
            {buttonText}
          </Button>
        </Link>

        {subtext && <p className="font-secondary mt-6 text-sm text-gray-400">{subtext}</p>}
      </div>
    </Section>
  )
}
