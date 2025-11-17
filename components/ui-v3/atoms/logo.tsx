import Image from "next/image"

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
}

const sizeMap = {
  sm: 32,
  md: 48,
  lg: 64,
  xl: 96,
}

export function Logo({ size = "md", className }: LogoProps) {
  const dimensions = sizeMap[size]

  return (
    <Image
      src="/logo.svg"
      alt="Crocova Logo"
      width={dimensions}
      height={dimensions}
      className={className}
      style={{ width: "100%", height: "100%" }}
      priority
    />
  )
}
