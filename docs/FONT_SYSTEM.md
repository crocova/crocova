# Font System Documentation

## Overview

The Crocova design system uses two primary fonts:

1. **Space Grotesk** - Primary font for headings, titles, buttons, and emphasis
2. **Inter** - Secondary font for body text, descriptions, and UI elements

## Font Usage Guidelines

### Primary Font (Space Grotesk)

Use `font-primary` class for:

- All headings (h1, h2, h3, h4, h5, h6)
- Buttons and CTAs
- Important numbers and statistics
- Brand names and logos
- Step numbers in processes
- Any text that needs emphasis or hierarchy

### Secondary Font (Inter)

Use `font-secondary` class for:

- Body text and paragraphs
- Form inputs and textareas
- Labels and descriptions
- Error messages
- Small print and disclaimers
- General UI text

## Implementation

### CSS Classes

```css
.font-primary {
  font-family: var(--font-space-grotesk), system-ui, sans-serif;
}

.font-secondary {
  font-family: var(--font-inter), system-ui, sans-serif;
}
```

### Global Defaults

By default:

- `body` element uses Inter (secondary font)
- All heading elements (h1-h6) use Space Grotesk (primary font)

### Theme Provider

The `ThemeProvider` component provides font utilities through React Context:

```tsx
import { useTheme } from "@/components/theme-provider"

const { fonts } = useTheme()
// fonts.primary = "font-primary"
// fonts.secondary = "font-secondary"
```

## Usage Examples

### Headings

```tsx
<h1 className="font-primary text-4xl font-bold">Main Title</h1>
```

### Body Text

```tsx
<p className="font-secondary text-base text-gray-600">
  This is regular body text that uses Inter font.
</p>
```

### Buttons

```tsx
// Button component already includes font-primary by default
<Button>Click Me</Button>
```

### Form Inputs

```tsx
// Input component already includes font-secondary by default
<Input placeholder="Enter your email" />
```

### Mixed Typography

```tsx
<div>
  <h2 className="font-primary text-2xl font-bold">Section Title</h2>
  <p className="font-secondary text-lg text-gray-600">
    Section description using the secondary font.
  </p>
</div>
```

## Component Font Assignments

### Atoms

- **Button**: `font-primary` (for emphasis and action)
- **Input**: `font-secondary` (for readability)
- **Textarea**: `font-secondary` (for readability)
- **Label**: `font-secondary` (for UI clarity)

### Molecules

- **FormField**:
  - Label: `font-secondary`
  - Error messages: `font-secondary`
- **StepCard**:
  - Step number: `font-primary`
  - Title: `font-primary`
  - Description: `font-secondary`

### Templates

- **DemoRequestPage**:
  - Headings: `font-primary`
  - Body text: `font-secondary`
  - Trust indicators: `font-secondary`
- **DemoSuccessPage**:
  - Main title: `font-primary`
  - Subtitle: `font-primary`
  - Body text: `font-secondary`

## Best Practices

1. **Always specify a font class** - Don't rely on defaults when creating new components
2. **Use primary for hierarchy** - Space Grotesk creates visual hierarchy and draws attention
3. **Use secondary for readability** - Inter is optimized for long-form reading
4. **Maintain consistency** - Follow the patterns established in existing components
5. **Test readability** - Ensure text is readable at all sizes and weights

## Font Loading

Fonts are loaded via Next.js Google Fonts with optimal settings:

```tsx
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
})

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
})
```

The `display: "swap"` ensures text remains visible during font loading, preventing FOIT (Flash of Invisible Text).

## Accessibility

- Both fonts maintain excellent readability across sizes
- Font weights are carefully chosen for optimal contrast
- Line heights and letter spacing follow accessibility best practices
- System fonts serve as fallbacks for better performance and accessibility
