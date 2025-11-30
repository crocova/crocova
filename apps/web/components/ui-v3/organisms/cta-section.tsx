import Link from "next/link"

import { Button } from "../atoms/button"

interface CTASectionProps {
  title: string | React.ReactNode
  description: string
  buttonText: string
  buttonLink: string
  subtext?: string
}

export function CTASection({
  title,
  description,
  buttonText,
  buttonLink,
  subtext,
}: CTASectionProps) {
  return (
    <section className="bg-white py-32">
      <div className="mx-auto max-w-4xl px-8 text-center">
        <h2 className="font-primary mb-6 text-4xl leading-tight font-bold text-gray-900 lg:text-5xl">
          {title}
        </h2>

        <p className="font-secondary mb-10 text-lg text-gray-600 lg:text-xl">{description}</p>

        <Link href={buttonLink}>
          <Button size="lg" className="h-16 px-16 py-7 text-xl shadow-xl hover:shadow-2xl">
            {buttonText}
          </Button>
        </Link>

        {subtext && <p className="font-secondary mt-6 text-sm text-gray-400">{subtext}</p>}
      </div>
    </section>
  )
}
