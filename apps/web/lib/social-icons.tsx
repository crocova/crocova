"use client"

import type { IconType } from "react-icons"
import { FaFacebook, FaGlobe, FaInstagram, FaLinkedin, FaTwitter } from "react-icons/fa"
import { SiGlassdoor } from "react-icons/si"

// Social media icons for career pages
export const SOCIAL_ICONS: Record<string, { icon: IconType; label: string }> = {
  website: { icon: FaGlobe, label: "Website" },
  linkedin: { icon: FaLinkedin, label: "LinkedIn" },
  twitter: { icon: FaTwitter, label: "Twitter/X" },
  facebook: { icon: FaFacebook, label: "Facebook" },
  instagram: { icon: FaInstagram, label: "Instagram" },
  glassdoor: { icon: SiGlassdoor, label: "Glassdoor" },
}

// Default icon for unknown platforms
const DEFAULT_ICON = FaGlobe

/**
 * Get the icon component for a social platform
 * Falls back to globe icon for unknown platforms
 */
export function getSocialIcon(platformName: string): IconType {
  return SOCIAL_ICONS[platformName]?.icon || DEFAULT_ICON
}

/**
 * Render a social icon by platform name
 */
export function SocialIcon({
  name,
  className = "h-5 w-5",
}: {
  readonly name: string
  readonly className?: string
}) {
  const Icon = getSocialIcon(name)
  return <Icon className={className} />
}
