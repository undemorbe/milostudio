# Milo Visual Lab — avant-garde fork

An experimental version of the Milo Visual Lab site, built to sell three things and nothing else:

1. **Redesign** of an existing website.
2. **Development from scratch** of a new one.
3. **Apps**: Swift for iPhone, Kotlin for Android, or Flutter for both.

The studio's own series is the proof: every episode is one public redesign. The home page goes offer → the three products → four redesign examples → the series (flip an episode before/after) → one team from design to code → process → FAQ → brief. Every section answers one question a buyer has.

Real public-domain paintings hang on its walls with museum labels, each with one job: Stella's bridge is the painting you can "redesign" with the cursor, Malevich's *Black Square* is the zero a build starts from, Lissitzky's Proun cube is drawn flat and then built in CSS 3D next to it. The studio's own pictures are 3D: a Brooklyn Bridge that builds itself in the hero, a web page that rises into a city block as you scroll.

## Where the words live

| File | What |
| --- | --- |
| `src/data/offer.ts` | The three products, capabilities, process, FAQ. Prices and durations are deliberately absent. |
| `src/data/examples.ts` | Redesign examples at `/work/<slug>`: what we saw and where, what changed, decisions, how we'd build it. |
| `src/data/series.ts` | The series: name (placeholder, change it here), format, casting copy, disclosure. |
| `src/data/cases.ts` | Episodes (one case = one episode): before/after mockups, what changed. |
| `src/lib/validation/brief.ts` | Brief options: redesign / build / app / not sure, plus the "feature us in the series" opt-in. |
| `src/i18n/locales/en.ts` | English interface text: menus, headings, form, errors, page titles. |
| `src/i18n/locales/{ru,uk,fr,de,it}.ts` | The translations: the interface and everything from the files above. |

Business promises written into the copy that the owner should confirm: fixed price and scope in writing before work starts; the client owns code, files, domain and accounts; CMS editing by the client; work with businesses outside NYC; native (Swift, Kotlin) and Flutter development; testing on real, older phones; releasing apps under the client's own store accounts.

## Languages

English keeps the plain addresses; Russian, Ukrainian, French, German and Italian live under `/ru`, `/uk`, `/fr`, `/de` and `/it`.

- **First visit:** an English page checks the browser's language list and opens the matching version (`src/i18n/detect-script.ts`). It runs in the browser because the pages are static files. Other languages see English.
- **The visitor's pick wins:** a choice in the header or footer is remembered and beats the system language. A shared `/ru` link always opens in Russian.
- **Search engines** get `hreflang` links on every page and in the sitemap.

When you change English copy, change it in all five translation files too. TypeScript catches a missing key, `tests/unit/i18n.test.ts` checks structure and typography, and nothing catches a translation that has gone out of date.

To add a language, extend `src/i18n/config.ts`, add a file in `src/i18n/locales/` and register it in `src/i18n/site.ts`.

Not translated: brand names, the interface drawn inside the mockups, the share image, and the Telegram message with a brief.

## Redesign examples

Four unsolicited concepts for real brands: Arngren.net and Kalustyan's (websites), Peter Pan Bus and The New York Public Library (apps). The rules they follow:

- Every page says that the brand did not commission or approve the concept, and what in it is sample content.
- Observations are facts seen at the linked source on the stated date. Check them again before you promote a page; sites change.
- "Before" is a schematic drawn in code. No logos, photos or screenshots of the brands are used.
- If a brand objects, delete its entry in `src/data/examples.ts` and its text in each `src/i18n/locales` file: its page, card and links go with it.

An example is an entry in `src/data/examples.ts`, its text in each translation, and two mockups in `src/components/case/mockups/` (each drawn wide, 1200×893, and compact, 400×500) registered in `components/case/CaseVisual.tsx`.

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
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | `/api/brief` sends the brief to Telegram, each in its own topic. Without them, dev mode logs the brief instead. |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | `/api/vote` storage. In dev, votes fall back to a local file in `avant/.data/`. |
| `MILO_ALLOW_FILE_VOTES` | Set to `1` to allow the file vote store in production builds. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs and metadata. |

## Deploy to Cloudflare

The domain serves this version from its root. `scripts/build-cloudflare.sh` exports the pages to `avant/out`, and `worker/index.ts` handles what static files can't: `/api/brief` and redirects for campaign spellings like `/ACTIVE_JOBS`. `wrangler.jsonc` in the repo root ties them together. Pages are served without running the Worker.

In the Cloudflare dashboard, create a Worker from the GitHub repository and set:

| Setting | Value |
| --- | --- |
| Project name | `milo` (must match `name` in `wrangler.jsonc`) |
| Root directory | the repo root |
| Build command | `./scripts/build-cloudflare.sh` |
| Deploy command | `npx wrangler@4 deploy` |
| Build variable `NEXT_PUBLIC_SITE_URL` | the site's address, `https://` included. The build stops without it. |

Then, under the Worker's own Settings > Variables and Secrets (not the build variables), add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` with the type Secret. Until both exist the form shows an error instead of pretending the brief was sent.

After changing the domain, update `NEXT_PUBLIC_SITE_URL` and rebuild: canonical links, the sitemap and share images contain it.

The chat is a supergroup with Topics turned on, and the bot is an admin with the "Manage topics" right: each brief opens a topic named after the business. Without that right the brief still arrives, in the main chat.

Voting is off the site for now. The code stays (`components/case/Ballot`, `/api/vote`, `lib/votes`), but no page uses it; to bring it back, connect the storage, serve `/api/vote` from the Worker and put `<Ballot>` on the episode page.

To try it locally, from the repo root:

```bash
NEXT_PUBLIC_SITE_URL=https://example.com ./scripts/build-cloudflare.sh
npx wrangler@4 dev
```

## Search engines

- Titles, descriptions and keywords: `ui.meta` and each page's `metaTitle` / `metaDescription` in `src/i18n/locales/`. Titles say what the studio does first and end with its name.
- Structured data: `src/lib/seo.ts`. The studio and its three services are on every page, the site itself on the home page, breadcrumbs on inner pages, a `CreativeWork` on every example. Only facts the page states: no prices, ratings or phone numbers until they exist.
- No `FAQPage` markup: Google stopped showing FAQ results in May 2026.
- The GitHub Pages copies are `noindex` (`SITE_NOINDEX=1` in `scripts/build-pages.sh`). The Cloudflare build must not set that variable.

Ownership in Google Search Console, Bing Webmaster Tools and Yandex Webmaster is proven with a DNS record, so there are no verification tags in the code. Submit `/sitemap.xml` in each. `www` has to redirect to the bare domain with a Cloudflare Redirect Rule: pages are served without the Worker, so code here can't do it.

## Paintings

Images are self-hosted in `public/art/` (Wikimedia Commons files, 1920 px max). To download them again:

```bash
npm --prefix avant run art:fetch            # skips files that exist
npm --prefix avant run art:fetch -- --force # re-downloads everything
```

Catalogue data lives in `src/data/art.ts`. `tests/unit/art.test.ts` checks every entry is public domain both ways (author died 70+ years ago, and the work is older than 95 years for the US), that the Commons hash path matches the file name and that each image is on disk.

| Fig. | Work | Where it hangs |
| --- | --- | --- |
| 1 | Joseph Stella, *Brooklyn Bridge*, 1919–20, Yale | Home, the "redesign" canvas under the hero |
| 2 | Kazimir Malevich, *Black Square*, 1915, Tretyakov Gallery | "From scratch" offer, archive door |
| 3 | Malevich, *Boy with a Knapsack*, 1915, MoMA | Studio page: Milo's "portrait" |
| 4 | El Lissitzky, *Proun 99*, c. 1923–25, Yale | Under "Designed. Then built.", with the CSS cube |
| 5 | Lyubov Popova, *Painterly Architectonic*, 1918, Dallas Museum of Art | Brief page |

## Pre-rendered 3D

The pictures are path-traced offline and shipped as video and WebP, so the site runs no 3D engine. `src/data/renders.ts` lists the files; `tests/unit/renders.test.ts` checks that they exist and stay light.

| Scene | Where | How it plays |
| --- | --- | --- |
| `bridge-intro`, `bridge` | Hero | Builds itself once, then loops |
| `camera` | The series | Loop |
| `block` | "Designed. Then built." | Frames driven by the scrollbar |
| `solid-1` to `solid-4` | Process steps | Loops |
| `links` | Closing section | Loop |
| `spices` | Kalustyan's example | Still |
| `fatbike` | Arngren example | Still |

`components/film/Film` plays loops only while they are on screen; `components/film/ScrubSequence` pins a section and draws the frame for the scroll position. Under `prefers-reduced-motion`, with Save-Data, or when autoplay is refused, both show a still.

To change a scene, edit `scripts/render/scenes.js` (camera, animation) or `scripts/render/scenes/*.glsl` (shapes, materials), then:

```bash
node avant/scripts/render/server.mjs   # http://localhost:3300
# open http://localhost:3300/?scene=bridge&spp=48&scale=1&all  (needs WebGL2; about 10 s per hero frame on an M4)
avant/scripts/render/encode.sh bridge  # frames in avant/.render -> files in avant/public/3d (needs ffmpeg and cwebp)
```

Rendering resumes where it stopped: frames that exist are skipped. Delete a scene's folder in `avant/.render` to render it again.

## Art direction

**Palette, taken from Milo himself:**

| Name | Hex | From |
| --- | --- | --- |
| Beanie gesso | `#EEE7D7` | cream knit beanie (the paper) |
| Klein tag | `#1F2BFF` | cobalt bag tag (the studio's color) |
| Sweater viridian | `#08664A` | green wool sweater |
| Black square | `#0C0C0D` | Malevich, 1915 |
| Wedge red | `#FF3B12` | anything you can press |

**Type:** Jost for posters (800, set tight) and text: drawn after Futura, 1927, the geometry of the period the paintings come from. Newsreader italic for wall-label captions.

**Signature:** the plane tilted at −12°. It shows up in buttons, the active nav mark, the phone mockup and the palette.

## What is different from the main site

- **No Three.js, no Tailwind.** Hand-written CSS Modules, container-query units (`cqi`) to set poster lockups that fill their column exactly.
- **The "redesign" painting.** A raw WebGL1 shader: the cursor trail cuts Stella's *Brooklyn Bridge* into a tilted grid of planes and recolors each one in the studio palette. Drifts on its own when idle, settles under reduced motion, falls back to the plain painting without WebGL.
- **Scroll-driven animation** (`animation-timeline: view()`) behind `@supports`; JS listens to scroll only for the pinned 3D sequence.
- **Duotone paintings** through an SVG filter (carbon → Klein → gesso) that lifts on hover.
- **Masthead in `mix-blend-mode: difference`** so it reads on gesso, carbon and Klein sections alike.
- **Micro 3D, no libraries:** offer visuals lean toward the cursor with a moving glare and layered depth (`components/motion/Tilt`); episodes flip in 3D from before to after (`components/series/EpisodeFlip`, turns once by itself on first view); Lissitzky's cube as six CSS planes (`components/motion/Cube`); buttons sit on a hard shadow and press into the page; FAQ answers open with animated height (`::details-content`). Every piece is off for touch (tilt) or for `prefers-reduced-motion`.
- **A "now showing" ribbon** for the current episode, tilted across the page and clipped so it never widens it.
- **A brief that is hard to lose.** Answers are kept as a draft in this browser until the brief is sent (`src/lib/brief-draft.ts`); the site question adapts to the project type; if the inbox can't take the brief, it can be copied as text.
- **Pages:** home (offer + examples + series), a page per redesign example, Episode 01 (before/after slider + casting for the next episode), brief (project type + series opt-in), Studio (statement, why the avant-garde, palette), 0,10 (the archive lock inside *Black Square*, linked from the footer), 404 "Wrong block."

The repo root `tsconfig.json` and `eslint.config.mjs` exclude `avant/`, so the fork is type-checked and linted only by its own configs.
