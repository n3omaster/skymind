# SkyMind

Marketing site and portfolio for SkyMind, a software factory. Built with [Astro](https://astro.build) and Tailwind CSS, shipped as static HTML.

## Commands

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm install`     | Install dependencies (Node 22.23.4 or newer)  |
| `npm run dev`     | Dev server at `http://localhost:4321`         |
| `npm run build`   | Production build into `dist/`                 |
| `npm run preview` | Serve the production build locally            |
| `npm run check`   | Type-check `.astro` and `.ts` files           |

## Configuration

- `src/site.ts`: site name, copy, navigation and the contact email (`contact@skymind.ltd`) behind every "Start a project" button.
- `astro.config.mjs`: the production URL (`https://skymind.ltd`), used for canonical URLs, Open Graph tags and the sitemap. Set the `SITE_URL` environment variable to override it on preview or staging deploys.

## Structure

```
src/
  site.ts               Site name, copy, nav and contact link
  content.config.ts     Schema for the portfolio collection
  content/projects/     One Markdown file per portfolio project
  layouts/Base.astro    <head>, header, footer, global scripts
  pages/
    index.astro         Home: hero, work, services, process, lab, contact
    work/[slug].astro   Project page, one per file in content/projects
    404.astro
  components/           One file per section
  scripts/              Vanilla TypeScript for the interactive effects
  styles/global.css     Tailwind theme tokens and shared styles
```

## Adding a portfolio project

Create `src/content/projects/<slug>.md`:

```md
---
title: Project name
tagline: One line shown on the card and the project page.
summary: One sentence used for the meta description and the sidebar.
order: 5 # position in the grid, lowest first
status: live # or building (not launched yet)
url: https://example.com # optional
tags: [Payments, API]
cover: network # network | chart | scan | stack | chat | blackout | id
accent: '#5ad1ff'
accent2: '#a855f7'
---

## What it is

Markdown body.
```

The card on the home page, the `/work/<slug>/` page, the footer link and the sitemap entry are generated from that file. Add `draft: true` to keep a project out of the build.

## Motion

All animation is hand-written CSS and vanilla TypeScript; there is no animation library.

- Hero background: a WebGL fragment shader (`src/scripts/shader.ts`), with a CSS gradient fallback.
- Page-to-page transitions: native cross-document view transitions. Project covers and titles morph between the grid and the project page.
- Scroll: reveal-on-enter, a scroll-driven progress bar, and the pinned horizontal "assembly line".
- Pointer: spotlight borders, magnetic buttons, 3D tilt, and the toys in the Lab section.

Everything respects `prefers-reduced-motion`, and pointer effects only attach on devices with a precise pointer.
