# TuTaller Style Guide

> **Version**: 1.0  
> **Last Updated**: 2026-05-15  
> **Aesthetic**: Industrial/Automotive - Clean, Professional, Memorable

---

## Design Philosophy

TuTaller's design reflects trust, professionalism, and efficiency - qualities essential for a workshop booking platform. The aesthetic is intentionally industrial yet approachable, using bold typography and a vibrant accent color to create a memorable brand identity.

**Key Principles**:
- **Clarity over cleverness** - Information must be instantly understood
- **Consistency breeds trust** - Repeatable patterns across all touchpoints
- **Motion with purpose** - Animations guide attention, not distract
- **Accessibility first** - WCAG AA compliant color contrasts and focus states

---

## Color Palette

### Primary Colors

| Color | Hex | Usage |
|-------|-----|-------|
| **Primary** | `#0f172a` | Headings, important text, dark backgrounds |
| **Primary Light** | `#1e293b` | Secondary backgrounds, cards in dark mode |
| **Accent** | `#f97316` | CTAs, links, focus states, highlights |
| **Accent Hover** | `#ea580c` | Button hover states, active elements |

### Semantic Colors

| Color | Hex | Usage |
|-------|-----|-------|
| **Success** | `#10b981` | Confirmations, success states |
| **Warning** | `#f59e0b` | Warnings, pending states |
| **Error** | `#ef4444` | Errors, destructive actions |

### Neutral Scale

| Token | Hex | Usage |
|-------|-----|-------|
| `neutral-50` | `#fafafa` | Light backgrounds |
| `neutral-100` | `#f4f4f5` | Section backgrounds |
| `neutral-200` | `#e4e4e7` | Borders, dividers |
| `neutral-300` | `#d4d4d8` | Subtle borders |
| `neutral-400` | `#a1a1aa` | Disabled text |
| `neutral-500` | `#71717a` | Secondary text |
| `neutral-600` | `#52525b` | Body text |
| `neutral-700` | `#3f3f46` | Emphasis text |
| `neutral-800` | `#27272a` | Dark text |
| `neutral-900` | `#18181b` | Headings, primary text |

### Background & Foreground

| Token | Hex | Usage |
|-------|-----|-------|
| `background` | `#ffffff` | Main background (light mode) |
| `background-secondary` | `#f8fafc` | Secondary backgrounds, cards |
| `foreground` | `#0f172a` | Main text (light mode) |
| `foreground-secondary` | `#475569` | Secondary text |

### Dark Mode Overrides

In dark mode (`prefers-color-scheme: dark`):
- Background: `#0a0a0a`
- Background Secondary: `#171717`
- Foreground: `#fafafa`
- Foreground Secondary: `#a1a1aa`
- Primary: `#1e293b`
- Primary Light: `#334155`

---

## Typography

### Font Families

| Usage | Font | Weights |
|-------|------|---------|
| **Display** | Outfit | 400, 500, 600, 700, 800 |
| **Body** | DM Sans | 400, 500, 600, 700 |

### Type Scale

| Element | Size | Weight | Line Height | Usage |
|---------|------|--------|------------|-------|
| **H1** | 4xl (36px) / 5xl (48px) / 6xl (60px) | 700 (Bold) | Tight | Page titles, hero headings |
| **H2** | 3xl (30px) / 4xl (36px) | 700 (Bold) | Tight | Section headings |
| **H3** | xl (20px) / 2xl (24px) | 600 (Semibold) | Tight | Card titles, subsections |
| **Body Large** | lg (18px) / xl (20px) | 400 (Regular) | Relaxed (1.6) | Lead paragraphs, descriptions |
| **Body** | base (16px) / sm (14px) | 400 (Regular) | Relaxed (1.6) | Body text, content |
| **Small** | sm (14px) / xs (12px) | 400 (Regular) | Relaxed (1.5) | Labels, captions, metadata |

### Typography Rules

- **Headings**: Always use `font-display` class
- **Body text**: Always use `font-body` class
- **Line height**: Use relaxed line height (1.5-1.6) for readability
- **Letter spacing**: Default, avoid tracking adjustments
- **Text transform**: Avoid uppercase except for very small labels

### Usage Examples

```tsx
// Page Title
<h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl">
  Encuentra y reserva en los mejores talleres
</h1>

// Section Heading
<h2 className="font-display font-bold text-3xl sm:text-4xl">
  ¿Por qué usar TuTaller?
</h2>

// Card Title
<h3 className="font-display font-semibold text-xl">
  Encuentra talleres cerca de ti
</h3>

// Body Text
<p className="font-body text-lg text-neutral-600">
  Gestiona tus citas de taller mecánico online.
</p>
```

---

## Spacing

### Spacing Scale

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | 0.25rem (4px) | Tight spacing, icon gaps |
| `sm` | 0.5rem (8px) | Small gaps, padding-sm |
| `md` | 1rem (16px) | Default spacing, padding |
| `lg` | 1.5rem (24px) | Section padding, gaps |
| `xl` | 2rem (32px) | Large gaps, padding |
| `2xl` | 3rem (48px) | Extra large spacing |
| `3xl` | 4rem (64px) | Hero spacing, section gaps |

### Spacing Patterns

```tsx
// Component padding
className="p-6"           // 24px all around
className="px-8 py-4"     // 32px horizontal, 16px vertical

// Gap between elements
className="gap-4"         // 16px gap
className="space-y-6"     // 24px vertical spacing

// Section spacing
className="py-20"         // 80px vertical padding
className="py-12 lg:py-20" // Responsive padding
```

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `sm` | 0.25rem (4px) | Small elements, tags |
| `md` | 0.5rem (8px) | Inputs, small buttons |
| `lg` | 0.75rem (12px) | Medium buttons |
| `xl` | 1rem (16px) | Cards, large buttons |
| `2xl` | 1.5rem (24px) | Large cards, hero elements |
| `full` | 9999px | Pills, circles |

### Usage Examples

```tsx
// Buttons
className="rounded-xl"        // 16px
className="rounded-lg"        // 12px

// Cards
className="rounded-2xl"       // 24px

// Pills/Tags
className="rounded-full"      // Pill shape
```

---

## Shadows

| Token | Value | Usage |
|-------|-------|-------|
| `sm` | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | Subtle elevation |
| `md` | `0 4px 6px -1px rgb(0 0 0 / 0.1)` | Cards, buttons |
| `lg` | `0 10px 15px -3px rgb(0 0 0 / 0.1)` | Hover states, elevated cards |
| `xl` | `0 20px 25px -5px rgb(0 0 0 / 0.1)` | Modals, dropdowns |
| `2xl` | `0 25px 50px -12px rgb(0 0 0 / 0.25)` | Hero elements, popovers |

### Usage Examples

```tsx
// Default shadow
className="shadow-md"

// Hover shadow
className="shadow-md hover:shadow-lg transition-shadow"

// No shadow
className="shadow-none"
```

---

## Transitions

### Timing

| Token | Duration | Usage |
|-------|----------|-------|
| `fast` | 150ms | Micro-interactions, hover states |
| `base` | 250ms | Standard transitions |
| `slow` | 350ms | Complex animations, page transitions |

### Transition Patterns

```tsx
// Standard hover transition
className="transition-all duration-200"

// Color transition only
className="transition-colors duration-200"

// Transform transition
className="transition-transform duration-200"

// Complete transition
className="transition-all duration-200 ease-out"
```

---

## Components

### Buttons

#### Primary Button
```tsx
<button className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200">
  Buscar
</button>
```

#### Secondary Button
```tsx
<button className="px-6 py-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-body font-semibold rounded-xl shadow-sm hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors">
  Cancelar
</button>
```

#### Outline Button
```tsx
<button className="px-6 py-3 border-2 border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 font-body font-semibold rounded-xl hover:border-orange-500 hover:text-orange-500 transition-colors">
  Saber más
</button>
```

#### Link Button
```tsx
<button className="text-orange-500 font-body font-medium underline-offset-4 hover:underline">
  Olvidé mi contraseña
</button>
```

### Inputs

```tsx
<input
  type="text"
  placeholder="¿Qué necesitas reparar?"
  className="flex-1 px-5 py-4 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 font-body"
/>
```

### Cards

```tsx
<div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg hover:border-orange-500 hover:shadow-xl transition-all duration-300">
  <div className="font-display font-semibold text-xl text-neutral-900 dark:text-white mb-2">
    Card Title
  </div>
  <p className="font-body text-neutral-600 dark:text-neutral-400">
    Card description goes here.
  </p>
</div>
```

---

## Animations

### Animation Classes

| Class | Duration | Effect |
|-------|----------|--------|
| `animate-fade-in` | 0.6s | Fade in with slight Y translation |
| `animate-slide-in-left` | 0.6s | Slide in from left |
| `animate-slide-in-right` | 0.6s | Slide in from right |
| `animate-scale-in` | 0.4s | Scale up from 0.95 |
| `animate-pulse` | 2s | Pulse opacity (infinite) |

### Staggered Animations

Use stagger classes to sequence animations:

```tsx
<div className="animate-fade-in stagger-1">First element</div>
<div className="animate-fade-in stagger-2">Second element</div>
<div className="animate-fade-in stagger-3">Third element</div>
```

| Class | Delay |
|-------|-------|
| `stagger-1` | 0.1s |
| `stagger-2` | 0.2s |
| `stagger-3` | 0.3s |
| `stagger-4` | 0.4s |
| `stagger-5` | 0.5s |

### Hover Animations

```tsx
// Scale on hover
className="hover:scale-105 transition-transform duration-200"

// Shadow on hover
className="shadow-md hover:shadow-lg transition-shadow duration-200"

// Color change on hover
className="text-neutral-600 hover:text-orange-500 transition-colors duration-200"

// Combined hover effects
className="hover:scale-105 hover:shadow-lg transition-all duration-200"
```

---

## Layout Patterns

### Container

```tsx
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  {/* Content */}
</div>
```

### Section Spacing

```tsx
<section className="py-20 bg-white dark:bg-neutral-900">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    {/* Content */}
  </div>
</section>
```

### Grid Layouts

```tsx
// 2-column grid (mobile: 1 col)
<div className="grid md:grid-cols-2 gap-8">

// 3-column grid (mobile: 1 col)
<div className="grid md:grid-cols-3 gap-8">

// 4-column grid (mobile: 1 col, tablet: 2 col)
<div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
```

### Flex Layouts

```tsx
// Centered content
<div className="flex items-center justify-center">

// Space between
<div className="flex items-center justify-between">

// Column layout
<div className="flex flex-col gap-4">

// Responsive row/column
<div className="flex flex-col sm:flex-row gap-4">
```

---

## Accessibility

### Focus States

All interactive elements must have visible focus states:

```tsx
// Default focus (uses orange accent from globals.css)
<button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">

// Custom focus ring
<button className="focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2">
```

### Color Contrast

- Text on backgrounds must meet WCAG AA (4.5:1 for normal text, 3:1 for large text)
- Orange accent on white: 3.3:1 (use for large text only)
- Orange accent on dark backgrounds: 4.5:1+ (acceptable for normal text)

### Semantic HTML

- Use proper heading hierarchy (h1 → h2 → h3)
- Use `<button>` for actions, `<a>` for navigation
- Include `aria-label` for icon-only buttons
- Use `alt` text for images

---

## Responsive Design

### Breakpoints

| Breakpoint | Min Width | Usage |
|------------|-----------|-------|
| `sm` | 640px | Small tablets, large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Small laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large screens |

### Responsive Patterns

```tsx
// Typography scaling
className="text-4xl sm:text-5xl lg:text-6xl"

// Padding scaling
className="py-12 lg:py-20"

// Grid columns
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"

// Flex direction
className="flex flex-col sm:flex-row"

// Show/hide elements
className="hidden md:block"  // Hidden on mobile, visible on desktop+
className="md:hidden"        // Visible on mobile, hidden on desktop+
```

---

## Dark Mode

### Implementation

Dark mode is automatic based on system preference (`prefers-color-scheme: dark`). All colors have dark mode overrides defined in `globals.css`.

### Testing

Always test designs in both light and dark modes. Ensure:
- Text remains readable
- Borders are visible
- Shadows work correctly
- Accent colors pop appropriately

---

## File Structure

```
app/
├── globals.css              # Design tokens, animations, base styles
├── layout.tsx               # Root layout with fonts
└── page.tsx                 # Home page implementation

components/
├── navigation.tsx           # Site navigation
└── ui/
    ├── button.tsx           # Button component (updated)
    ├── input.tsx            # Input component (updated)
    └── card.tsx             # Card component (updated)
```

---

## Usage Checklist

When building new components or pages:

- [ ] Use `font-display` for headings, `font-body` for text
- [ ] Apply proper color tokens from the palette
- [ ] Use rounded-xl for buttons, rounded-2xl for cards
- [ ] Add hover states with transitions
- [ ] Include focus states for accessibility
- [ ] Test in both light and dark modes
- [ ] Ensure responsive behavior
- [ ] Use semantic HTML elements
- [ ] Add animations with staggered delays for lists
- [ ] Maintain consistent spacing using the scale

---

## Resources

- **Fonts**: [Outfit](https://fonts.google.com/specimen/Outfit), [DM Sans](https://fonts.google.com/specimen/DM+Sans)
- **Icons**: Use Lucide React (installed with shadcn/ui)
- **Color Reference**: [Tailwind CSS Colors](https://tailwindcss.com/docs/customizing-colors)
- **Accessibility**: [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

---

## Changelog

### v1.0 (2026-05-15)
- Initial style guide created
- Defined color palette (industrial/automotive theme)
- Established typography system (Outfit + DM Sans)
- Created spacing, radius, shadow, and transition scales
- Updated shadcn/ui components to match design system
- Added animation system with staggered delays
- Documented component patterns and usage examples
