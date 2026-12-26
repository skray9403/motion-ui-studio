# Motion & UI Reference Studio

Production React 18 + TypeScript + Vite + Framer Motion reference studio for browsing, mixing, comparing, and assembling UI components across 9 design languages with real RK4 spring/bezier physics.

## Features
- **9 Design Languages:** Material 3 Expressive, Apple HIG, GNOME GTK4 / Libadwaita, Teenage Engineering, IBM Carbon, JetBrains IntUI, Neo-Brutalism, Nothing OS, Microsoft Fluent 2.
- **Mix-and-Match Controls:** Decouple **Visual Style**, **Motion Physics**, and **Transition Preset** (`Fade + Scale`, `Slide Push`, `Bottom Sheet Rise`, `Container Morph`, `Clip Mask Reveal`, `Stagger Cascade`, `Hard Cut`).
- **Side-by-Side Compare:** Trigger two recipes simultaneously with `1× / 0.5× / 0.25×` speed control and a live RK4 displacement curve visualizer.
- **UI/UX Builder Playground:** Assemble whole Mobile (`390px`) or Desktop screens by placing interactive blocks, overriding Visual/Motion/Transition per element, testing in Live Preview mode, and exporting JSON / Kotlin Compose / React Motion code.

## Commands
```bash
npm install
npm run dev              # Local dev server
npm test                 # Run Vitest unit suite (physics, languages, codegen, playground)
npm run build            # Standard production build for Vercel / Cloudflare Pages / Netlify
npm run build:singlefile # Standalone single-file HTML bundle
```
