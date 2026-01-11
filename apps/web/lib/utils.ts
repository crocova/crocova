import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Calculate relative luminance of a hex color
 * Based on WCAG 2.0 formula
 */
export function getLuminance(hex: string): number {
  const rgb = hex
    .replace("#", "")
    .match(/.{2}/g)
    ?.map((x) => parseInt(x, 16) / 255) || [0, 0, 0]

  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)))

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Determine if text should be light or dark based on background color
 * Returns "white" for dark backgrounds, "black" for light backgrounds
 */
export function getContrastTextColor(backgroundColor: string): "white" | "black" {
  const luminance = getLuminance(backgroundColor)
  return luminance > 0.179 ? "black" : "white"
}
