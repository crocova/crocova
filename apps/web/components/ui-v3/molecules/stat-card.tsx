interface StatCardProps {
  readonly value: string
  readonly label: string
}

export function StatCard({ value, label }: StatCardProps) {
  return (
    <div className="text-center">
      <div className="font-primary mb-4 text-6xl leading-none font-bold text-[#a800b7] lg:text-7xl">
        {value}
      </div>
      <p className="font-secondary text-lg text-gray-600">{label}</p>
    </div>
  )
}
