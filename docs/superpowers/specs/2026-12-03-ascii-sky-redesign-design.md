# Portfolio redesign: "the sky over Gandhinagar"

Approved via the visual companion mockup `lively-v4.html` (2026-12-03).

## Intent

The owner finds the current theme and design system ugly. The goal is a full replacement of the UI layer, with the same content. It should be modern and minimal but alive, not a static template and not "AI slop". The liveliness comes from the ascii-sky engine (MIT, unvalley), used properly as a living element rather than as an image filter.

## Goals

- Every page (home, /blog, /blog/[slug], /projects, /uses, 404) is rebuilt in one new design system.
- A live ASCII sky sits at the top of every page. Its theme (day, dusk or night) follows the real time in Asia/Kolkata, and clicking the caption cycles it.
- Page colours follow the sky phase: light, sunset or dark.
- Microinteractions:
  - name letters rise in on load
  - staggered blur-in on scroll
  - one sliding hover highlight per list, with sibling rows dimmed
  - an arrow nudge on row hover
  - link underlines draw in
  - an odometer IST clock
  - copy-on-click email
  - sky parallax and fade on scroll
- All motion respects `prefers-reduced-motion`.

## Non-goals and anti-goals

- No ASCII rendering of the avatar. The real GitHub avatar is used instead (`https://github.com/sudhanshu-bharti.png`).
- The alchemist emblem (`public/alchemist.jpg`) is dropped from the UI.
- Anti-goals: cards, glows, gradients, giant display names, badges, CRT or Matrix tropes, random-noise flicker.

## Constraints

- Next 16 with `output: "export"` (static), Tailwind 3 and React 19. No new runtime dependencies.
- ascii-sky is not on npm. Vendor its `src/` into `src/vendor/ascii-sky/`, keeping its LICENSE and attribution, and serve its assets from `public/ascii-sky/`.
- Content stays the same:
  - the hero tagline
  - projects (`src/lib/projects.ts`) and experience
  - the about text, including Discord, current focus, Spotify now playing, the stack list and GitHub activity
  - the blog posts in `posts/`
  - links, the `/uses` text and the resume link
- The OG image routes (`src/app/og/*`) and blog metadata stay functionally untouched.

## Approaches considered

1. **Vendor ascii-sky and build a minimal system around it (picked).** It gives a real living sky with wind, pointer air and stars, and the rest of the site stays quiet.
2. ASCII-filtered avatar. Rejected: tested at 6 settings and not recognisable, and the owner called it a lazy filter.
3. A whole-site text-mode or CRT aesthetic. Rejected: the owner said it reads as AI slop.

## Design system

- **Type:** Geist (14px body, 500 for titles) and Geist Mono (12px metadata and labels), via `next/font/google`.
- **Tokens:** CSS variables on `html[data-sky]`:
  - `--bg`, `--fg`, `--mid`, `--faint`, `--line`, `--hover` and `--accent`, with values for `light`, `sunset` and `dark` exactly as in the mockup
  - one easing variable, `--ease: cubic-bezier(.22,1,.36,1)`
- **Layout:** a 600px column. Each section is a grid with a 104px mono label gutter and a content column, collapsing to one column under 560px.
- **List row primitive:** title, optional description and a mono year. It carries all the row microinteractions and is reused by work, experience, writing, projects and uses.
- **Nav:** a minimal mono line (home, blog, projects, uses). The existing h/b/p/u keyboard shortcuts are kept, and so is the command palette, restyled to the new tokens.
- **Sun/moon:** drawn as SKY_RAMP glyphs on the ascii-sky cell grid (src/components/sky.tsx), moving on an arc with --ease; no CSS gradients or glows.
- **Blog post:** the same column, a mono date line, a 15–16px prose measure, and Shiki code blocks restyled to the tokens.

## Builder's calls (made, flag if wrong)

- The phase is set before paint by an inline head script to avoid a flash. Hours 6–17 are light, 17–19 are sunset, and the rest are dark.
- `ThemeProvider` and `ThemeToggle` are replaced by the sky phase. The caption is the only toggle.
- Components left unused by the redesign are deleted, including skill-orbit, treemap, micrographics, scramble-text, reveal and the old cards.
- `motion` and `use-scramble` are removed if nothing imports them after the rebuild.
