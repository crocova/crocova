# Help Components Guidelines

This document establishes atomic design principles and component guidelines for the Help section.

## Table of Contents

- [Atomic Design Structure](#atomic-design-structure)
- [When to Use Each Component](#when-to-use-each-component)
- [Component Composition Patterns](#component-composition-patterns)
- [Styling Guidelines](#styling-guidelines)
- [Translation Key Conventions](#translation-key-conventions)
- [Common Patterns](#common-patterns)

---

## Atomic Design Structure

### Atoms (Basic Building Blocks)

Standalone components with no composition dependencies.

| Component     | Purpose                                     | File                    |
| ------------- | ------------------------------------------- | ----------------------- |
| `IconWrapper` | Standardized icon display                   | `atoms/IconWrapper.tsx` |
| `Badge`       | Small labels/tags                           | `atoms/Badge.tsx`       |
| `Callout`     | Alert boxes (tip, note, warning, important) | `Callout.tsx`           |
| `SearchBar`   | Simple search form                          | `SearchBar.tsx`         |

### Molecules (Composed Components)

Components that combine atoms or have simple composition.

| Component            | Purpose                                           | File                      |
| -------------------- | ------------------------------------------------- | ------------------------- |
| `ArticleHeader`      | Page title with icon, description, reading time   | `ArticleHeader.tsx`       |
| `Breadcrumbs`        | Navigation trail                                  | `Breadcrumbs.tsx`         |
| `FeatureCard`        | Card with icon, title, description, optional link | `FeatureCard.tsx`         |
| `StepCard`           | Numbered step for procedures                      | `StepCard.tsx`            |
| `InfoBox`            | Prerequisites/what happens sections               | `molecules/InfoBox.tsx`   |
| `CheckList`          | Bulleted lists with icons                         | `molecules/CheckList.tsx` |
| `QuickLink`          | Simplified link card                              | `molecules/QuickLink.tsx` |
| `ComparisonTable`    | Styled table with highlighting                    | `ComparisonTable.tsx`     |
| `FAQ`                | Expandable accordion                              | `FAQ.tsx`                 |
| `VideoEmbed`         | Media player wrapper                              | `VideoEmbed.tsx`          |
| `NextPrevNavigation` | Article footer navigation                         | `NextPrevNavigation.tsx`  |
| `HelpSearchInput`    | Search with dropdown                              | `HelpSearchInput.tsx`     |

### Organisms (Complex Page Sections)

Complex sections with state or multiple compositions.

| Component        | Purpose                    | File                 |
| ---------------- | -------------------------- | -------------------- |
| `HeroSection`    | Banner with search         | `HeroSection.tsx`    |
| `CardGrid`       | Responsive grid container  | `CardGrid.tsx`       |
| `HelpNavigation` | Fixed top header           | `HelpNavigation.tsx` |
| `HelpSidebar`    | Expandable navigation tree | `HelpSidebar.tsx`    |
| `HelpMobileMenu` | Full-screen mobile drawer  | `HelpMobileMenu.tsx` |

---

## When to Use Each Component

### Content Display

| Pattern               | Component(s)                 | Example Use Case                       |
| --------------------- | ---------------------------- | -------------------------------------- |
| Feature Grid          | `CardGrid` + `FeatureCard`   | Section overviews, feature lists       |
| Colored Benefit Cards | `FeatureCard` with `variant` | Benefits sections with semantic colors |
| Step Sequence         | `StepCard[]`                 | Procedures, tutorials                  |
| Info Callout          | `Callout`                    | Tips, warnings, notes                  |
| Prerequisites         | `InfoBox`                    | "What you'll need" sections            |
| Quick Links           | `QuickLink[]`                | Related articles, navigation lists     |
| Checklist             | `CheckList`                  | Feature lists, requirements            |

### Navigation

| Pattern            | Component            | Example Use Case        |
| ------------------ | -------------------- | ----------------------- |
| Page Navigation    | `Breadcrumbs`        | Top of article pages    |
| Article Navigation | `NextPrevNavigation` | Bottom of article pages |
| Quick Access       | `QuickLink`          | Compact link lists      |

---

## Component Composition Patterns

### Feature Cards in a Grid

```tsx
<CardGrid columns={2}>
  {items.map((item) => (
    <FeatureCard
      key={item.key}
      icon={<IconWrapper name="calendar" size="md" />}
      title={t(`section.${item.key}.title`)}
      description={t(`section.${item.key}.description`)}
      href={item.href}
    />
  ))}
</CardGrid>
```

### Colored Benefit Cards

```tsx
<CardGrid columns={2}>
  <FeatureCard
    variant="success"
    icon={<IconWrapper name="clock" size="md" />}
    title={t("benefits.saveTime.title")}
    description={t("benefits.saveTime.description")}
  />
  <FeatureCard
    variant="info"
    icon={<IconWrapper name="check" size="md" />}
    title={t("benefits.reliability.title")}
    description={t("benefits.reliability.description")}
  />
</CardGrid>
```

### Prerequisites Section

```tsx
<InfoBox
  title={t("prerequisites.title")}
  items={[t("prerequisites.item1"), t("prerequisites.item2")]}
  icon="check"
  variant="success"
/>
```

### Quick Links Section

```tsx
<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
  {quickLinks.map((link) => (
    <QuickLink
      key={link.href}
      href={link.href}
      title={t(link.titleKey)}
      icon={<IconWrapper name={link.icon} size="sm" />}
    />
  ))}
</div>
```

### Step-by-Step Guide

```tsx
<div className="space-y-4">
  {[1, 2, 3].map((step) => (
    <StepCard
      key={step}
      stepNumber={step}
      title={t(`steps.step${step}.title`)}
      description={t(`steps.step${step}.description`)}
    />
  ))}
</div>
```

---

## Styling Guidelines

### Colors

| Purpose       | Value                  | Usage                 |
| ------------- | ---------------------- | --------------------- |
| Brand Primary | `#80018a`              | Icons, links, accents |
| Brand Hover   | `#6a0172`              | Hover states          |
| Brand Light   | `#80018a/10`           | Backgrounds           |
| Success       | `green-50/100/600/900` | Tips, positive states |
| Info          | `blue-50/100/600/900`  | Notes, informational  |
| Warning       | `amber-50/100/600/900` | Warnings, cautions    |
| Brand Variant | `#80018a` with opacity | Important callouts    |

### Spacing

| Element        | Value                    |
| -------------- | ------------------------ |
| Section margin | `mb-12`                  |
| Card padding   | `p-4`, `p-5`, `p-6`      |
| Grid gap       | `gap-3`, `gap-4`         |
| Icon container | `h-10 w-10`, `h-12 w-12` |

### Border Radius

Always use `rounded-sm` (2px) for consistency with the design system.

### Shadows

- Default: `shadow-sm`
- Hover: `shadow-md`

### Typography

- Section headings: `text-xl font-semibold text-gray-900`
- Card titles: `text-lg font-semibold text-gray-900`
- Descriptions: `text-sm text-gray-600`
- Use `font-primary` for headings

---

## Translation Key Conventions

### Naming Pattern

```
help.{section}.{page}.{element}.{property}
```

### Examples

```tsx
// Section titles
t("help.scheduler.overview.benefits.title")

// Item properties
t("help.scheduler.overview.benefits.saveTime.title")
t("help.scheduler.overview.benefits.saveTime.description")

// Common UI elements
t("help.common.ui.learnMore")
t("help.common.ui.explore")
t("help.common.navigation.items.welcome")
```

### Rules

1. Always use translation keys, never hardcoded text
2. Use interpolation for dynamic content: `t("help.readingTime", { minutes: 5 })`
3. Keep keys consistent with component hierarchy
4. Use `help.common.*` for shared strings

---

## Common Patterns

### Article Page Structure

```tsx
<div>
  <Breadcrumbs items={[...]} />
  <ArticleHeader
    icon={<IconWrapper name="calendar" size="lg" />}
    title={t("page.title")}
    description={t("page.description")}
    readingTime={t("page.readingTime")}
  />

  {/* Content sections */}
  <section className="mb-12">
    <h2 className="mb-6 text-xl font-semibold text-gray-900">
      {t("section.title")}
    </h2>
    {/* Section content */}
  </section>

  <Callout variant="tip">{t("page.tip")}</Callout>

  <NextPrevNavigation
    previous={{ title: t("nav.prev"), href: "/prev" }}
    next={{ title: t("nav.next"), href: "/next" }}
  />
</div>
```

### Landing Page Structure

```tsx
<div className="-m-8">
  <HeroSection title={t("hero.title")} subtitle={t("hero.subtitle")} showSearch />

  <div className="p-8">
    <section className="mb-12">
      <h2 className="mb-6 text-xl font-bold text-gray-900">{t("section.title")}</h2>
      <CardGrid columns={2}>{/* FeatureCards */}</CardGrid>
    </section>
  </div>
</div>
```

---

## Component API Reference

### Required Props Pattern

All components follow this pattern:

```typescript
interface ComponentProps {
  // Content (required)
  readonly title: string

  // Optional content
  readonly description?: string
  readonly children?: ReactNode

  // Styling (always optional)
  readonly className?: string

  // Variants (use union types)
  readonly variant?: "default" | "success" | "info" | "warning" | "primary"
  readonly size?: "sm" | "md" | "lg"
}
```

### Key Conventions

1. All props use `readonly` for immutability
2. `className` is always optional for custom styling
3. Icons accept `ReactNode` for flexibility
4. Use union types for variants, not boolean flags
5. Provide sensible defaults
