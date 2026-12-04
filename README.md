# Mémoire 2046

**The museum of humanity's achievements, from 2006 to 2046, explored in 3D or through a gallery.**

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![React](https://img.shields.io/badge/React-19-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)
![Three.js](https://img.shields.io/badge/Three.js-0.174-black)
![Languages](https://img.shields.io/badge/languages-FR%20%7C%20EN%20%7C%20AR-f0b35a)

> « Wir müssen wissen. Wir werden wissen. »  
> "We must know. We will know." — David Hilbert, Königsberg, 1930

Built during the **Nuit de l'Info 2026 (20th edition)**.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Content](#content)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [3D Tour Controls](#3d-tour-controls)
- [Routes](#routes)
- [Project Structure](#project-structure)
- [Adding an Exhibit](#adding-an-exhibit)
- [Image Credits](#image-credits)
- [Accessibility](#accessibility)
- [Known Limitations](#known-limitations)
- [License](#license)

---

## Overview

Mémoire 2046 is a virtual museum of **48 works** spread over **8 themed rooms**.
Each work is either a real achievement (2006–2026) or an imagined memory "brought back
from the future" (2027–2046), grounded in current research.

Visitors can explore the content in two ways:

| Mode | Description |
|---|---|
| **3D Tour** | Walk through the eight rooms with keyboard, mouse or touch |
| **Gallery** | Filter by room, era or keyword and open each exhibit page |

## Features

- **Immersive 3D museum** built with Three.js: rooms, doorways, framed artworks, plaques, collision detection, automatic guided tour, fullscreen, and mobile touch controls
- **Gallery** with filters by room and era (past/future) and accent-insensitive search
- **Timeline** from 2006 to 2046, plus an interactive **Time Machine** slider where future memories fade until you stabilise them
- **Six thematic routes** (e.g. "Listening to the Universe", "Africa Invents")
- **Trilingual interface**: French, English and Arabic, with full right-to-left support
- **Global search** (`Ctrl/⌘ + K` or `/`) with thumbnails, highlighted matches, room shortcuts and full-screen mode on phones
- **Ambient music** composed live with the Web Audio API: slow pad chords, soft bells and a stone-hall reverb (no audio files, works offline)
- **Dark and light themes** with a one-click animated toggle, saved per visitor and applied before first paint
- **Accessibility panel**: high contrast, larger text, reduced motion
- **Generative fallback artwork** when an image is missing or fails to load
- **Image credits** (author, licence, source) shown on every exhibit that has a Wikimedia image

## Content

| | |
|---|---|
| Rooms | 8 |
| Works | 48 (6 per room are shown in the 3D tour) |
| Years covered | 2006 – 2046 |
| Present year (`NOW`) | 2026 |

Rooms: Living Planet, Health & Life, Knowledge & Computation, Cosmos, Cities & Commons,
Humanity, Matter & Energy, Cabinet of Curiosities.

> Works dated **2026 or earlier** are real facts. Works dated **2027 or later** are
> fictional scenarios. Check each past fact against its source before publishing.

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js 15 (App Router, Turbopack in dev) | Routing, static generation |
| UI | React 19 | Components |
| Language | TypeScript 5 (strict) | Type safety |
| Styling | Tailwind CSS 4 + custom CSS | Layout and theming |
| 3D | Three.js | 3D museum |
| Animation | Framer Motion | Page transitions, reveal effects |
| Icons | lucide-react | Interface icons |
| Images | sharp | Conversion to WebP in the image script |
| Package manager | pnpm | Dependency management |

## Architecture

```mermaid
flowchart TD
    D[src/data: museum.ts, extra.ts, credits.json] --> C[React components]
    I[src/lib/i18n.tsx: FR / EN / AR] --> C
    C --> G[Gallery, Timeline, Tours, Exhibit pages]
    C --> M[Museum3D: Three.js scene]
    S[scripts/fetch-images.mjs] -->|Wikimedia Commons| P[public/images/*.webp]
    S --> D
    P --> C
```

- **Data-driven**: every room, exhibit and tour lives in `src/data`. Adding content never requires touching components.
- **Trilingual content**: each text is a `Tri` object (`{ fr, en, ar }`) created with the helper `L(fr, en, ar)`.
- **Static exhibit pages**: `/exhibits/[slug]` is pre-generated with `generateStaticParams`.
- **3D scene**: client-only (`ssr: false`), loaded dynamically. Textures are drawn on canvas first, then replaced by the real image once loaded.

## Getting Started

### Prerequisites

| Software | Version |
|---|---|
| Node.js | 20.9 or newer (required by `sharp`) |
| pnpm | Recent version |

### Installation

```bash
git clone <your-repository-url>
cd El-Tasfra
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
pnpm build
pnpm start
```

## Configuration

| Variable | Required | Description | Default |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | No | Public site URL used for metadata (Open Graph) | `http://localhost:3000` |

Create a `.env.local` file if you need to set it:

```dotenv
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the development server (Turbopack) |
| `pnpm build` | Create the production build |
| `pnpm start` | Serve the production build |
| `pnpm images` | Download missing images from Wikimedia and convert them to WebP |
| `pnpm images slug1 slug2` | Re-download only the given exhibits |
| `pnpm images --force` | Re-download everything |

## 3D Tour Controls

| Input | Action |
|---|---|
| `W A S D` / `Z Q S D` / arrow keys | Walk (arrows left/right also turn) |
| `Shift` | Walk faster |
| Drag | Look around |
| Mouse wheel | Move forward / backward |
| Click on an artwork | Walk up to it and open its card |
| Double-click / double-tap the floor | Walk to that spot |
| `1` – `8` | Go to a room |
| `M` | Show or hide the museum map (click a room or a dot to go there) |
| Counter button | Open the list of rooms and works |
| Play button | Start the automatic tour |
| Joystick (touch screens) | Walk in any direction |
| `Esc` | Close panels |

Deep link to a specific work: `/3d?s=<exhibit-slug>`

## Routes

| Route | Description |
|---|---|
| `/` | Home: hero, Hilbert section, rooms, timeline strip |
| `/3d` | Immersive 3D museum |
| `/explore` | Gallery with filters (`?hall=<hall-slug>`) |
| `/exhibits/[slug]` | Exhibit detail page |
| `/timeline` | Full timeline and Time Machine |
| `/tours` | Thematic routes |

## Project Structure

```text
El-Tasfra/
├── public/images/            # WebP images (hero, halls, exhibits, Hilbert, UI)
├── scripts/
│   └── fetch-images.mjs      # Wikimedia image downloader + credits writer
├── src/
│   ├── app/                  # Next.js routes, layout, global styles
│   │   ├── 3d/               # 3D tour page
│   │   ├── exhibits/[slug]/  # Exhibit pages
│   │   ├── explore/          # Gallery
│   │   ├── timeline/         # Timeline
│   │   └── tours/            # Routes
│   ├── components/           # UI components (Museum3D, Shell, Explore, ...)
│   ├── data/
│   │   ├── museum.ts         # Rooms, base exhibits, tours, helpers
│   │   ├── extra.ts          # 24 additional exhibits
│   │   ├── credits.json      # Image credits (generated by the script)
│   │   ├── images.ts         # Credits loader
│   │   └── art.ts            # Deterministic generative artwork
│   └── lib/
│       ├── i18n.tsx          # Locale provider and UI translations
│       └── types.ts          # Locale, Tri, L(), fmt()
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

## Adding an Exhibit

1. Add an entry to `baseExhibits` in `src/data/museum.ts` (or `extraExhibits` in `src/data/extra.ts`):

   ```ts
   {
     slug: 'my-exhibit',
     year: 2031,
     hall: 'cosmos',
     title: L('Titre', 'Title', 'العنوان'),
     summary: L('Résumé', 'Summary', 'ملخص'),
     text: L('Texte…', 'Text…', 'نص…'),
   }
   ```

2. Add a target in `scripts/fetch-images.mjs`, then run `pnpm images my-exhibit`.
   If no image is found, a generative artwork is shown automatically.
3. Optionally add the slug to a tour in `tours`.

Notes: the 3D tour shows the first **6 works per room** (sorted by year). The `hall` value must match an existing room slug.

## Image Credits

Images are downloaded from **Wikimedia Commons** with their free licences. Author,
licence and source are saved in `src/data/credits.json` and displayed on each exhibit
page. Exhibits without a credit display "Generative illustration".

## Accessibility

- Skip-friendly semantic structure and ARIA labels on interactive controls
- High-contrast mode, larger text and reduced-motion toggles (saved in `localStorage`)
- Respects `prefers-reduced-motion`
- Full keyboard navigation in the 3D tour and search
- Right-to-left layout for Arabic

## Known Limitations

- The 3D tour requires WebGL and works best on a recent desktop or phone browser.
- Future works (2027+) are fictional scenarios, not predictions.
- Some past facts (for example Artemis II) must be re-verified against official sources before publishing.
- No automated tests or lint script are configured yet.

## License

No licence has been chosen yet. Add a `LICENSE` file and update this section before
making the repository public. Image licences are listed in `src/data/credits.json`.

---

*Project realised during the Nuit de l'Info 2026.*
