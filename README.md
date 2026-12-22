# Milo Visual Lab

The website of a small Brooklyn studio that redesigns websites, builds new ones from scratch and makes apps.

**Live demo:** <https://undemorbe.github.io/milostudio/>

> **Source-available, not open source.** You may read and run this code to learn from it.
> Production use, commercial use, redistribution and AI training are **not allowed**.
> Read the [license](LICENSE) before doing anything else with it.

## What is in here

The repository holds two versions of the same site.

| Version | Folder | Style | On the demo |
| --- | --- | --- | --- |
| Avant-garde | [`avant/`](avant/) | Public-domain paintings, pre-rendered 3D, hand-written CSS | [`/v1`](https://undemorbe.github.io/milostudio/v1/) |
| Standard | [`src/`](src/) | Real-time 3D diorama of a winter Brooklyn | [`/v2`](https://undemorbe.github.io/milostudio/v2/) |

The demo is a static export, so its forms do not send anything.

Other folders:

| Folder | What |
| --- | --- |
| `scripts/` | Build scripts for GitHub Pages and Cloudflare |
| `supabase/` | Database schema for voting |
| `tests/` | Unit and end-to-end tests of the standard version |
| `deprecated/` | Art directions that were not chosen |

## Stack

Next.js, React and TypeScript. The standard version adds Three.js (React Three Fiber) and Tailwind CSS; the avant-garde version uses CSS Modules and no 3D engine. Zod validates input, Vitest and Playwright test it.

## Run it locally (for study)

Needs Node.js 22.18 or newer.

```bash
npm install
npm run dev                  # standard version, http://localhost:3000
npm --prefix avant run dev   # avant-garde version, http://localhost:3200
```

Checks:

```bash
npm run typecheck && npm run lint && npm test
npm --prefix avant run typecheck && npm --prefix avant run lint && npm --prefix avant test
```

Environment variables, deployment and art direction are described in [`avant/README.md`](avant/README.md).

## License

[Milo Visual Lab Educational Source License 1.0](LICENSE). Copyright (c) 2026 Boris Stankov. All rights reserved.

| | |
| --- | --- |
| Read, run locally and modify privately to learn | Allowed |
| Use in non-commercial classes, quote short excerpts with credit | Allowed |
| Use in production, on any website, app or service | Not allowed |
| Any commercial use, including client work | Not allowed |
| Copy, redistribute or sell, changed or not | Not allowed |
| Train, fine-tune or evaluate AI models, or scrape for datasets | Not allowed |

Milo Visual Lab itself runs this code in production; the restrictions apply to everyone else.
For any other use, [open an issue](https://github.com/undemorbe/milostudio/issues) and ask first.

The paintings are in the public domain, and dependencies and fonts keep their own licenses. Redesigns of other businesses shown on the site are unsolicited concepts: those brands did not commission or approve them.

## Contributing

Pull requests are not accepted. Bug reports and questions are welcome in [issues](https://github.com/undemorbe/milostudio/issues).
