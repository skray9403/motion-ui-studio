import type { CatalogItem } from '../types/designSystem';

export const CATALOG_ITEMS: CatalogItem[] = [
  // 10 COMPONENTS
  {
    id: 'comp-button',
    kind: 'component',
    motionRole: 'snappy',
    name: 'Button & Press',
    desc: 'Primary tactile button showcasing per-language press mechanics (shape morph, hard shadow collapse, mechanical detent, or tonal fill).',
    libs: [
      { name: 'Compose M3E', url: 'https://m3.material.io/blog/m3-expressive-motion-theming' },
      { name: 'Compose-HIG', url: 'https://github.com/ienground/compose-hig' },
      { name: 'Neobrutalism', url: 'https://github.com/ekmas/neobrutalism-components' },
    ],
  },
  {
    id: 'comp-toggle',
    kind: 'component',
    motionRole: 'snappy',
    name: 'Toggle Switch',
    desc: 'Binary switch with authentic spring thumb travel, rubber-band stretch, critically damped glide, or blocky snap.',
    libs: [
      { name: 'Compose Unstyled', url: 'https://github.com/composablehorizons/compose-unstyled' },
      { name: 'Libadwaita', url: 'https://gnome.pages.gitlab.gnome.org/libadwaita/doc/1-latest/' },
      { name: 'Base UI', url: 'https://base-ui.com' },
    ],
  },
  {
    id: 'comp-tabs',
    kind: 'component',
    motionRole: 'snappy',
    name: 'Segmented Tabs',
    desc: 'Shared-element sliding active pill powered by Framer Motion layoutId physics.',
    libs: [
      { name: 'Compose Cupertino', url: 'https://github.com/schott12521/compose-cupertino' },
      { name: 'Fluent UI Web v9', url: 'https://react.fluentui.dev/' },
      { name: 'JetBrains Jewel', url: 'https://github.com/Jetbrains/jewel' },
    ],
  },
  {
    id: 'comp-sheet',
    kind: 'component',
    motionRole: 'gentle',
    name: 'Bottom Sheet / Drawer',
    desc: 'Interactive modal sheet with open/close spring velocity and draggable handle.',
    libs: [
      { name: 'Compose M3E', url: 'https://m3.material.io/blog/m3-expressive-motion-theming' },
      { name: 'Konsta UI', url: 'https://konstaui.com/react' },
      { name: 'Libadwaita', url: 'https://gnome.pages.gitlab.gnome.org/libadwaita/doc/1-latest/' },
    ],
  },
  {
    id: 'comp-popover',
    kind: 'component',
    motionRole: 'effect',
    name: 'Popover Menu',
    desc: 'Anchored quick menu supporting restrained zero-bounce desktop opens and instant outside-click dismiss.',
    libs: [
      { name: 'Libadwaita', url: 'https://gnome.pages.gitlab.gnome.org/libadwaita/doc/1-latest/' },
      { name: 'JetBrains Jewel', url: 'https://github.com/Jetbrains/jewel' },
      { name: 'Base UI', url: 'https://base-ui.com' },
    ],
  },
  {
    id: 'comp-dialog',
    kind: 'component',
    motionRole: 'effect',
    name: 'Dialog / Modal',
    desc: 'Focused confirmation dialog pairing backdrop scrim with language-accurate surface arrival.',
    libs: [
      { name: 'IBM Carbon', url: 'https://github.com/carbon-design-system/carbon' },
      { name: 'Compose Fluent UI', url: 'https://github.com/compose-fluent/compose-fluent-ui' },
      { name: 'Material Web', url: 'https://github.com/material-components/material-web' },
    ],
  },
  {
    id: 'comp-accordion',
    kind: 'component',
    motionRole: 'snappy',
    name: 'Accordion / Disclosure',
    desc: 'Collapsible settings panel with synchronized height and chevron rotation physics.',
    libs: [
      { name: 'Base UI', url: 'https://base-ui.com' },
      { name: 'IBM Carbon', url: 'https://github.com/carbon-design-system/carbon' },
      { name: 'NothingCN', url: 'https://nothing-cn.vercel.app/' },
    ],
  },
  {
    id: 'comp-toast',
    kind: 'component',
    motionRole: 'snappy',
    name: 'Toast / Notification',
    desc: 'Stackable status banner with crisp arrival, action chip, and tap-to-dismiss exit.',
    libs: [
      { name: 'Compose Unstyled', url: 'https://github.com/composablehorizons/compose-unstyled' },
      { name: 'Fluent UI Web v9', url: 'https://react.fluentui.dev/' },
      { name: 'NothingCN', url: 'https://nothing-cn.vercel.app/' },
    ],
  },
  {
    id: 'comp-fab',
    kind: 'component',
    motionRole: 'snappy',
    name: 'Expandable FAB',
    desc: 'Floating action button morphing smoothly between compact square/circle and extended label pill.',
    libs: [
      { name: 'Compose M3E', url: 'https://m3.material.io/blog/m3-expressive-motion-theming' },
      { name: 'MaterialKolor', url: 'https://github.com/jordond/materialkolor' },
      { name: 'Beer CSS', url: 'https://www.beercss.com/material-design-3' },
    ],
  },
  {
    id: 'comp-card-expand',
    kind: 'component',
    motionRole: 'gentle',
    name: 'Card Expand (Shared)',
    desc: 'Shared-element container transform expanding a compact card into an inline detail view.',
    libs: [
      { name: 'Compose M3E', url: 'https://m3.material.io/blog/m3-expressive-motion-theming' },
      { name: 'Compose Cupertino', url: 'https://github.com/schott12521/compose-cupertino' },
      { name: 'Tahoe GPUI', url: 'https://github.com/df49b9cd/tahoe-gpui' },
    ],
  },

  // 6 MOTION PRIMITIVES
  {
    id: 'mot-spring-lab',
    kind: 'motion',
    motionRole: 'snappy',
    name: 'Spring Physics Race',
    desc: 'Live 3-lane track comparing Snappy, Gentle, and Effects curves side by side under the active motion engine.',
    libs: [
      { name: 'Compose M3E', url: 'https://m3.material.io/blog/m3-expressive-motion-theming' },
      { name: 'Libadwaita', url: 'https://gnome.pages.gitlab.gnome.org/libadwaita/doc/1-latest/' },
    ],
  },
  {
    id: 'mot-stagger',
    kind: 'motion',
    motionRole: 'snappy',
    name: 'Staggered List Enter',
    desc: 'Replayable 5-row feed cascade driven by per-language stagger cadence and spring/bezier curves.',
    libs: [
      { name: 'Compose M3E', url: 'https://m3.material.io/blog/m3-expressive-motion-theming' },
      { name: 'IBM Carbon', url: 'https://github.com/carbon-design-system/carbon' },
    ],
  },
  {
    id: 'mot-swipe',
    kind: 'motion',
    motionRole: 'snappy',
    name: 'Swipe Action Row',
    desc: '1:1 horizontal drag gesture with language-specific snap-back physics and threshold action reveal.',
    libs: [
      { name: 'Compose Cupertino', url: 'https://github.com/schott12521/compose-cupertino' },
      { name: 'Konsta UI', url: 'https://konstaui.com/react' },
    ],
  },
  {
    id: 'mot-counter',
    kind: 'motion',
    motionRole: 'snappy',
    name: 'Animated Counter',
    desc: 'Rolling / snapping numeric value transitions for badges, unread counts, and telemetry.',
    libs: [
      { name: 'NothingCN', url: 'https://nothing-cn.vercel.app/' },
      { name: 'Compose M3E', url: 'https://m3.material.io/blog/m3-expressive-motion-theming' },
    ],
  },
  {
    id: 'mot-mask',
    kind: 'motion',
    motionRole: 'gentle',
    name: 'Mask & Clip Reveal',
    desc: 'GPU-accelerated clip-path shutter reveal for banners, previews, and media covers.',
    libs: [
      { name: 'Material Web', url: 'https://github.com/material-components/material-web' },
      { name: 'Fluent UI Web v9', url: 'https://react.fluentui.dev/' },
    ],
  },
  {
    id: 'mot-focus-hover',
    kind: 'motion',
    motionRole: 'effect',
    name: 'Focus & Hover States',
    desc: 'Pointer hover and keyboard focus micro-feedback tailored to desktop and touch systems.',
    libs: [
      { name: 'JetBrains Jewel', url: 'https://github.com/Jetbrains/jewel' },
      { name: 'IBM Carbon', url: 'https://github.com/carbon-design-system/carbon' },
    ],
  },
];
