# The Tester · Anurag Pathak, Lead QA Engineer

A portfolio told as a scroll-driven, side-scrolling world in the style of a bright, fast 16-bit
platformer (original art, no borrowed characters or assets). The Tester, a runner in a cap,
goggles and scarf, dashes through sunny hills collecting ✓ tokens; each region is one chapter
of the career. At the four "boss" moments a lamp says **SIGNED OFF ✓**, the Tester raises the
bug scanner, and the blueprint layer underneath shows the defect that sign-off missed.

Not in the mood for a game? **Skip the game** (top right) opens Plain Mode at `/cv`, which has
the same content as a fast, single-page CV.

## Run it

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # static site in dist/
npm run preview      # serve dist/ on :4321
```

Needs Node ≥ 22.23.4 (Astro 7).

## Where things live

| Path | What |
| --- | --- |
| `src/data/content.ts` | **All text**: levels, captions, inspect cards, boss stories and reports, skills, links. Edit words here. |
| `src/data/world.ts` | Layout only: level widths, where the Tester stops, where the inspectable objects stand. |
| `src/components/scenes/*.astro` | Hand-drawn SVG art for each region: `mid` (far parallax), `main` (the scenery the Tester runs past) and `under` (the hidden blueprint layer the scanner reveals). |
| `src/components/Tester.astro` | The character (original runner: orange cap with goggles, yellow scarf, blue jacket with a ✓ badge, chunky sneakers, handheld bug scanner). |
| `src/scripts/game.ts` | The engine: scroll → story position, parallax, run cycle and lean, scanner/boss mechanic, ✓ tokens, HUD, keyboard, cards, preload. |
| `src/scripts/fx.ts` | The single canvas: speed lines when running fast, confetti at the finish. |
| `src/scripts/sound.ts` | WebAudio chiptune: a short original music loop, footstep ticks, token blip, jump, PASS jingle and P1 buzz (no audio files). Off by default. |
| `src/pages/cv.astro` | Plain Mode. |
| `src/pages/cases/[slug].astro` | The four defect reports. |
| `scripts/tiles.mjs`, `scripts/og.mjs` | Regenerate the repeating background tiles (sky hills, grass, earth, blueprint) and the 1200×630 social card. |

All art is hand-built SVG in this repo; there are no images from the web.

## How it works

- **Scroll = walk.** The page has one tall spacer (`#track`). A GSAP timeline scrubbed by
  ScrollTrigger maps scroll position to a story position. The story is a list of segments:
  *walk* segments move the Tester; *hold* segments keep the Tester still while scroll drives a
  scene (title, each boss, the ending). Lenis smooths wheel scrolling; touch uses native scrolling.
- **Layers** (back to front): sky, clouds/mountains/sea/hills (0.25×), mid scenery (0.55×),
  ground, scenery and ✓ tokens (1×), the hidden blueprint layer (1×, masked by the scanner),
  the Tester, foreground grass, flowers and vines (1.35×), the speed-lines/confetti canvas.
  Mobile drops the distant and overhead layers.
- **The palette** lives in `game.css`: scenes draw with shared classes (`.s`, `.s2`, `.m1`,
  `.u0`…), so recolouring the world is a CSS change. `.s` uses the `#solid` gradient defined
  in `index.astro`.
- **The scanner** is a CSS radial mask on the hidden layer that follows the scanner's lens. At a
  boss it widens into a beam with a spinning ring; the red tag, the fix and the PASS come from
  CSS variables (`--p`, `--fix`, `--lift`) set on each boss.
- **✓ tokens** are placed per level in `index.astro` (kept clear of inspectable objects) and
  are collected as the Tester passes them; scrolling back puts them back.
- **Lazy art:** the title and the first two levels are inline; every other level's SVG waits in a
  `<template>` and is built when the Tester gets within a few screens. Off-screen levels are
  hidden and their SVG animations paused.
- **Text is real DOM** (captions, cards, skills, the ending), so it is crawlable and readable by
  screen readers. Inspectable objects are buttons; Tab moves the camera to whatever has focus.
- **Reduced motion:** visitors with `prefers-reduced-motion` land on Plain Mode, with a
  "Play the game" button (`/?play`).

### Controls

`→`/`D` run · `←`/`A` back · `Space` jump · `L` scanner · `E` inspect the nearest object ·
`M` sound · `Esc` closes a card.

## Tests

It is a QA portfolio, so the world is tested.

```bash
npm run build
npx playwright install chromium   # first time only
npm test                          # starts `astro preview` itself
npm run test:update               # re-record visual baselines after an intended art change
```

- `tests/game.spec.ts`: preload reaches 100%; Skip is the first focusable element; scrolling to the
  end shows PLAYER 2 with `DEFECTS CAUGHT: 4`; defects count one boss at a time; `→`/`←`/`D`/`A`
  walk; `L`, `Space`, `M`; each boss's report link opens the right `/cases/<slug>`; every
  inspect object opens and closes its card by mouse and keyboard; `E`; NEW GAME+;
  reduced motion opens Plain Mode.
- `tests/plain.spec.ts`: Skip → `/cv` with every section; CV PDF link (served from `public/Anurag_Pathak_CV.pdf`); 404 page; no broken internal links and no console errors; axe (WCAG 2.1 AA) on `/`,
  `/cv` and a case page; SEO tags.
- `tests/mobile.spec.ts`: Pixel 7, story from start to end; scrolling walks.
- `tests/visual.spec.ts`: snapshots of the title screen, Boss 1 mid-reveal and PLAYER 2
  (animations frozen, effects canvas hidden). Baselines in `tests/visual.spec.ts-snapshots/` were recorded on
  Linux; CI also runs Linux. If CI's font rendering differs, run `npm run test:update` once in CI
  (or a Linux container) and commit the result.

CI (`.github/workflows/ci.yml`) runs lint → build → Playwright on every push.

## Deploy (Vercel)

1. Push the repo to GitHub and import it in Vercel. The framework is detected as Astro, and
   `vercel.json` sets the build command (`npm run build`) and output (`dist`).
2. Set **`SITE_URL`** (Project → Settings → Environment Variables) to the real domain, e.g.
   `https://example.com`. It is used for canonical URLs, Open Graph, `sitemap-index.xml` and
   `robots.txt`. Until it is set, the fallback in `astro.config.mjs` is used.
3. Node: set the project's Node.js version to 22.x or newer (Astro 7 needs ≥ 22.23.4).

## Still to do

These show on the site as visible `[TODO: …]` placeholders until they are filled in:

- Set `repoUrl` in `src/data/content.ts` (the "This world" project card and the "tested with
  Playwright" footer link).
- The Maker card's stack and time saved (`TODO.makerDetails` in `content.ts`): only with confirmed numbers.
- Set `SITE_URL` in Vercel to the production domain.
