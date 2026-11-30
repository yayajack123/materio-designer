# Design system docs layout

## Goal and scope

Make Foundation (Typography, Color System, Spacing, Iconography) and all Component pages (`BaseComponentDoc`, 24 routes) read like a clean documentation page inspired by ui.shadcn.com: one surface panel, no card per section, and an "On this page" index linking to each section. Page & Template routes, the admin shell, and the unlisted `/design-system/component` showcase are out of scope. The Materio bordered screenshot is a style reference only; the shell skin does not change.

## Files

- New `components/design-system/DocPageLayout.vue`: one `surface` panel (existing border, 12px radius, 24px/40px padding), page header (`text-h4` title, `text-body-1` description, optional `meta`/`actions` slots), main column, and a sticky "On this page" aside from 1280px.
- New `components/design-system/DocSection.vue`: `<section>` with stable `id`, `text-h5` heading, optional description, `scroll-margin` below the 64px navbar, and `tabindex="-1"` so index links move focus.
- `BaseComponentDoc.vue`: uses the layout; sections Preview, Examples (when slotted), Variants, States, API, Accessibility.
- `DesignSystemShowcase.vue` typography and colors branches; `pages/design-system/spacing.vue`; `pages/design-system/iconography.vue`: remove section `VCard` wrappers and dividers, wrap each topic in `DocSection`.
- `spec/design.md`, `docs/components.md` documentation.

## Interaction

The index uses real `#id` anchors. Click scrolls the section into view (instant with reduced motion), updates the hash, and focuses the section. An `IntersectionObserver` marks the section currently under the navbar with `aria-current="location"`. The index is hidden below 1280px, where the page remains one readable column. Only link color changes on hover, gated by `(hover: hover)`.

## Tokens

Poppins; `text-h4` page title, `text-h5` section headings, `text-body-1/2` copy, `text-medium-emphasis` secondary text; `surface`, `on-surface`, `primary` (active index marker), standard border opacity. 48px between sections, 24px header-to-content. Specimen frames (preview, swatches, type tiles) keep thin borders because they frame examples, not sections. No new tokens.

## Validation

ESLint and production build. Review at 1440px (index visible) and 390px (index hidden), light/dark, index click/hash/focus, active state on scroll, reduced motion.
