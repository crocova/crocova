import { cn } from "@/lib/utils"

interface LinearIconProps {
  readonly size?: "xs" | "sm" | "md" | "lg"
  readonly className?: string
}

const sizeMap = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-8 w-8",
}

export function LinearIcon({ size = "md", className }: LinearIconProps) {
  return (
    <svg
      className={cn(sizeMap[size], className)}
      viewBox="0 0 100 100"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.22 57.05a49.88 49.88 0 0 0 37.73 37.73L5.22 57.05Zm-1.14 8.34A50.01 50.01 0 0 0 50 100c27.61 0 50-22.39 50-50 0-27.61-22.39-50-50-50C22.39 0 0 22.39 0 50c0 5.32.83 10.44 2.37 15.25l35.1-35.1a5 5 0 0 1 7.07 7.07L4.08 77.68Zm47.06-14.25L79.2 22.08A34.99 34.99 0 0 0 50 15c-19.33 0-35 15.67-35 35 0 11.28 5.34 21.32 13.63 27.72l28.51-28.58a5 5 0 0 1 7.07 7.07L35.72 84.63A34.84 34.84 0 0 0 50 85c19.33 0 35-15.67 35-35a34.99 34.99 0 0 0-7.08-21.2L51.14 55.59a5 5 0 0 1-7.07-7.07l7.07 2.62Z"
      />
    </svg>
  )
}
