# Project Context - Crocova

## Overview

This document serves as the primary context for Claude, the main developer on this project. Crocova is a **desktop-first web application** built using the V3 Design System principles, optimized for PC/laptop screens while maintaining responsive capabilities.

## Project Details

- **Name**: Crocova
- **Framework**: Next.js 16.0.3 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 3.4.x + tailwindcss-animate
- **Features**: React Compiler (experimental)
- **Target Platform**: Desktop-first (PC/Laptop), responsive down to tablet/mobile
- **Design System**: V3 Design System (adapted for desktop)

## Tech Stack

- **Framework**: Next.js 16.0.3 with App Router
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 3.4.x + tailwindcss-animate
- **Components**: Radix UI primitives (planned)
- **Icons**: Lucide React (planned)
- **Fonts**: Google Fonts (Space Grotesk, Inter)
- **Utilities**: class-variance-authority, clsx, tailwind-merge (to be installed)

## Core Design Principles

### Desktop-First Approach

Unlike the original V3 Design System which is mobile-first (max-width 448px), Crocova is optimized for:

- **Primary**: Desktop/Laptop screens (1024px+)
- **Secondary**: Tablet screens (768px - 1023px)
- **Responsive**: Mobile screens (< 768px) as fallback

### Design System Foundation

We follow the V3 Design System's core principles but adapted for desktop:

**Typography**

- Primary Font: Space Grotesk (amounts, headings, prominent numbers)
- Secondary Font: Inter (labels, body text, UI elements)
- Font Scale: Adjusted for larger screens (base 16px, scales up for desktop)

**Colors**

```javascript
// Brand Purple (Primary)
--primary: #a800b7
--primary-hover: #8a0194
--primary-active: #721378

// Semantic Colors
--success: #10b981
--error: #dc2626
--warning: #FF6900
--info: #3b82f6

// Neutral Grayscale
--gray-50 to --gray-900
--white: #ffffff
--black: #000000
```

**Spacing** (4px base)

- Larger spacing for desktop layouts
- Gap: 4px, 8px, 12px, 16px, 24px, 32px, 48px
- Container max-widths adapted for desktop viewing

**Border Radius**

- rounded (4px) - Checkboxes
- rounded-lg (8px) - Cards
- rounded-xl (12px) - Inputs
- rounded-2xl (16px) - Small buttons
- rounded-3xl (24px) - Primary buttons
- rounded-full - Icon buttons

## Project Structure

```
/crocova
├── app/                    # Next.js App Router pages and layouts
│   ├── layout.tsx         # Root layout with fonts
│   ├── page.tsx           # Home page
│   ├── globals.css        # Global styles & CSS variables
│   └── context/           # React Context providers (to be created)
│       ├── theme-context.tsx
│       └── language-context.tsx
├── components/            # React components (to be created)
│   ├── ui-v3/            # V3 Design System components
│   │   ├── atoms/        # Basic building blocks
│   │   ├── molecules/    # Composite components
│   │   ├── organisms/    # Complex components
│   │   └── templates/    # Page templates
│   └── webkit-styles.tsx # Browser optimizations
├── lib/                   # Utility functions (to be created)
│   ├── utils.ts          # cn() utility
│   ├── validation.ts     # Form validation helpers
│   └── storage.ts        # Storage utilities
├── public/               # Static assets
│   └── fonts/           # Local fonts (if needed)
├── claude/              # Developer context and documentation
│   ├── PROJECT_CONTEXT.md
│   ├── V3_DESIGN_SYSTEM.md
│   └── TODO.md
└── types/               # TypeScript type definitions (to be created)
```

## Atomic Design Architecture

We follow the Atomic Design methodology:

**Atoms** (Basic building blocks)

- Button, Input, TextInput, Checkbox, Dropdown
- Label, Link, Flag, LoadingSpinner, ProgressBar
- Skeleton, BottomSheet, ValidationBadge, ErrorBadge

**Molecules** (Composite components)

- InputField, AmountInput, FeeBreakdown
- LanguageToggle, FeatureItem, PromoBanner
- TermsFooter, ReviewListItem

**Organisms** (Complex components)

- ScreenHeader, ActionFooter, ScreenSkeleton
- Navigation, Sidebar (to be created for desktop)

**Templates** (Page layouts)

- LandingScreen, FormScreen, DashboardScreen
- ErrorScreen, SuccessScreen (to be created)

## Development Guidelines

### Component Development

1. **Always use Theme Context** for customizable colors
2. **Desktop-first responsive** - design for large screens, then scale down
3. **Accessible components** - ARIA attributes, keyboard navigation
4. **Type-safe** - Full TypeScript support
5. **Consistent error handling** - inline errors, error badges, error screens

### Styling Standards

```tsx
// Use cn() utility for conditional classes
import { cn } from "@/lib/utils"

;<div className={cn("base-classes", condition && "conditional-classes")} />

// Desktop-first responsive pattern
className = "text-xl lg:text-2xl xl:text-3xl"
className = "px-8 lg:px-12 xl:px-16"
```

### Form Best Practices

- Validate on blur (better UX)
- Clear errors on input change
- Show loading states during submission
- Use InputField wrapper for consistency

### Performance Optimizations

- Code splitting with dynamic imports
- Skeleton loading states
- Memoization for expensive calculations
- Debounced async operations

### Animation Sequencing (No Delays)

**Rule: Never use `setTimeout` for animation sequencing.** ESLint enforces this with `crocova/no-settimeout`.

`setTimeout` is unreliable because:

- It doesn't guarantee the animation actually finished
- Breaks if animation duration changes
- Unreliable across devices with different performance

**Instead, use event-driven approaches:**

```tsx
// ✅ CORRECT: Use onTransitionEnd for CSS transitions
const [animationComplete, setAnimationComplete] = useState(false)

const handleTransitionEnd = (e: React.TransitionEvent) => {
  if (e.propertyName === "opacity") {
    setAnimationComplete(true)
  }
}

return (
  <div
    onTransitionEnd={handleTransitionEnd}
    className="transition-all duration-300"
  >
    ...
  </div>
)

// ✅ CORRECT: Use onAnimationEnd for CSS animations
<div onAnimationEnd={() => setComplete(true)} />

// ✅ CORRECT: Framer Motion callback
<motion.div onAnimationComplete={() => doNext()} />

// ❌ WRONG: Never use setTimeout for sequencing
setTimeout(() => {
  collapseSidebar()
}, 300)
```

## Breakpoints (Desktop-First)

```javascript
{
  sm: '640px',   // Mobile landscape
  md: '768px',   // Tablet
  lg: '1024px',  // Desktop (primary target)
  xl: '1280px',  // Large desktop
  '2xl': '1400px' // Extra large desktop
}
```

## Dependencies to Install

```bash
# Styling utilities
npm install class-variance-authority clsx tailwind-merge
npm install tailwindcss-animate

# UI components
npm install @radix-ui/react-slot
npm install @radix-ui/react-checkbox
npm install @radix-ui/react-dropdown-menu
npm install @radix-ui/react-label

# Icons
npm install lucide-react

# Forms (optional)
npm install react-hook-form @hookform/resolvers zod
```

## Current Status

### Completed

✅ Next.js project initialized
✅ TypeScript configured
✅ Tailwind CSS configured
✅ ESLint configured
✅ React Compiler enabled
✅ Project structure planned
✅ Design system documentation reviewed

### In Progress

🔄 Installing design system dependencies
🔄 Setting up component library
🔄 Configuring theme context

### Pending

⏳ Create utility functions (lib/utils.ts)
⏳ Set up theme context
⏳ Build atomic components
⏳ Create page templates
⏳ Define application features

## Decisions Log

- **2025-11-16**: Project initialized with React Compiler (experimental feature)
- **2025-11-16**: Removed existing README.md to initialize Next.js
- **2025-11-16**: Adopted V3 Design System as foundation
- **2025-11-16**: **Desktop-first approach** (vs mobile-first in V3)
- **2025-11-16**: Atomic Design methodology for component organization

## Design System Adaptations for Desktop

### Key Differences from Mobile V3

1. **Container Widths**: No 448px constraint - full desktop layouts
2. **Spacing**: Larger gaps and padding for desktop screens
3. **Typography**: Larger base sizes, more breathing room
4. **Navigation**: Desktop nav patterns (sidebar, top nav) vs mobile (bottom sheet)
5. **Layout**: Multi-column layouts, sidebars, broader cards
6. **Interactions**: Hover states emphasized, less touch-focused
7. **Breakpoints**: Desktop-first media queries (scale down vs scale up)

### Maintained V3 Principles

✅ Color system (brand purple, semantic colors)
✅ Typography scale (Space Grotesk + Inter)
✅ Border radius standards
✅ Spacing scale (4px base)
✅ Component variants (default, outline, ghost, destructive)
✅ Validation patterns
✅ Error handling strategies
✅ Accessibility standards
✅ Loading states (skeleton, spinner, progress)

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Compiler](https://react.dev/learn/react-compiler)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Radix UI](https://www.radix-ui.com/)
- [Lucide Icons](https://lucide.dev/)
- [V3 Design System](./V3_DESIGN_SYSTEM.md) - Full reference

## Notes for Claude

- **Primary Target**: Desktop users (1024px+)
- **Design Philosophy**: Clean, spacious, professional desktop interface
- **Component Reuse**: Leverage V3 components but adapt sizing/spacing for desktop
- **Accessibility**: Maintain WCAG compliance with keyboard navigation
- **Performance**: Code split heavy components, use skeleton states
- **Validation**: Client-side first, async where needed
- **Theming**: Customizable via React Context (colors, fonts)
