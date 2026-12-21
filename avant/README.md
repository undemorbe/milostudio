# Milo Visual Lab — avant-garde fork

An experimental version of the Milo Visual Lab site, built to sell two things and nothing else:

1. **Redesign** of an existing website.
2. **Development from scratch** of a new one.

The studio's own series is the proof: every episode is one public redesign. The home page goes offer → the two products → the series (flip an episode before/after) → one team from design to code → process → FAQ → brief. Every section answers one question a buyer has.

Real public-domain paintings hang on its walls with museum labels, each with one job: Stella's bridge is the hero you can "redesign" with the cursor, Malevich's *Black Square* is the zero a build starts from, Lissitzky's Proun cube is drawn flat and then built in CSS 3D next to it.

## Where the words live

| File | What |
| --- | --- |
| `src/data/offer.ts` | The two products, capabilities, process, FAQ. Prices and durations are deliberately absent. |
| `src/data/series.ts` | The series: name (placeholder, change it here), format, casting copy, disclosure. |
| `src/data/cases.ts` | Episodes (one case = one episode): before/after mockups, what changed, vote. |
| `src/lib/validation/brief.ts` | Brief options: redesign / build / not sure, plus the "feature us in the series" opt-in. |

Business promises written into the copy that the owner should confirm: fixed price and scope in writing before work starts; the client owns code, files, domain and accounts; CMS editing by the client; work with businesses outside NYC.

## Run it

The fork has no `node_modules` of its own: it resolves packages from the parent project (`turbopack.root` points one level up).

```bash
npm install                  # once, in the repo root
npm --prefix avant run dev   # http://localhost:3200
```

Checks, from the repo root:

```bash
npm --prefix avant run typecheck
npm --prefix avant run lint
npm --prefix avant test
```

### Environment

API routes are copied from the main site and read the same variables. Next.js loads env files from the app directory, so copy what you need into `avant/.env.local` (git-ignored):

| Variable | Used by |
| --- | --- |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | `/api/brief` sends the brief to Telegram. Without them, dev mode logs the brief instead. |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | `/api/vote` storage. In dev, votes fall back to a local file in `avant/.data/`. |
| `MILO_ALLOW_FILE_VOTES` | Set to `1` to allow the file vote store in production builds. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs and metadata. |

## Paintings

Images are self-hosted in `public/art/` (Wikimedia Commons files, 1920 px max). To download them again:

```bash
npm --prefix avant run art:fetch            # skips files that exist
npm --prefix avant run art:fetch -- --force # re-downloads everything
```

Catalogue data lives in `src/data/art.ts`. `tests/unit/art.test.ts` checks every entry is public domain both ways (author died 70+ years ago, and the work is older than 95 years for the US), that the Commons hash path matches the file name and that each image is on disk.

| Fig. | Work | Where it hangs |
| --- | --- | --- |
| 1 | Joseph Stella, *Brooklyn Bridge*, 1919–20, Yale | Home hero, the "redesign" canvas |
| 2 | Kazimir Malevich, *Black Square*, 1915, Tretyakov Gallery | "From scratch" offer, archive door |
| 3 | Malevich, *Boy with a Knapsack*, 1915, MoMA | Studio page: Milo's "portrait" |
| 4 | El Lissitzky, *Proun 99*, c. 1923–25, Yale | "Designed. Then built." with the CSS cube |
| 5 | Lyubov Popova, *Painterly Architectonic*, 1918, Dallas Museum of Art | Brief page |

## Art direction

**Palette, taken from Milo himself:**

| Name | Hex | From |
| --- | --- | --- |
| Beanie gesso | `#EEE7D7` | cream knit beanie (the paper) |
| Klein tag | `#1F2BFF` | cobalt bag tag (the studio's color) |
| Sweater viridian | `#08664A` | green wool sweater |
| Black square | `#0C0C0D` | Malevich, 1915 |
| Wedge red | `#FF3B12` | anything you can press |

**Type:** Anybody (variable width 50–150, poster lockups), Jost (geometric text face, a nod to Futura), Newsreader italic (wall-label captions).

**Signature:** the plane tilted at −12°. It shows up in buttons, the active nav mark, the phone mockup and the palette.

## What is different from the main site

- **No Three.js, no Tailwind.** Hand-written CSS Modules, container-query units (`cqi`) to set poster lockups that fill their column exactly.
- **"Redesign" hero.** A raw WebGL1 shader: the cursor trail cuts Stella's *Brooklyn Bridge* into a tilted grid of planes and recolors each one in the studio palette. Drifts on its own when idle, settles under reduced motion, falls back to the plain painting without WebGL.
- **Scroll-driven animation** (`animation-timeline: view()`) behind `@supports`; no JS scroll listeners.
- **Duotone paintings** through an SVG filter (carbon → Klein → gesso) that lifts on hover.
- **Masthead in `mix-blend-mode: difference`** so it reads on gesso, carbon and Klein sections alike.
- **Micro 3D, no libraries:** offer visuals lean toward the cursor with a moving glare and layered depth (`components/motion/Tilt`); episodes flip in 3D from before to after (`components/series/EpisodeFlip`, turns once by itself on first view); Lissitzky's cube as six CSS planes (`components/motion/Cube`); process glyphs turn over as they scroll in; buttons sit on a hard shadow and press into the page; FAQ answers open with animated height (`::details-content`). Every piece is off for touch (tilt) or for `prefers-reduced-motion`.
- **A "now showing" ribbon** for the current episode, tilted across the page and clipped so it never widens it.
- **Pages:** home (offer + series), Episode 01 (before/after slider + vote + casting for the next episode), brief (project type + series opt-in), Studio (statement, why the avant-garde, palette), 0,10 (the archive lock inside *Black Square*, linked from the footer), 404 "Wrong block."

The repo root `tsconfig.json` and `eslint.config.mjs` exclude `avant/`, so the fork is type-checked and linted only by its own configs.
