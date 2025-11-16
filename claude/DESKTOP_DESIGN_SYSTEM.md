# Desktop Design System - Crocova

> Comprehensive design system for building desktop-first web applications based on V3 Design System principles

## Table of Contents

1. [Overview](#overview)
2. [Desktop Layout Architecture](#desktop-layout-architecture)
3. [Desktop Typography](#desktop-typography)
4. [Desktop Spacing & Sizing](#desktop-spacing--sizing)
5. [Desktop Components](#desktop-components)
6. [Desktop Interaction Patterns](#desktop-interaction-patterns)
7. [Responsive Strategy](#responsive-strategy)
8. [Desktop Accessibility](#desktop-accessibility)
9. [Performance Optimizations](#performance-optimizations)
10. [Implementation Guide](#implementation-guide)

---

## Overview

### Design Philosophy

Crocova's desktop design system is built on **V3 Design System principles** but optimized for desktop/laptop screens (1024px and above). Unlike the mobile-first V3 system (max-width 448px), this system prioritizes:

- **Spacious layouts** - Multi-column grids, generous whitespace
- **Desktop navigation** - Horizontal nav bars, sidebars, mega menus
- **Hover interactions** - Rich hover states, tooltips, context menus
- **Keyboard navigation** - Full keyboard shortcuts and focus management
- **Large viewport optimization** - Components designed for 1024px+ screens

### Core Principles

1. **Desktop-First, Responsive Down** - Design for large screens, scale gracefully to tablet/mobile
2. **Maintain V3 DNA** - Colors, typography families, spacing scale, component variants
3. **Accessibility First** - WCAG AAA keyboard navigation, screen reader support
4. **Performance** - Code split, lazy load, optimize for desktop browsers
5. **Consistency** - Atomic Design methodology (Atoms → Molecules → Organisms → Templates)

---

## Color System

### Primary Colors

```javascript
// Brand Purple (Primary)
--primary: #a800b7          // Base purple
--primary-hover: #8a0194    // Hover state
--primary-active: #721378   // Active state / Links

// Themeable (via Context)
--theme-primary: #111827           // Default gray-900
--theme-primary-hover: #1f2937     // Default gray-800
```

**Usage in Components:**

```tsx
// Using V3 theme context
import { useV3Theme } from "@/app/context/theme-context"

function PrimaryButton() {
  const { primaryColor, primaryColorHover } = useV3Theme()

  return (
    <button
      className="rounded-3xl px-6 py-3 text-white transition-colors"
      style={{ backgroundColor: primaryColor }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = primaryColorHover)}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = primaryColor)}
    >
      Click me
    </button>
  )
}

// Using Tailwind (if configured)
;<button className="bg-[#a800b7] hover:bg-[#8a0194] active:bg-[#721378]">Click me</button>
```

### Semantic Colors

```javascript
// Success / Validation
--success: #10b981              // green-500 (emerald)
--success-bg: #ecfdf5           // emerald-50
--success-border: #10b981       // emerald-500
--success-text: #064e3b         // emerald-900

// Error / Destructive
--error: #dc2626                // red-600
--error-text: #c10007           // red-700 (themed)
--error-active: #991b1b         // red-800

// Warning
--warning-bg: #fffbeb           // yellow-50
--warning-border: #9F2D00       // Dark orange
--warning-icon: #FF6900         // Orange

// Information
--info: #3b82f6                 // blue-500 (loading states)
```

**Semantic Color Usage:**

```tsx
// Success state
<div className="bg-emerald-50 border border-emerald-500 text-emerald-900 p-4 rounded-lg">
  <CheckCircle className="w-5 h-5 text-emerald-500" />
  <span>Success! Your changes have been saved.</span>
</div>

// Error state
<div className="bg-red-50 border border-red-600 text-red-900 p-4 rounded-lg">
  <XCircle className="w-5 h-5 text-red-600" />
  <span>Error: Unable to process your request.</span>
</div>

// Warning state
<div className="bg-[#fffbeb] border border-[#9F2D00] p-4 rounded-lg">
  <AlertCircle className="w-5 h-5 text-[#FF6900]" />
  <span className="text-gray-800">Warning: This action cannot be undone.</span>
</div>

// Info state
<div className="bg-blue-50 border border-blue-500 text-blue-900 p-4 rounded-lg">
  <Info className="w-5 h-5 text-blue-500" />
  <span>Tip: You can use keyboard shortcuts to navigate faster.</span>
</div>
```

### Neutral Grayscale

```javascript
--gray-50: #f9fafb      // Disabled backgrounds, light surfaces
--gray-100: #f3f4f6     // Selected/hover states, subtle backgrounds
--gray-200: #e5e7eb     // Skeleton loading, dividers, borders
--gray-300: #d1d5db     // Input borders, placeholders
--gray-400: #9ca3af     // Disabled text
--gray-500: #6b7280     // Secondary text, icons
--gray-600: #4b5563     // Tertiary text
--gray-700: #374151     // Strong text
--gray-800: #1f2937     // Primary text
--gray-900: #111827     // Headings, dark text
--white: #ffffff        // Backgrounds, cards
--black: #000000        // Overlays (with opacity), text
```

**Grayscale Usage Patterns:**

```tsx
// Backgrounds
<div className="bg-white">White background (cards, modals)</div>
<div className="bg-gray-50">Light gray background (page backgrounds)</div>
<div className="bg-gray-100">Subtle hover states</div>

// Text colors
<h1 className="text-gray-900">Headings</h1>
<p className="text-gray-800">Primary body text</p>
<p className="text-gray-600">Secondary text</p>
<p className="text-gray-500">Tertiary text, captions</p>
<p className="text-gray-400">Disabled text</p>

// Borders
<div className="border border-gray-200">Subtle borders</div>
<div className="border border-gray-300">Standard borders</div>
<input className="border border-gray-300 focus:border-blue-500" />

// Dividers
<hr className="border-gray-200" />

// Skeleton loading
<div className="animate-pulse bg-gray-200 rounded" />
```

### Color Palette Reference

| Color              | Hex     | Usage                                  |
| ------------------ | ------- | -------------------------------------- |
| **Primary Purple** | #a800b7 | Primary buttons, links, brand accents  |
| **Primary Hover**  | #8a0194 | Button hover states                    |
| **Primary Active** | #721378 | Active links, pressed states           |
| **Success**        | #10b981 | Success messages, positive actions     |
| **Error**          | #dc2626 | Error messages, destructive actions    |
| **Warning**        | #FF6900 | Warning messages, caution states       |
| **Info**           | #3b82f6 | Informational messages, loading states |
| **Gray 900**       | #111827 | Headings, important text               |
| **Gray 800**       | #1f2937 | Primary body text                      |
| **Gray 600**       | #4b5563 | Secondary text                         |
| **Gray 500**       | #6b7280 | Tertiary text, icons                   |
| **Gray 300**       | #d1d5db | Borders, placeholders                  |
| **Gray 200**       | #e5e7eb | Dividers, skeleton states              |
| **Gray 100**       | #f3f4f6 | Hover backgrounds                      |
| **Gray 50**        | #f9fafb | Page backgrounds, disabled states      |
| **White**          | #ffffff | Card backgrounds, modals               |

### Theme Context Integration

```typescript
// app/context/theme-context.tsx
interface V3ThemeConfig {
  fontFamily?: string          // Default: 'var(--font-inter)'
  primaryColor?: string        // Default: #a800b7
  primaryColorHover?: string   // Default: #8a0194
  errorColor?: string          // Default: #c10007
}

// Usage in components
import { useV3Theme } from "@/app/context/theme-context"

function ThemedComponent() {
  const { primaryColor, primaryColorHover, errorColor } = useV3Theme()

  return (
    <div>
      <button style={{ backgroundColor: primaryColor }}>
        Primary Action
      </button>
      {error && (
        <span style={{ color: errorColor }}>
          {error}
        </span>
      )}
    </div>
  )
}
```

### Tailwind Configuration

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#a800b7",
          hover: "#8a0194",
          active: "#721378",
        },
        success: {
          DEFAULT: "#10b981",
          bg: "#ecfdf5",
          border: "#10b981",
          text: "#064e3b",
        },
        error: {
          DEFAULT: "#dc2626",
          text: "#c10007",
          active: "#991b1b",
        },
        warning: {
          bg: "#fffbeb",
          border: "#9F2D00",
          icon: "#FF6900",
        },
        info: "#3b82f6",
      },
    },
  },
}
```

---

## Desktop Layout Architecture

### Container System

```tsx
// Desktop container widths
const CONTAINER_WIDTHS = {
  sm: "640px", // Small desktop / large tablet
  md: "768px", // Tablet landscape
  lg: "1024px", // Standard desktop (primary)
  xl: "1280px", // Large desktop
  "2xl": "1440px", // Extra large desktop
  full: "100%", // Full width
}
```

#### Container Component

```tsx
<div className="container mx-auto px-8 lg:px-12 xl:px-16">
  {/* Content constrained to max-width with horizontal padding */}
</div>
```

### Grid Systems

#### 12-Column Grid

```tsx
// Standard 12-column grid
<div className="grid grid-cols-12 gap-6 lg:gap-8">
  <div className="col-span-12 lg:col-span-8">{/* Main content (8 columns on desktop) */}</div>
  <div className="col-span-12 lg:col-span-4">{/* Sidebar (4 columns on desktop) */}</div>
</div>
```

#### Common Grid Patterns

```tsx
// 2-column layout
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  <div>Column 1</div>
  <div>Column 2</div>
</div>

// 3-column layout (cards, features)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <Card />
  <Card />
  <Card />
</div>

// 4-column layout (dashboard widgets)
<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
  <Widget />
  <Widget />
  <Widget />
  <Widget />
</div>

// Asymmetric layout (sidebar + content)
<div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
  <aside>Sidebar</aside>
  <main>Main Content</main>
</div>
```

### Page Layouts

#### Standard Page Layout

```tsx
<div className="flex min-h-screen flex-col">
  {/* Header (sticky) */}
  <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
    <div className="container mx-auto flex h-16 items-center justify-between px-8">
      <Logo />
      <Navigation />
      <UserMenu />
    </div>
  </header>

  {/* Main Content */}
  <main className="container mx-auto flex-1 px-8 py-8">{children}</main>

  {/* Footer */}
  <footer className="border-t border-gray-200 bg-gray-50">
    <div className="container mx-auto px-8 py-12">
      <FooterContent />
    </div>
  </footer>
</div>
```

#### Sidebar Layout

```tsx
<div className="flex min-h-screen">
  {/* Sidebar (fixed width) */}
  <aside className="flex w-64 flex-col bg-gray-900 text-white">
    <div className="p-6">
      <Logo variant="light" />
    </div>
    <nav className="flex-1 px-4 py-6">
      <SidebarNav />
    </nav>
    <div className="border-t border-gray-800 p-4">
      <UserProfile />
    </div>
  </aside>

  {/* Main Content Area */}
  <div className="flex flex-1 flex-col">
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-8">
      <Breadcrumbs />
      <HeaderActions />
    </header>
    <main className="flex-1 overflow-auto bg-gray-50 p-8">{children}</main>
  </div>
</div>
```

#### Dashboard Layout

```tsx
<div className="min-h-screen bg-gray-50">
  <Header />
  <div className="container mx-auto px-8 py-8">
    {/* Stats Row */}
    <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      <StatCard />
      <StatCard />
      <StatCard />
      <StatCard />
    </div>

    {/* Charts & Tables */}
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <ChartCard />
      </div>
      <div>
        <ActivityFeed />
      </div>
    </div>
  </div>
</div>
```

---

## Desktop Typography

### Font Scale (Desktop-Optimized)

| Class       | Size | Line Height | Usage                          |
| ----------- | ---- | ----------- | ------------------------------ |
| `text-xs`   | 12px | 16px        | Captions, small labels         |
| `text-sm`   | 14px | 20px        | Body text (small), table cells |
| `text-base` | 16px | 24px        | Default body text              |
| `text-lg`   | 18px | 28px        | Emphasized body text           |
| `text-xl`   | 20px | 28px        | Small headings, large labels   |
| `text-2xl`  | 24px | 32px        | Section headings (H3)          |
| `text-3xl`  | 30px | 36px        | Page headings (H2)             |
| `text-4xl`  | 36px | 40px        | Hero headings (H1)             |
| `text-5xl`  | 48px | 1           | Large display text             |
| `text-6xl`  | 60px | 1           | Hero display text              |

### Font Families

```tsx
// Space Grotesk - Headings, amounts, prominent numbers
import { Space_Grotesk } from "next/font/google"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
})

// Inter - Body text, UI elements, labels
import { Inter } from "next/font/google"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})
```

### Typography Patterns

```tsx
// Page Heading
<h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
  Dashboard Overview
</h1>

// Section Heading
<h2 className="text-3xl font-semibold text-gray-900 mb-6">
  Recent Activity
</h2>

// Subsection Heading
<h3 className="text-2xl font-medium text-gray-800 mb-4">
  Settings
</h3>

// Body Text (Optimal Reading Width)
<p className="text-base text-gray-600 leading-relaxed max-w-prose">
  Long-form content should be constrained to ~65-75 characters per line
  for optimal readability on desktop screens.
</p>

// Emphasized Text
<p className="text-lg font-medium text-gray-900">
  Important information stands out
</p>

// Small Text
<p className="text-sm text-gray-500">
  Secondary information, metadata, timestamps
</p>
```

### Reading Width

```tsx
// Optimal reading width for body text (65-75 characters)
<div className="prose prose-lg max-w-prose">
  <p>Long-form content...</p>
</div>

// Or use max-w-* utilities
<div className="max-w-2xl"> {/* 672px */}
  <p className="text-base leading-relaxed">Article content...</p>
</div>
```

---

## Desktop Spacing & Sizing

### Spacing Scale (Desktop)

```javascript
// Gap (Flexbox/Grid)
gap-2   // 8px   - Tight spacing (tags, chips)
gap-4   // 16px  - Standard component spacing
gap-6   // 24px  - Section spacing
gap-8   // 32px  - Large section spacing
gap-10  // 40px  - Major section breaks
gap-12  // 48px  - Page section dividers

// Padding (Desktop optimized)
p-4   // 16px  - Compact cards
p-6   // 24px  - Standard cards
p-8   // 32px  - Large cards, page sections
p-12  // 48px  - Extra large sections
p-16  // 64px  - Hero sections

// Container Padding
px-8  lg:px-12  xl:px-16   // Horizontal page padding
py-8  lg:py-12  xl:py-16   // Vertical page padding
```

### Component Sizing

#### Buttons (Desktop)

```tsx
// Small button
className = "h-9 px-4 text-sm" // 36px height

// Default button
className = "h-10 px-6 text-base" // 40px height

// Large button
className = "h-12 px-8 text-lg" // 48px height

// Extra large button (CTAs, hero sections)
className = "h-14 px-10 text-lg" // 56px height
```

#### Input Fields (Desktop)

```tsx
// Small input
className = "h-9 px-3 text-sm" // 36px height

// Default input
className = "h-10 px-4 text-base" // 40px height

// Large input
className = "h-12 px-4 text-base" // 48px height
```

#### Cards

```tsx
// Compact card
className = "p-4 rounded-lg"

// Standard card
className = "p-6 rounded-lg"

// Large card
className = "p-8 rounded-xl"

// Feature card
className = "p-12 rounded-2xl"
```

---

## Desktop Components

### Navigation Components

#### Horizontal Top Navigation

```tsx
<nav className="border-b border-gray-200 bg-white">
  <div className="container mx-auto px-8">
    <div className="flex h-16 items-center justify-between">
      {/* Logo */}
      <div className="flex items-center gap-8">
        <Logo />

        {/* Primary Nav Links */}
        <div className="hidden items-center gap-6 lg:flex">
          <NavLink href="/dashboard" active>
            Dashboard
          </NavLink>
          <NavLink href="/projects">Projects</NavLink>
          <NavLink href="/analytics">Analytics</NavLink>
          <NavLink href="/settings">Settings</NavLink>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        <SearchBar />
        <NotificationButton />
        <UserMenu />
      </div>
    </div>
  </div>
</nav>
```

#### Sidebar Navigation

```tsx
<aside className="flex min-h-screen w-64 flex-col bg-gray-900 text-white">
  {/* Logo */}
  <div className="border-b border-gray-800 p-6">
    <Logo variant="light" />
  </div>

  {/* Navigation */}
  <nav className="flex-1 space-y-1 px-4 py-6">
    <SidebarNavItem icon={<Home />} active>
      Dashboard
    </SidebarNavItem>
    <SidebarNavItem icon={<Folder />}>Projects</SidebarNavItem>
    <SidebarNavItem icon={<Users />}>Team</SidebarNavItem>

    {/* Nav Group */}
    <div className="pt-4 pb-2">
      <p className="px-3 text-xs font-semibold tracking-wider text-gray-400 uppercase">Settings</p>
    </div>
    <SidebarNavItem icon={<Settings />}>Preferences</SidebarNavItem>
    <SidebarNavItem icon={<Key />}>API Keys</SidebarNavItem>
  </nav>

  {/* Footer */}
  <div className="border-t border-gray-800 p-4">
    <UserProfile />
  </div>
</aside>
```

#### Breadcrumbs

```tsx
<nav className="flex items-center gap-2 text-sm text-gray-600">
  <Link href="/" className="hover:text-gray-900">
    Home
  </Link>
  <ChevronRight className="h-4 w-4" />
  <Link href="/projects" className="hover:text-gray-900">
    Projects
  </Link>
  <ChevronRight className="h-4 w-4" />
  <span className="font-medium text-gray-900">Project Details</span>
</nav>
```

#### Tabs (Desktop)

```tsx
<div className="border-b border-gray-200">
  <nav className="-mb-px flex gap-8" aria-label="Tabs">
    <button
      className={cn(
        "border-b-2 px-1 py-4 text-sm font-medium whitespace-nowrap",
        active
          ? "border-purple-600 text-purple-600"
          : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
      )}
    >
      Overview
    </button>
    <button className="border-b-2 border-transparent px-1 py-4 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700">
      Analytics
    </button>
    <button className="border-b-2 border-transparent px-1 py-4 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700">
      Settings
    </button>
  </nav>
</div>
```

### Data Display Components

#### Table (Desktop)

```tsx
<div className="overflow-hidden rounded-lg border border-gray-200">
  <table className="min-w-full divide-y divide-gray-200">
    <thead className="bg-gray-50">
      <tr>
        <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
          Name
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
          Status
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
          Date
        </th>
        <th className="px-6 py-3 text-right text-xs font-medium tracking-wider text-gray-500 uppercase">
          Actions
        </th>
      </tr>
    </thead>
    <tbody className="divide-y divide-gray-200 bg-white">
      <tr className="transition-colors hover:bg-gray-50">
        <td className="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-900">John Doe</td>
        <td className="px-6 py-4 whitespace-nowrap">
          <Badge variant="success">Active</Badge>
        </td>
        <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-500">2025-11-16</td>
        <td className="px-6 py-4 text-right text-sm whitespace-nowrap">
          <Button variant="ghost" size="sm">
            Edit
          </Button>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

#### Card Grid

```tsx
<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
  <Card className="p-6 transition-shadow hover:shadow-lg">
    <div className="mb-4 flex items-center gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
        <Icon className="h-6 w-6 text-purple-600" />
      </div>
      <div>
        <h3 className="font-semibold text-gray-900">Feature Title</h3>
        <p className="text-sm text-gray-500">Subtitle</p>
      </div>
    </div>
    <p className="mb-4 text-gray-600">Description of the feature or content</p>
    <Button variant="outline" size="sm" className="w-full">
      Learn More
    </Button>
  </Card>
</div>
```

#### Stat Cards (Dashboard)

```tsx
<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
  <Card className="p-6">
    <div className="mb-2 flex items-center justify-between">
      <p className="text-sm font-medium text-gray-600">Total Revenue</p>
      <TrendingUp className="h-5 w-5 text-green-500" />
    </div>
    <p className="text-3xl font-bold text-gray-900">$45,231</p>
    <p className="mt-2 text-sm text-green-600">+20.1% from last month</p>
  </Card>
</div>
```

### Form Components (Desktop)

#### Multi-Column Form

```tsx
<form className="space-y-8">
  {/* Section 1 */}
  <div>
    <h3 className="mb-4 text-lg font-semibold text-gray-900">Personal Information</h3>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <InputField label="First Name">
        <Input placeholder="John" />
      </InputField>
      <InputField label="Last Name">
        <Input placeholder="Doe" />
      </InputField>
      <InputField label="Email" className="lg:col-span-2">
        <Input type="email" placeholder="john@example.com" />
      </InputField>
    </div>
  </div>

  {/* Section 2 */}
  <div>
    <h3 className="mb-4 text-lg font-semibold text-gray-900">Address</h3>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <InputField label="Street Address" className="lg:col-span-2">
        <Input placeholder="123 Main St" />
      </InputField>
      <InputField label="City">
        <Input placeholder="San Francisco" />
      </InputField>
      <InputField label="State">
        <Dropdown options={states} />
      </InputField>
    </div>
  </div>

  {/* Actions */}
  <div className="flex justify-end gap-4">
    <Button variant="outline">Cancel</Button>
    <Button>Save Changes</Button>
  </div>
</form>
```

### Modal (Desktop)

```tsx
// Center-aligned modal (not bottom sheet)
<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent className="max-w-lg">
    <DialogHeader>
      <DialogTitle className="text-2xl font-semibold">Confirm Action</DialogTitle>
      <DialogDescription className="text-gray-600">
        Are you sure you want to proceed? This action cannot be undone.
      </DialogDescription>
    </DialogHeader>

    <div className="py-6">{/* Modal content */}</div>

    <DialogFooter className="flex justify-end gap-3">
      <Button variant="outline" onClick={() => setIsOpen(false)}>
        Cancel
      </Button>
      <Button variant="destructive" onClick={handleConfirm}>
        Confirm
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

## Desktop Interaction Patterns

### Hover States

```tsx
// Button hover
className = "bg-purple-600 hover:bg-purple-700 transition-colors duration-200"

// Card hover
className = "hover:shadow-lg hover:-translate-y-1 transition-all duration-300"

// Link hover
className = "text-purple-600 hover:text-purple-700 hover:underline"

// Table row hover
className = "hover:bg-gray-50 cursor-pointer transition-colors"

// Icon button hover
className = "p-2 rounded-lg hover:bg-gray-100 transition-colors"
```

### Focus States (Keyboard Navigation)

```tsx
// Button focus
className="focus:outline-none focus:ring-2 focus:ring-purple-600 focus:ring-offset-2"

// Input focus
className="focus:ring-2 focus:ring-blue-500 focus:border-blue-500"

// Link focus
className="focus:outline-none focus:ring-2 focus:ring-purple-600 focus:rounded-sm"

// Skip to content (accessibility)
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-purple-600 focus:text-white focus:rounded-lg"
>
  Skip to main content
</a>
```

### Keyboard Shortcuts

```tsx
// Command palette pattern
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    // Cmd/Ctrl + K to open search
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault()
      setCommandPaletteOpen(true)
    }

    // Escape to close
    if (e.key === "Escape") {
      setCommandPaletteOpen(false)
    }
  }

  window.addEventListener("keydown", handleKeyDown)
  return () => window.removeEventListener("keydown", handleKeyDown)
}, [])
```

### Context Menus (Right-Click)

```tsx
const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)

const handleContextMenu = (e: React.MouseEvent) => {
  e.preventDefault()
  setContextMenu({ x: e.clientX, y: e.clientY })
}

return (
  <>
    <div onContextMenu={handleContextMenu}>Right-click me</div>

    {contextMenu && (
      <ContextMenu position={contextMenu} onClose={() => setContextMenu(null)}>
        <ContextMenuItem onClick={handleEdit}>Edit</ContextMenuItem>
        <ContextMenuItem onClick={handleDelete}>Delete</ContextMenuItem>
      </ContextMenu>
    )}
  </>
)
```

### Tooltips (Desktop)

```tsx
<Tooltip content="This is a helpful tooltip">
  <Button variant="ghost" size="icon">
    <HelpCircle className="w-5 h-5" />
  </Button>
</Tooltip>

// Implementation
<div className="relative group">
  <button>Hover me</button>
  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
    Tooltip text
  </div>
</div>
```

### Drag and Drop

```tsx
const [isDragging, setIsDragging] = useState(false)

const handleDragStart = (e: React.DragEvent) => {
  setIsDragging(true)
  e.dataTransfer.effectAllowed = "move"
}

const handleDragEnd = () => {
  setIsDragging(false)
}

return (
  <div
    draggable
    onDragStart={handleDragStart}
    onDragEnd={handleDragEnd}
    className={cn(
      "cursor-move rounded-lg border p-4 transition-opacity",
      isDragging && "opacity-50"
    )}
  >
    Draggable item
  </div>
)
```

---

## Responsive Strategy

### Desktop-First Media Queries

```tsx
// Default: Desktop styles (1024px+)
// Scale down for smaller screens

// Large desktop
className = "text-3xl xl:text-4xl"

// Standard desktop (default, no prefix needed)
className = "grid-cols-4"

// Tablet
className = "grid-cols-4 md:grid-cols-2"

// Mobile
className = "grid-cols-4 md:grid-cols-2 sm:grid-cols-1"
```

### Breakpoint Strategy

```javascript
// Tailwind breakpoints
{
  'sm': '640px',   // Mobile landscape → hide/simplify
  'md': '768px',   // Tablet → 2 columns, simplified nav
  'lg': '1024px',  // Desktop → full features (baseline)
  'xl': '1280px',  // Large desktop → wider spacing
  '2xl': '1400px'  // XL desktop → max spacing
}
```

### Component Responsive Patterns

#### Navigation (Responsive)

```tsx
// Desktop: Horizontal nav
// Tablet: Collapsible menu
// Mobile: Hamburger menu

<nav className="hidden lg:flex items-center gap-6">
  <NavLink>Dashboard</NavLink>
  <NavLink>Projects</NavLink>
  <NavLink>Settings</NavLink>
</nav>

<button className="lg:hidden" onClick={() => setMobileMenuOpen(true)}>
  <Menu className="w-6 h-6" />
</button>
```

#### Grid Layout (Responsive)

```tsx
// Desktop: 4 columns
// Tablet: 2 columns
// Mobile: 1 column

<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
  <Card />
  <Card />
  <Card />
  <Card />
</div>
```

#### Sidebar (Responsive)

```tsx
// Desktop: Always visible fixed sidebar
// Tablet/Mobile: Overlay drawer

;<aside className="hidden w-64 bg-gray-900 lg:block">
  <SidebarContent />
</aside>

{
  /* Mobile overlay */
}
;<Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
  <SheetContent side="left" className="w-64 p-0">
    <SidebarContent />
  </SheetContent>
</Sheet>
```

---

## Desktop Accessibility

### Keyboard Navigation

```tsx
// Tab order management
;<div>
  <button tabIndex={0}>First focusable</button>
  <div tabIndex={-1}>Not in tab order</div>
  <button tabIndex={0}>Second focusable</button>
</div>

// Custom keyboard handlers
const handleKeyDown = (e: React.KeyboardEvent) => {
  switch (e.key) {
    case "Enter":
    case " ":
      e.preventDefault()
      handleAction()
      break
    case "Escape":
      handleClose()
      break
    case "ArrowDown":
      focusNext()
      break
    case "ArrowUp":
      focusPrevious()
      break
  }
}
```

### Focus Management

```tsx
// Focus trap for modals
import { FocusTrap } from '@headlessui/react'

<FocusTrap>
  <Dialog>
    <DialogContent>
      {/* Focus stays within dialog */}
    </DialogContent>
  </Dialog>
</FocusTrap>

// Auto-focus on mount
const inputRef = useRef<HTMLInputElement>(null)

useEffect(() => {
  inputRef.current?.focus()
}, [])

<input ref={inputRef} />
```

### ARIA Attributes

```tsx
// Button with icon
<button aria-label="Close dialog">
  <X className="w-5 h-5" />
</button>

// Expandable section
<button
  aria-expanded={isOpen}
  aria-controls="section-content"
  onClick={() => setIsOpen(!isOpen)}
>
  Toggle Section
</button>
<div id="section-content" aria-hidden={!isOpen}>
  {content}
</div>

// Live regions for dynamic content
<div aria-live="polite" aria-atomic="true">
  {statusMessage}
</div>

// Navigation landmarks
<nav aria-label="Primary navigation">
  <NavLinks />
</nav>

<main aria-label="Main content">
  {children}
</main>
```

### Screen Reader Support

```tsx
// Descriptive labels
<label htmlFor="email" className="sr-only">
  Email address
</label>
<input id="email" type="email" placeholder="Email" />

// Status announcements
<div role="status" aria-live="polite" className="sr-only">
  {items.length} items found
</div>

// Skip links
<a href="#main-content" className="sr-only focus:not-sr-only">
  Skip to main content
</a>
```

---

## Performance Optimizations

### Code Splitting

```tsx
// Route-based code splitting (Next.js automatic)
// app/dashboard/page.tsx
// app/settings/page.tsx

// Component-level code splitting
import dynamic from "next/dynamic"

const HeavyChart = dynamic(() => import("@/components/HeavyChart"), {
  loading: () => <ChartSkeleton />,
  ssr: false, // Client-side only if needed
})

// Conditional loading
const AdminPanel = dynamic(() => import("@/components/AdminPanel"))

{
  isAdmin && <AdminPanel />
}
```

### Lazy Loading

```tsx
// Image lazy loading (native)
<img
  src="/large-image.jpg"
  loading="lazy"
  alt="Description"
/>

// Next.js Image component (automatic optimization)
import Image from 'next/image'

<Image
  src="/hero.jpg"
  width={1200}
  height={600}
  priority // For above-fold images
  alt="Hero image"
/>

// Intersection Observer for custom lazy loading
const [isVisible, setIsVisible] = useState(false)
const ref = useRef<HTMLDivElement>(null)

useEffect(() => {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      setIsVisible(true)
      observer.disconnect()
    }
  })

  if (ref.current) observer.observe(ref.current)
  return () => observer.disconnect()
}, [])

<div ref={ref}>
  {isVisible && <HeavyComponent />}
</div>
```

### Memoization

```tsx
import { useMemo, useCallback, memo } from "react"

// Expensive calculations
const sortedData = useMemo(() => {
  return data.sort((a, b) => a.value - b.value)
}, [data])

// Callbacks to prevent re-renders
const handleClick = useCallback(() => {
  doSomething(value)
}, [value])

// Component memoization
const ExpensiveComponent = memo(({ data }) => {
  return <div>{/* Rendering */}</div>
})
```

### Virtual Scrolling (Large Lists)

```tsx
// Use react-window for large lists
import { FixedSizeList } from "react-window"
;<FixedSizeList height={600} itemCount={1000} itemSize={50} width="100%">
  {({ index, style }) => <div style={style}>Row {index}</div>}
</FixedSizeList>
```

---

## Implementation Guide

### 1. Install Dependencies

```bash
# Core dependencies
npm install next@latest react@latest react-dom@latest typescript@latest

# Styling
npm install tailwindcss@latest postcss autoprefixer
npm install tailwindcss-animate
npm install @tailwindcss/forms

# UI utilities
npm install class-variance-authority clsx tailwind-merge
npm install @radix-ui/react-slot
npm install @radix-ui/react-dropdown-menu
npm install @radix-ui/react-dialog
npm install @radix-ui/react-tabs
npm install @radix-ui/react-tooltip

# Icons
npm install lucide-react

# Forms (optional)
npm install react-hook-form @hookform/resolvers zod

# Performance (optional)
npm install react-window
```

### 2. Configure Tailwind (Desktop-Optimized)

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // V3 Design System colors
        primary: {
          DEFAULT: "#a800b7",
          hover: "#8a0194",
          active: "#721378",
        },
        // ... other colors
      },
      spacing: {
        // Desktop-optimized spacing
        18: "4.5rem",
        88: "22rem",
        128: "32rem",
      },
      maxWidth: {
        "8xl": "88rem",
        "9xl": "96rem",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/forms")],
}
```

### 3. Set Up Layout Structure

```tsx
// app/layout.tsx
import { Space_Grotesk, Inter } from "next/font/google"
import "./globals.css"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
```

### 4. Create Desktop Container Component

```tsx
// components/ui/desktop-container.tsx
import { cn } from "@/lib/utils"

interface DesktopContainerProps {
  children: React.ReactNode
  className?: string
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full"
}

export function DesktopContainer({ children, className, size = "xl" }: DesktopContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto px-8 lg:px-12 xl:px-16",
        size === "sm" && "max-w-screen-sm",
        size === "md" && "max-w-screen-md",
        size === "lg" && "max-w-screen-lg",
        size === "xl" && "max-w-screen-xl",
        size === "2xl" && "max-w-screen-2xl",
        size === "full" && "max-w-full",
        className
      )}
    >
      {children}
    </div>
  )
}
```

### 5. Create Desktop Page Template

```tsx
// components/templates/desktop-page.tsx
import { DesktopContainer } from "@/components/ui/desktop-container"

interface DesktopPageProps {
  children: React.ReactNode
  title?: string
  description?: string
  actions?: React.ReactNode
}

export function DesktopPage({ children, title, description, actions }: DesktopPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {title && (
        <div className="border-b border-gray-200 bg-white py-8">
          <DesktopContainer>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 lg:text-4xl">{title}</h1>
                {description && <p className="mt-2 text-lg text-gray-600">{description}</p>}
              </div>
              {actions && <div className="flex items-center gap-4">{actions}</div>}
            </div>
          </DesktopContainer>
        </div>
      )}

      <DesktopContainer className="py-8">{children}</DesktopContainer>
    </div>
  )
}
```

---

## Summary

This Desktop Design System provides:

✅ **Desktop-optimized layouts** - Grid systems, sidebars, multi-column forms
✅ **Desktop navigation patterns** - Horizontal nav, sidebar nav, breadcrumbs, tabs
✅ **Desktop typography** - Larger scales optimized for desktop viewing
✅ **Desktop spacing** - Generous whitespace for larger screens
✅ **Desktop interactions** - Hover states, keyboard shortcuts, context menus
✅ **Responsive strategy** - Desktop-first approach, scales down gracefully
✅ **Accessibility** - Full keyboard navigation, ARIA support, screen readers
✅ **Performance** - Code splitting, lazy loading, virtualization
✅ **V3 Design System compatibility** - Maintains colors, fonts, component variants

### Next Steps

1. Install dependencies listed in Implementation Guide
2. Configure Tailwind for desktop
3. Set up layout structure with fonts
4. Build desktop component library (atoms → molecules → organisms)
5. Create page templates using desktop patterns
6. Implement responsive breakpoints
7. Add keyboard navigation and accessibility features
8. Optimize performance with code splitting

---

**Last Updated**: 2025-11-16
**Version**: 1.0 (Desktop)
**Based on**: V3 Design System (Mobile-first)
**Framework**: Next.js 16.0.3 + React 18 + TypeScript 5 + Tailwind CSS
