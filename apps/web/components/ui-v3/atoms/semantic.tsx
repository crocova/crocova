import * as React from "react"

import { cn } from "@/lib/utils"

// =========== Section ===========
export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  /** Section padding variant */
  readonly padding?: "none" | "sm" | "md" | "lg" | "xl"
  /** Background color variant */
  readonly bg?: "white" | "gray" | "gradient"
}

const paddingStyles = {
  none: "",
  sm: "py-8",
  md: "py-16",
  lg: "py-24",
  xl: "py-32",
}

const bgStyles = {
  white: "bg-white",
  gray: "bg-gray-50",
  gradient: "bg-gradient-to-b from-purple-50/40 to-white",
}

const Section = React.forwardRef<HTMLElement, SectionProps>(
  ({ className, padding = "lg", bg = "white", ...props }, ref) => (
    <section ref={ref} className={cn(paddingStyles[padding], bgStyles[bg], className)} {...props} />
  )
)
Section.displayName = "Section"

// =========== Nav ===========
const Nav = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => <nav ref={ref} className={cn(className)} {...props} />
)
Nav.displayName = "Nav"

// =========== Header ===========
const Header = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => <header ref={ref} className={cn(className)} {...props} />
)
Header.displayName = "Header"

// =========== Footer ===========
const Footer = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => <footer ref={ref} className={cn(className)} {...props} />
)
Footer.displayName = "Footer"

// =========== Main ===========
const Main = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => <main ref={ref} className={cn(className)} {...props} />
)
Main.displayName = "Main"

// =========== Aside ===========
const Aside = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => <aside ref={ref} className={cn(className)} {...props} />
)
Aside.displayName = "Aside"

// =========== Article ===========
const Article = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => <article ref={ref} className={cn(className)} {...props} />
)
Article.displayName = "Article"

export { Section, Nav, Header, Footer, Main, Aside, Article }
