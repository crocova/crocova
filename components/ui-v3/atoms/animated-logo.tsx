"use client"

import { useReducedMotion, useScroll, useTransform } from "framer-motion"
import * as motion from "motion/react-client"
import { Logo } from "./logo"

interface AnimatedLogoProps {
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
}

export function AnimatedLogo({ size = "xl", className = "" }: AnimatedLogoProps) {
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()

  // Map scroll progress to rotation - 3 full rotations as user scrolls through page
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 1080])

  // If user prefers reduced motion, render static logo
  if (shouldReduceMotion) {
    return (
      <div className={className}>
        <Logo size={size} />
      </div>
    )
  }

  // Scroll-controlled rotation - rotates as user scrolls up/down
  return (
    <motion.div
      className={className}
      style={{
        rotate,
        transformOrigin: "center center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Logo size={size} />
    </motion.div>
  )
}
