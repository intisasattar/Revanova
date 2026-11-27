# REVANOVA

Website for REVANOVA, an experimental digital studio. Built with Next.js 16 (App Router), React 19, CSS Modules and Framer Motion. There's no other runtime dependency.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

Every route is prerendered as static HTML.

## Pages

| Route | Contents |
| --- | --- |
| `/` | Portal hero → Systems deck → Thesis → Operational log → Interface |
| `/systems` | Index with live preview + card-deck viewer |
| `/systems/[slug]` | Case study (generated from `src/content/projects.ts`) |
| `/thesis` | Thesis, operating constraints, method log |
| `/interface` | Contact channels, live status, transmission protocol |

## Editing content

All copy lives in `src/content/`. You don't need to touch the components.

- `site.ts`: email, social links, location, time zone, availability. **The email and social handles are placeholders.**
- `projects.ts`: portfolio entries. Add, remove or reorder them here. The deck, the index and the case-study pages all update automatically.
- `studio.ts`: thesis statements, axioms, capabilities (operational log), constraints and protocol.
- `hero.ts`: the portal image(s) and their crop (`objectPosition`).

### Replacing imagery

Images live in `public/images/`. Colour photos are fine: the site renders all imagery in grayscale.

**Hero (portal) image:** replace `public/images/hero-portal.jpg` (wide screens) and `public/images/hero-portal-portrait.jpg` (phones), or point `src/content/hero.ts` at new files. Update `width`/`height` there and set `objectPosition` to keep the subject in frame on phones. Use at least 2400px on the long edge for a sharp full-screen result.

The current architectural images are original renders produced by `scripts/render-imagery.py`, a small numpy raymarcher. Regenerate them with:

```bash
python3 scripts/render-imagery.py            # all scenes (~1 min each)
python3 scripts/render-imagery.py corridor   # one scene
```

### Logo

`src/components/Wordmark.tsx` contains the supplied wordmark artwork as exact paths, with `fill="currentColor"`. A clean standalone copy is in `public/brand/revanova-wordmark.svg`. The portal splits the mark into **REVA** and **NOVA** using the same paths.

## Design system

Tokens are in `src/app/globals.css`:

- **Palette:** `--bg #000`, `--ink #fff`, `--accent #00D9FF` (active, hover and progress states only), `--hairline`, `--steel`, `--muted`.
- **Corners and fills:** no radii, no gradients, no glows.
- **Type:** Syne 600/700/800 for display, Sora 400/600 for body, JetBrains Mono 400/700 for metadata. All loaded through `next/font` (self-hosted at build).
- **Display sizing:** display type is capped so its widest word always fits its column, so words never break mid-word. See `components/FitText.tsx`, which holds measured Syne glyph widths and uses container query units. When adding big headings, use `RevealLines` or `FitText` inside a `.cq` container.

## Motion and interaction

- **Portal (`PortalHero`):** a scroll-linked sticky stage, so it reverses naturally when scrolling up.
  - The doors open and the image scales from 1.15 to 1.0.
  - The wordmark splits and grows.
  - The cyan dots travel to opposite corners and dock against the corner metadata.
  - On tall or narrow screens the doors open vertically and the wordmark stacks as REVA / NOVA.
- **Card deck (`CardDeck`):**
  - Mouse drag and touch swipe, with rotation tied to drag distance.
  - Cards fly out past the threshold or on a fast flick, then cycle to the back.
  - Arrow keys, prev/next buttons and progress segments are non-drag alternatives.
  - Vertical swipes still scroll the page on touch devices.
- **Reduced motion:** `prefers-reduced-motion` shows the completed hero composition with no scroll choreography. Reveals and deck throws become instant. This is handled by CSS media queries plus a hydration-safe hook (`src/lib/useReducedMotionSafe.ts`).

## Accessibility and SEO

The site includes:

- a skip link, visible cyan focus rings, and focus moved to `<main>` on route change
- carousel semantics with a live region, and a focus-trapped mobile menu (Escape closes it)
- touch targets of 44px or more
- per-page metadata, canonical URLs, an Open Graph image (`public/og.jpg`), `sitemap.xml`, `robots.txt` and Organization JSON-LD

`metadataBase` uses `site.url`. Set it to the real domain before deploying.
