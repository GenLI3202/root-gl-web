# gen-web — Gen Li's Personal Website

Personal website for Gen Li: PhD researcher at TU Munich (energy systems optimization), Accross Cycling Club manager, reader, and guitarist.

Live: **[root-ligen.vercel.app](https://root-ligen.vercel.app)**

---

## Design

- **Style**: Black & white minimalist, academic/magazine feel, generous whitespace
- **Accent**: `#E63946` (cycling red) — links, hovers, CTAs
- **Typography**: Playfair Display (headings) + Inter (body)
- **Principle**: Progressive Disclosure — reduce cognitive load, reward scrolling
- **References**: taniarascia.com (structure) + joshwcomeau.com (warmth)

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Astro v5 (SSG) |
| Styling | CSS Custom Properties + Tailwind (utilities) |
| Content | Astro Content Collections (Markdown) |
| Deployment | Vercel |
| Fonts | Google Fonts: Playfair Display, Inter |

---

## Getting Started

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # production build → dist/
npm run preview   # preview production build locally
```

Deploy:
```bash
vercel --prod
```

---

## Project Structure

```
gen-web/
├── public/
│   ├── fonts/                  # Self-hosted fonts (Noto Sans SC - future)
│   ├── images/projects/        # Project screenshots (drop PNGs here)
│   └── favicon.svg
├── public/
│   └── images/
│       └── hobbies/            # Character portraits + decorative SVGs
├── src/
│   ├── components/
│   │   ├── Nav.astro           # Sticky nav, theme toggle, lang switcher, mobile hamburger
│   │   ├── Footer.astro        # GitHub · LinkedIn · Email · RSS
│   │   └── CharacterCarousel.astro  # Literary character cards (Reading panel)
│   ├── content/
│   │   └── posts/              # Blog posts as Markdown files
│   ├── i18n/
│   │   ├── index.ts            # Locale utilities + localeSwitchUrl()
│   │   ├── en.json             # English strings
│   │   ├── zh.json             # Chinese strings
│   │   └── de.json             # German strings
│   ├── layouts/
│   │   ├── BaseLayout.astro    # HTML shell, SEO meta, OG tags
│   │   └── PostLayout.astro    # Blog post wrapper with reading time
│   ├── pages/
│   │   ├── index.astro         # Homepage: the valley (src/world), Hero, Recent Posts, Projects
│   │   ├── posts/
│   │   │   ├── index.astro     # Posts list (year-grouped)
│   │   │   └── [...slug].astro # Post detail
│   │   ├── projects.astro      # Bento box project grid
│   │   ├── hobbies.astro       # Horizontal panels: Cycling / Reading / Guitar (EN)
│   │   ├── about.astro         # About page
│   │   ├── rss.xml.ts          # RSS feed
│   │   └── [locale]/           # ZH/DE locale routes (mirrors EN pages)
│   └── styles/
│       └── global.css          # Design tokens (CSS Custom Properties)
├── docs/
│   ├── hobbies-update-plan.md  # Hobbies enhancement plan
│   └── hobbies-immersive-spec.md  # GSAP immersive upgrade spec (backlog)
├── progress.md                 # Phase tracker (single source of truth)
└── AGENTS.md                   # Coding rules for AI agents
```

---

## Design Tokens

```css
--bg: #FAFAFA           /* page background */
--fg: #1A1A1A           /* primary text */
--fg-muted: #6B6B6B     /* secondary text, dates */
--accent: #E63946       /* cycling red — links, hovers */
--accent-soft: rgba(230,57,70,0.08)
--border: #E5E5E5
--surface: #F5F5F5
--container-width: 720px
--font-heading: 'Playfair Display', Georgia, serif
--font-body: 'Inter', system-ui, sans-serif
```

Dark mode uses `.theme-dark` on `<html>`, persisted in `localStorage`. No FOUC (inline script in `<head>`).

---

## Adding Content

**New blog post** — create `src/content/posts/my-post.md`:
```markdown
---
title: "Post Title"
description: "Short description"
pubDate: 2026-03-21
tags: ["research", "cycling"]
---

Post body here.
```

**New project image** — drop a PNG into `public/images/projects/<id>.png` and set `image: "/images/projects/<id>.png"` in `projects.astro`.

---

## Roadmap

| Phase | Status | Description |
|---|---|---|
| 1 — Foundation | ✅ Done | Astro setup, global layout, design system |
| 2 — Homepage | ✅ Done | Hero, recent posts, selected projects |
| 3 — Blog | ✅ Done | Posts list, post detail, RSS |
| 4 — Projects | ✅ Done | Bento box grid |
| 5 — Hobbies | ✅ Done | Horizontal panels, animated backgrounds, character carousel |
| 6 — About | ✅ Done | Personal narrative, toolbox, contact |
| 7 — Dark mode | ✅ Done | Full polish, no FOUC |
| 8 — Production | 🟡 Partial | Live at root-ligen.vercel.app · Lighthouse pending |
| 9 — i18n | ✅ Done | EN/ZH/DE routing, all pages translated |

**Backlog**: Posts filter by tag · OG images · View Transitions · GSAP immersive hobbies upgrade

---

## Licence

The code is under the MIT licence (`LICENSE`). One figure is not: the Losana Buddha of the valley on the home page (`public/world/losana/`, `public/models/world-longmen*.glb`) is under CC BY-NC-SA 4.0, see `public/world/losana/LICENSE.md`. The typefaces are under the SIL Open Font License 1.1, with their licences beside the files.
