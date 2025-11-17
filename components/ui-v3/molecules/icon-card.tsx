interface IconCardProps {
  icon: React.ReactNode
  title: string
  description: string
  theme?: "problem" | "solution"
}

export function IconCard({ icon, title, description, theme = "solution" }: IconCardProps) {
  const bgColor = theme === "problem" ? "bg-red-100" : "bg-purple-100"
  const iconColor = theme === "problem" ? "text-red-600" : "text-[#a800b7]"

  return (
    <div className="text-center">
      <div
        className={`mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl ${bgColor}`}
      >
        <div className={`h-10 w-10 ${iconColor}`}>{icon}</div>
      </div>
      <h3 className="font-primary mb-3 text-xl leading-tight font-bold text-gray-900">{title}</h3>
      <p className="font-secondary text-base text-gray-600">{description}</p>
    </div>
  )
}
