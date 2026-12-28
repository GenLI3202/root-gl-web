# gen-web — Progress

> Single source of truth for project status. Update after every task.

## Project Overview

- **Created**: 2026-03-21
- **Tech Stack**: Astro v5 · TypeScript · Tailwind CSS · CSS Custom Properties
- **Live URL**: https://root-ligen.vercel.app
- **Status**: 🟢 Active

## Current Architecture

| Layer | Responsibility | Key Files |
|-------|---------------|-----------|
| Pages | Route definitions, data fetching | `src/pages/` |
| Layouts | HTML skeleton, Nav, Footer | `src/layouts/BaseLayout.astro`, `PostLayout.astro` |
| Components | Reusable UI elements | `src/components/Nav.astro`, `Footer.astro` |
| Content | Blog posts (Markdown) | `src/content/posts/` |
| Styles | Design tokens, global CSS | `src/styles/global.css` |
| i18n | Locale utilities + JSON translations, `localeSwitchUrl()` | `src/i18n/index.ts`, `en/zh/de.json` |
| Locale pages | Dynamic `[locale]` routes for ZH/DE (index, about, projects, hobbies/*) | `src/pages/[locale]/` |
| Reading data | WeRead stats + shelf books synced daily into a committed JSON; merged with hand-written books | `scripts/update-reading.mjs`, `.github/workflows/reading-update.yml`, `src/data/reading.json`, `books.ts`, `library.ts` |
| Reading room | Bookcases → zoomed spines → book dialog; stats charts | `ReadingRoom.astro`, `BookcaseSketch.astro`, `BookDialog.astro`, `ReadingStats.astro`, `src/utils/sketch.ts` |

## Completed Features

- [x] **Phase 1** — Astro v5 project scaffold + global layout
  - Nav (sticky, theme toggle, mobile hamburger), Footer, BaseLayout with full SEO meta
  - Design token system: `--accent: #E63946`, Playfair Display + Inter, dark mode via `.theme-dark`
  - CSS Custom Properties + Tailwind setup, Google Fonts
  - Content Collections schema (`src/content.config.ts`)
  - i18n deferred to Phase 9; lang switcher shows EN-only for now

- [x] **Phase 2** — Homepage
  - Hero: Playfair Display "Gen Li", tagline, 4 identity pill tags (⚡🚴📖🎸)
  - Recent Writing: taniarascia-style row list, fetched from Content Collections
  - Selected Projects: 3-card list with tags, hover arrow

- [x] **Phase 3** — Blog system
  - `/posts/` — year-grouped list, title + date, hover-red
  - `/posts/[slug]/` — PostLayout with reading time, tags, prose styles, "← All posts"
  - 3 sample posts: optimization/research, Munich cycling, wuxia/reading
  - `rss.xml` — fully functional RSS feed

- [x] **Phase 4** — Projects page (Bento Box)
  - Bento grid layout: large (MAMODA, 2-col), tall (EV Optimizer, 2-row), small (ACC ClubHub, This Website)
  - Gradient color backgrounds (images drop-in ready: `public/images/projects/`)
  - Cover-link pattern (no nested `<a>`), "Live ↗" badge for ACC ClubHub
  - Patent badge for EV Optimizer
  - Projects: MAMODA Dashboard, EV Charging Optimizer (PCT WO2025026594), ACC ClubHub, This Website

## Completed Features (continued)

- [x] **Phase 5** — Hobbies page (cycling stats + Strava/ACC links, reading author cards + 微信读书, guitar text; scroll-triggered wheel/book animations)
- [x] **Phase 6** — About page (narrative bio, research section, toolbox grid, contact links)
- [x] **Phase 7** — Dark mode polish (added missing `--radius-*` tokens, `color-scheme` hints, `::selection` highlight, no FOUC confirmed)

## Completed Features (continued)

- [x] **Vercel domain rename** — project renamed from `gen-web` → `root-ligen`; live at `root-ligen.vercel.app`
- [x] **i18n: EN/ZH/DE trilingual routing** — Astro i18n config, `[locale]` dynamic routes, language switcher in Nav, `localeSwitchUrl()` with fallback logic, all page content translated
- [x] **Hobbies horizontal panel layout** — three sections (Cycling/Reading/Guitar) slide horizontally via tab/arrow/swipe navigation; CSS transform-based, no GSAP dependency
- [x] **Literary Characters Carousel** — 4 character cards (郭靖/令狐冲/Sinclair/叶文洁) with quotes, grayscale→color avatar hover, slide animations, touch swipe + keyboard support; embedded in Reading panel on EN/ZH/DE hobbies pages
- [x] **Hobbies decorative assets** — cyclist-simple-line.svg in Cycling panel, music-notes.svg in Guitar panel (grayscale, low opacity)

## Completed Features (continued)

- [x] **Hobbies dark-mode cyclist fix** — `filter: invert(1)` on cyclist-bg so black-stroke SVG shows on dark background
- [x] **View Transitions** — `<ViewTransitions />` added to `BaseLayout.astro` for smooth page-to-page navigation
- [x] **GitHub repo** — published to `GenLI3202/root-gl-web` with MIT licence; all backlog items tracked as issues
- [x] **Intersolar 2026 blog draft** — added a public-safe EMS/LEMS post with image notes
- [x] **Report-style post template** — default blog posts now use a report header, sticky TOC, and wider analysis layout
- [x] **Intersolar 2026 illustration pass** — replaced available image notes with provided figures, left EV session text-only, and cleaned TOC link styling
- [x] **Localized blog i18n** — posts now support EN/ZH routes, translation links, localized report chrome, and Chinese typography
- [x] **Chinese report title tuning** — reduced oversized ZH hero title and switched report headings from serif to sans-serif typography

- [x] **Humanize pass, step 1 (shell + homepage)** — warm paper palette with grain, Caveat hand font for notes, red 李根 name seal (`Seal.astro`), shared `HomePage.astro` for EN/ZH/DE with greeting, live Munich clock (time, weather, what to wear), "Lately" cards (edit `src/data/now.ts`), `SayHello.astro` contact card, nav seal logo + pen underline, footer sign-off

- [x] **Humanize pass, step 1b** — name seal now uses Gen's own brush-written 李根 (traced from a photo, cinnabar stamp texture, `public/images/seal-ligen.svg`); all emoji replaced by pen-drawn `HandIcon` SVGs (`src/components/hand-icons.ts`)
- [x] **Munich clock: weather + outfit** (2026-10-26) — `MunichClock.astro` reads live Munich weather (Open-Meteo, no key, cached 30 min) and follows the time and weather with clothing advice by felt temperature, plus a note for rain, snow, storms or midday sun; it no longer guesses what Gen is doing
- [x] **Lately without guitar** (2026-10-26) — `now.ts` drops the guitar card (its hobby page is still thin); the homepage grid shows the three remaining cards in one row
- [x] **Cycling links and copy** (2026-10-26) — Lately's Riding card links to the cycling hobby page instead of the ACC site; the "28 km/h" line is gone from the cycling lead and the hobbies-overview teaser (now about ACC group rides)
- [x] **English book titles** (2026-10-26) — EN/DE spines and book cards show `titleEn` (hand overrides for all 40 current books); the sync script asks Claude once per new book for its English title and caches it in `reading.json` (optional `ANTHROPIC_API_KEY` secret; without it the Chinese title stays)
- [x] **English titles from Wikidata** (2026-10-26) — the sync looks up new books on Wikidata (written-work item, matching author, English label) instead of calling Claude; no key or paid API; unmatched books keep the Chinese title (`titleEn: null`) until a hand override
- [x] **Demian removed from the shelf** (2026-10-26) — hand-written entry without reading time dropped from `books.ts`; the Sinclair character and portrait stay in `characters.ts` for a future book
- [x] **Content update (Oct 2026)** — research copy now covers the Huawei PhD internship, local EMS, and AIDC campus EMS (home, Lately, About in EN/ZH/DE); club spelled "Across" everywhere with links to across-cc.de; Three-Body cards for Luo Ji, Zhang Beihai, Cheng Xin with sketch avatars and Gen's notes
- [x] **Reading bookshelf + sketch portraits** — `Bookshelf.astro` (spines by category, filters, detail card — later replaced by the reading room, see below; optional reading notes in `src/data/books.ts`, jumps to carousel characters); all seven carousel portraits redrawn in one pen-sketch style via `scripts/sketch-portraits.py`, rules in `docs/illustration-style.md`
- [x] **Hobbies split into sub-pages** — `/hobbies/` index plus `/hobbies/cycling/`, `/hobbies/reading/`, `/hobbies/guitar/` (EN/ZH/DE) built on `HobbyShell.astro`; horizontal tab panels and the character carousel removed; memorable characters now sit inside their book on the shelf
- [x] **Projects page redesign** — `ProjectsPage.astro` built around "Optimization across the energy storage value chain": stage diagram (Plan / Operate / Trade / Hedge) as research questions, sketch covers (`ProjectSketch.astro`), research vs other builds, researcher invitation; data in `src/data/projects.ts`; LEMS added
- [x] **Agent skills collection** — Projects page section listing public SKILL.md repos (html-presentation-deck, paper-study, acc-content-posting-system) with prompts, install commands and copy buttons; data in `src/data/skills.ts`; GridKey added to the Trade stage
- [x] **WeRead reading sync** (2026-10-25) — `scripts/update-reading.mjs` pulls public stats (total hours, reading days, books read/finished, note count, hours per year, hour-of-day) and every public shelf book with at least 3 hours of reading from the WeChat Reading agent API into `src/data/reading.json`; private books and note text are never stored (only highlight/thought counts); re-checks only books opened since the last run (`--full` re-checks all); skips writing when nothing changed; `npm run update:reading`
- [x] **Daily reading Action** (2026-10-25) — `.github/workflows/reading-update.yml` runs the script at 04:17 UTC and on manual dispatch (`full` checkbox), commits `reading.json` if changed so Vercel redeploys; needs repo secret `WEREAD_API_KEY`; runs only once on the default branch
- [x] **Reading library merge** (2026-10-25) — `src/data/library.ts` merges hand-written books (`books.ts`, linked by `wereadId`) with synced books; `WEREAD_OVERRIDES` (title, English title, category, hidden), `CATEGORY_RULES` map WeRead categories to the five bookcases, red ribbon for books read in the last 30 days
- [x] **Reading room** (2026-10-25) — `ReadingRoom.astro` (+ `BookcaseSketch.astro`, `BookDialog.astro`) replaces the bookshelf: level 1 one bookcase per category, level 2 camera zoom into the picked bookcase with spines (thickness = hours read), level 3 modal dialog per book with reading facts and hand-written content; seeded hand-drawn SVG helpers in `src/utils/sketch.ts`
- [x] **Reading stats** (2026-10-25) — `ReadingStats.astro`: headline numbers plus pen-drawn hours-per-year and time-of-day charts, hover/focus tooltips and a table view for each
- [x] **2.5D new-Chinese study** (2026-10-25) — `StudyScene.astro`, `StudyBookcase.astro`, `Box3d.astro`: CSS 3D room (one vanishing point) with five rosewood bookcases, moon window, ink scroll, tea table; camera dolly to the picked case; night study in dark mode; simplified layout under 560px
- [x] **Design-board review of Reading page** (2026-10-25) — average score 27.2 → 31.3 / 50: bookcase buttons sized to their case, focus ring on the wall (3:1), close-up width matches its case and pans sideways under 760px so it never outgrows the room, spine hours in `--fg`, one tab stop per chart with arrow-key navigation
- [x] **Xieyi study redesign** (2026-10-25) — from the visual designer's mockup, in a freehand ink style: `StudyHeader.astro` (brush-script 书房, seal, Su Shi quote, ink mountains; moonlit water town at night), timber-framed room with moon gate onto a bamboo-and-Taihu-rock garden, lattice sunlight, tea table, desk, lantern; lit walnut bookcases with category line icons; flow hint 选择书架 → 镜头推进 → 查看书籍 → 打开详情
- [x] **Themed close-ups and book card** (2026-10-25) — `ShelfCloseup.astro` + `ShelfDecor.astro`: lit walnut shelves, ivory spines, ink-drawn objects per category, plaque with icon; `BookDialog.astro` as a detail card with a generated cover, reading facts and a red WeRead button; indigo night palette in dark mode
- [x] **Reading page header and phone room** (2026-10-25) — the study header is the page heading (`HobbyShell` header is optional, dropped on Reading; WeRead link moved to the stats sync note); `book.svg` replaced by an ink-line `study.svg` on the hobbies overview; phone room 534 → 421 px with a higher eye, front cabinets moved back and a one-line flow hint
- [x] **Time-of-day chart in Munich time** (2026-10-25) — WeRead only gives an all-time Beijing-time hour distribution; the script shifts it to Munich time (`Europe/Berlin`): 6 h back in summer time, 7 h in winter time, weighted by the share of the year on summer time; the chart is an approximation and the hours-per-year chart stays on Beijing days
- [x] **Maintenance guide: Reading section** (2026-10-25) — `MAINTENANCE.md` documents the sync, `WEREAD_API_KEY` setup, local run, `--full`, the 3-hour rule, public vs never-published data, `WEREAD_OVERRIDES`, and attaching notes via `books.ts`

- [x] **Cycling page from Strava** — daily GitHub Action (`cycling-update.yml`, `scripts/update-cycling.mjs`) writes per-ride totals to `src/data/cycling.json` and privacy-trimmed route tracks to `public/data/cycling-routes.json`; page opens with a one-sentence odometer, a Leaflet/OpenStreetMap route map with handwritten labels and year filter, and postcards for remembered rides (`src/data/cycling-highlights.ts`); year-over-year line, riding-day calendar, ride-length bars and a table sit in a folded "For the number nerds" block; OAuth helper `npm run authorize:strava`; setup and route privacy in `docs/strava-sync.md`. First stats snapshot was loaded from the Strava connector and is replaced by the first workflow run; routes appear after that run
- [x] **Training room behind the cycling page** (2026-11-03) — `TrainingDoor.astro`: an unlabeled pen-drawn dumbbell in the cycling header's top-right corner (new `corner` slot in `HobbyShell`), visible on hover/focus only, opens with a red → lime sweep. `/training/` (`TrainingLayout.astro`, `TrainingSessionCard.astro`, `src/data/training-sessions.ts`) lists the planner's nine strength themes with duration, difficulty, focus and equipment tags; today's 地板唤醒 links to `/training/aa-light/`, the rest are greyed out. Standalone pages with `noindex`, filtered from the sitemap, palette as `--train-*` tokens. The follow-along app is built in the scientific-training repo (`docs/app/follow/aa-light.html`) and copied verbatim into `src/training/`; it keeps its own inline colors as a vendored page
- [x] **All nine training sessions live** (2026-11-04) — every theme card now links to its follow-along page through one dynamic route, `src/pages/training/[session].astro`, which picks `src/training/<slug>.html` by the card's `href`. The nine pages are generated in the scientific-training repo (`python3 docs/app/follow/build.py --site <gen-web>/src/training`) from its strength templates, so sets, reps and tempo follow the planner; copy them over the same way after any change there
- [x] **Site URL fixed** (2026-11-04) — `astro.config.mjs` `site` was `https://genli.dev`, a domain that serves someone else's blog, so every canonical link, `og:image` and sitemap `<loc>` pointed there. It is now `https://root-ligen.vercel.app`, the live URL; change it again if a custom domain is ever attached
- [x] **Cycling distance corrected** (2026-11-04) — the hobbies card said ≈ 4 800 km a year, then briefly ≈ 6 700 km (that was only the last 12 months). It now says ≈ 5 100 km, the yearly average the owner gave; Strava shows ≈ 3 960 km for 2024 (recorded from March), ≈ 5 080 km for 2025 and ≈ 6 470 km for 2026 up to 2026-11-04
- [x] **Training room in English, voiced by Gen** (2026-11-17) — the room picker, session cards and all nine follow-along pages switch between Chinese and English with one sticker button (`TrainingLangSwitch.astro` in the room, the app's own button on each page; text via `Bi.astro`). The choice lives on `<html data-train-lang>` and in `localStorage["training-lang"]`; a first visit follows the cycling page's locale (`/zh/` → Chinese, else English). The apps are rebuilt from scientific-training with `build.py --site src/training --voice public/training/voice`, carry both languages and switch live; their spoken cues are sprites rendered in Gen's cloned voice (Qwen3-TTS via the voice-dub skill), `public/training/voice/cues-{zh,en}.{mp3,json}`
- [x] **Poster drawings on the paper** (2026-11-17) — pieces of the "在模型与山野之间" poster laid large and pale on the page's paper by `PaperSketch.astro`, drawn in the study room's ink style in `src/utils/paper-art.ts`: Cycling gets Gen's burgundy Lapierre beside the distance line (the poster's own pen-and-colour drawing, keyed to a transparent `public/images/sketches/bike.webp`, swept in with the scroll) and a rider on a red road toward the mountains; Reading a stack of books; Guitar the guitar. In the margin on wide screens, running off the edge, with red hand-written labels for places; a full-bleed band below 1200 px. Stroke drawings draw with the scroll (`src/utils/scroll-sketch.ts`): under a third when first seen, never un-drawn; reduced motion, no JS and print show them finished. `main` now clips overflow. Rules in `docs/illustration-style.md`
- [x] **Two cities on the home page** (2026-11-17) — the hero carries Luoyang's White Horse Temple on the right beside the intro (captioned as home town) and Munich's Frauenkirche lower on the left beside the Munich clock. The temple is drawn from Wikimedia Commons photos of the real gate: three blocks under stepped hip-and-gable roofs with curled ridge ends, the 白馬寺 plaque written in, and a saddled Song stone horse on its plinth in front. Its offset is set so the caption clears the header in Chinese, the shortest intro
- [x] **Home intro rewritten around beauty** (2026-11-18) — the hero no longer opens with titles (PhD at TUM, intern at Huawei). It has a one-line motto (`.hero-motto`, italic) and three paragraphs in `HomePage.astro` (`intro` is now a list): moved by beauty, maths and modelling as an aesthetic that leads to nature, renewable energy and AI agents, then cycling, books and a rusty guitar. EN and ZH texts are Gen's own; DE is translated from them. Meta description, About page, RSS and the `index.tagline` strings still use the old titles
- [x] **Training pages: full screen and a 45° view** (2026-11-25) — the follow-along stage has a 全屏 / Full screen button at its bottom-right (key F, Esc or the button to leave). In full screen the stage fills the screen with both views (side by side, stacked on an upright phone) and one dock under it: exercise name, the next exercise in small print with the progress line, the transport buttons and the sound / mistakes / critters switches; the rep countdown, phase and timer stay on the stage; tapping the stage pauses. Browsers without element full screen (iPhone Safari) get the same layout pinned over the page. The side view is replaced everywhere by a 45° view from the front-right above (the (1, 1, 1) direction): an exercise mat for the floor, boxes and benches drawn in 3D and hiding the foot behind them, hop marks and arrows for all four directions. Built in scientific-training and copied in with `build.py --site src/training --voice public/training/voice`
- [x] **Four focused training sessions** (2026-11-25) — a second section in the training room, 专项 · 4: 肩袖护航 (shoulders), 三面核心 (core in three planes), 挺背回正 (back for the riding position), 稳髋护膝 (hips and knee tracking), outside the weekly plan (`FOCUS_SESSIONS` in `src/data/training-sessions.ts`, cards list their moves). Exercise choice and doses come from Doyle ch. 7–11 and the EMG notes in scientific-training (`knowledge/app/10-exercise-cues.md`, "Focused sessions"); eight new animated moves (prone cobra, prone T raise, scaption, push-up plus, curl-up, clamshell, side-lying leg raise, single-leg bridge) with their names recorded in Gen's voice. Side-lying moves turn to face the 45° camera, and the pages revalidate the voice files on every load. Pages built with `build.py --site src/training --voice public/training/voice`
- [x] **Training pages: pause holds the voice** (2026-12-01) — pausing a follow-along session used to stop only the picture; the spoken line carried on, and skipping while paused spoke the next one. The pause now suspends the audio clock, so a line stops mid-word and carries on from there, a line asked for during the pause waits for the play button, and sound effects stay quiet. Fixed in scientific-training (`docs/app/follow/src/shell.html`) and rebuilt
- [x] **Training room on the home page** (2026-12-01) — a fifth tag in the hero, 训练室 / Training room / Trainingsraum with a pen-drawn dumbbell (`dumbbell` in `hand-icons.ts`), opens `/training/`; the room's back link returns to that locale's home page (回到首页) instead of the cycling page
- [x] **Basketball and bouldering sessions** (2026-12-01) — four sessions outside the weekly plan (`SPORT_SESSIONS` in `src/data/training-sessions.ts`): 落地刹车 (knees, ankles, landing) and 横移变向 (side-to-side strength, groin, hamstrings) for basketball, 推拉平衡 (antagonist pushing, shoulder care, forearm extensors) and 身体张力 (trunk tension, posterior chain) for bouldering. Eleven new animated moves with their names recorded in Gen's voice: single-leg calf raise, wall sit, skater hop, lateral lunge, Copenhagen plank, single-leg deadlift, overhead press, prone Y raise, reverse wrist curl, hollow hold, dead bug. Each page lists its sources (Crossref-checked) and says where a piece of advice is practical judgment; no finger or hang work, there is no bar at home. Built in scientific-training (`HOOP_*` and `ROCK_*` templates) and copied in with `build.py --site src/training --voice public/training/voice`
- [x] **Training room picker** (2026-12-01) — the room has 17 sessions, so it opens with one row of choices (`TrainingPicker.astro`): 全部 / 骑行 / 篮球 / 抱石 / 按部位, the last one opening a second row (肩臂, 核心, 背, 髋臀, 腿, 全身). One choice at a time; the matching cards move into one grid, sessions written for the chosen sport first and borrowed ones marked 也适合 (e.g. 弹簧腿 under basketball, 肩袖护航 under bouldering). Every session carries `sports` and `areas` in the data file. The choice is kept in the URL hash and comes back from a follow-along page; without JavaScript the page lists four sections (cycling plan, basketball, bouldering, by area). Copy and interaction reviewed with Gemini: its advice to drop the "≤ 20 min" and "no dumbbells" switches and to fold the areas behind one chip was taken
- [x] **Snow school for the days after the first** (2026-12-27) — the notice board holds two routes (`src/data/snow/routes.ts`, `SnowRoutes.astro`): the first day, and what to work on once the edges change (each turn again, the caught edge and the flats, linking, shape, either foot in front, ice, steeper), opened by learning progress. The toe turn gains the commonest fault, reaching for the snow from the waist, with its cure; the switch lesson weighs riding both ways against settling on one foot. The game's closing card counts heel and toe edge, the longest row of turns and the foot in front (`src/snowgame/sim/tally.ts`). A new lesson opens the turning part, the straight run with both feet in (`glide`: let the nose drop, flat and centred, tall and low, look and stop; the faults are a board that drifts while flat, and hiding on the back foot), because every edge change passes through a flat board; the one-foot straight run now says so too. **Two things were written by hand into `public/training/runtime/snow-af103d93f8.js`: port `turn_toe.waist` and the whole `glide` scene (`SCENES` and `CURES`) to the engine repo before the next bundle, or they are lost. The rider on the run has no `glide` pose yet and borrows `flats` (`src/data/snow/run.ts`); regenerate it once the engine has the scene.**
- [x] **Gen's own two guitars in the valley** (2026-12-28) — modelled from photos: the Crafter dreadnought (grey-green burst, abalone rosette, cream pickup, palm on the pickguard) leans on the pavilion's post, and the PRS SE Swamp Ash Special (charcoal ash, maple neck with the birds, H-S-H, tremolo) hangs on the study's west wall in place of the plain ones. `node tools/models/guitars/hang.mjs` draws both and swaps them into `world-near`, `world-near-lite`, `world-cabin` and `world-cabin-lite`; everything else in the packs stays as it was. In `world-near-lite` the pavilion is one rough skin, so its guitar only takes the new colours. The packs' own sources (`pavilion-guitar.mjs`, `cabin-room.mjs`) still draw the old guitars: after a rebuild of these packs run `hang.mjs` again

## Remaining Work

- [ ] **Humanize pass, step 2** — carry the new style into About, Projects, Hobbies, and Posts pages
- [ ] **Reading notes** — write notes for 毛泽东传, 邓小平时代, 置身事内 together with Gen (hand-written entries in `src/data/books.ts`)
- [ ] **WEREAD_API_KEY secret** — add it in GitHub → Settings → Secrets and variables → Actions, then run the Action once with `full` ticked
- [ ] **Posters** — add poster content

- [ ] **Lighthouse / performance audit** — run after content stabilises

## Backlog (confirmed, non-urgent)

| Feature | Notes |
|---------|-------|
| Posts: filter by tag | Client-side JS, data attributes on `<li>` elements |
| Posts: sort by name or date | Toggle button, same client-side approach |
| Project screenshots | Drop PNGs in `public/images/projects/<id>.png` |
| OG images | Dynamic Satori generation |
| ~~View Transitions~~ | ~~`<ViewTransitions />` for page-to-page animation~~ — ✅ Done |
| **Hobbies GSAP immersive upgrade** | Full scroll-driven transitions (bike suction, CSS 3D book) — spec in `docs/hobbies-immersive-spec.md`, update plan in `docs/hobbies-update-plan.md`. Assets ready. ~20h remaining. |
| **Post comments** | Comment section at the end of each blog post. Options: Giscus (GitHub Discussions, no backend), Cusdis (lightweight, self-hostable), or custom. Giscus preferred — zero infra, fits dev audience. |

## Architecture Decisions

| Decision | Rationale | Date |
|----------|-----------|------|
| `frontend-web` archetype | Static site, component-based Astro | 2026-03-21 |
| Black & white + `#E63946` accent | Minimalist academic/magazine feel; progressive disclosure | 2026-03-21 |
| CSS Custom Properties as design tokens | Single source of truth; Tailwind for utilities only | 2026-03-21 |
| i18n deferred to Phase 9 | Avoid 404s from missing `/zh/`, `/de/` routes; ship MVP first | 2026-03-21 |
| Playfair Display + Inter | Serif headings for character; Inter for international readability | 2026-03-21 |
| Bento Box for Projects | Projects are not a time-series list; visual grid suits diverse project types | 2026-03-21 |
| Cover-link pattern (no nested `<a>`) | Avoids invalid HTML and browser rendering inconsistencies | 2026-03-21 |

## Architecture Decisions (continued)

| Decision | Rationale | Date |
|----------|-----------|------|
| `prefixDefaultLocale: false` for i18n | EN stays at `/`, ZH/DE get `/zh/`, `/de/` prefix — cleaner URLs for primary audience | 2026-03-21 |
| Long content in page frontmatter (not JSON) | Bio paragraphs contain HTML links and are too long for JSON; locale-keyed objects in `.astro` frontmatter | 2026-03-21 |
| Hobbies horizontal panels via CSS transform (not GSAP) | Delivers the panel-switching UX without a 25KB dependency; GSAP upgrade deferred to immersive spec | 2026-03-22 |
| Notebook look: warm paper, ink, red pen | Humanize the site; red accent doubles as cycling red and correction pen | 2026-10-25 |
| WeRead data synced into a committed JSON by a daily GitHub Action | Keeps the build static: no runtime API calls, no client-side requests, and the API key stays in CI secrets; the commit triggers the Vercel redeploy | 2026-10-25 |
| Reading room with zoom + dialog | Progressive disclosure: bookcases first, spines after zooming in, full book details only on demand | 2026-10-25 |
| Hour-of-day chart converted to Munich time | WeRead only offers an all-time Beijing-time aggregate; shown in Gen's local time with a blended DST shift (approximate) | 2026-10-25 |
| `CharacterCarousel` as a standalone Astro component | Shared between EN and ZH/DE hobbies pages; quotes are language-native, no translation needed | 2026-03-22 |

## Known Issues / Tech Debt

- esbuild parses typographic quotes (`"` U+201C) as string terminators in TS frontmatter — use `「」` or `''` instead
