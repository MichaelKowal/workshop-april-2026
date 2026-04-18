# UI Guidelines

Keep it simple. This is a workshop app, not a design system.

## Colors

Only a handful of colors. All defined as CSS variables at `:root` if you
need more than two or three.

| Purpose            | Value                |
|--------------------|----------------------|
| Primary accent     | `#0079c1` (Esri blue) |
| Secondary accent   | `#e27728` (Esri orange, for graphics/highlights) |
| Background         | `#ffffff` |
| Text               | `#1a1a1a` |
| Muted text         | `#6b7280` |
| Border             | `#e5e7eb` |
| Danger             | `#dc2626` |

Map graphics should lean on the orange accent against the streets-vector
basemap — high contrast, readable.

## Spacing

Multiples of 4px. Don't invent new values.

| Token | Value |
|-------|-------|
| `xs`  | 4px   |
| `sm`  | 8px   |
| `md`  | 16px  |
| `lg`  | 24px  |
| `xl`  | 32px  |

## Typography

System font stack (already set in `index.css`). Three sizes:

- **Body:** 14px / 1.5
- **Heading:** 18px / 1.3, weight 600
- **Small:** 12px / 1.4

## Components

**If you need a UI primitive, reach for
[Esri Calcite Components](https://developers.arcgis.com/calcite-design-system/components/)
before writing your own.** Calcite covers buttons, inputs, selects,
modals, tabs, notices — all of it already styled to match Esri's design
language.

```bash
npm install @esri/calcite-components
```

Then in your entry point:

```ts
import { defineCustomElements } from '@esri/calcite-components/dist/loader';
defineCustomElements(window);
```

Usage:

```tsx
<calcite-button appearance="solid" kind="brand">Save</calcite-button>
```

## Layout

- **Full-viewport map** by default.
- **Floating panels** (absolutely positioned, top-left or top-right) for
  controls that sit over the map.
- **Sidebar** (flex child) only if the app genuinely needs persistent UI
  that shouldn't overlap the map — e.g., a long list.

## Accessibility

- Every interactive element needs a label.
- Keyboard navigation must work: tab to focus, enter/space to activate.
- Color is not the only signal — icons or text carry the same meaning.
- The map itself is hard to make accessible; if your app has a
  keyboard-only path to the same data (e.g., a list view), it passes muster
  for the workshop.
