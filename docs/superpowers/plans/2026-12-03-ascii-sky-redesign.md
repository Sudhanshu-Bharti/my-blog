# ASCII-Sky Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the whole UI layer with a minimal, lively design built around a live ASCII sky that follows the real time in Gandhinagar, keeping all content.

**Architecture:** ascii-sky is vendored as source and mounted by one client `<Sky>` component in the root layout. The sky phase (`light`, `sunset` or `dark`) is set on `<html data-sky>` before paint and drives every colour token. All pages are rebuilt from a handful of shared primitives: `Section`, `RowList`/`Row`, `Reveal` and `Ul`.

**Tech Stack:** Next 16 (static export), React 19, Tailwind 3, TypeScript, `next/font/google` (Geist and Geist Mono), and the vendored ascii-sky (MIT). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-03-ascii-sky-redesign-design.md`
**Visual reference:** `.superpowers/brainstorm/113-1796248749/content/lively-v4.html`. It is the approved mockup, and its CSS and JS values are the source of truth for tokens and motion.

## Global Constraints

- Work on branch `redesign/ascii-sky`, never on `main`.
- No new npm dependencies.
- `next.config.ts` keeps `output: "export"`.
- Content is unchanged and copied verbatim from the current components: the tagline ("20-year-old CS undergrad building what might help, knowing it may not."), projects, experience, about text, posts, `/uses` text, links and resume URL. The mockup's shortened tagline was a placeholder.
- Tokens per phase are copied from the mockup's `:root`, `[data-sky="sunset"]` and `[data-sky="dark"]` blocks.
- `--ease: cubic-bezier(.22,1,.36,1)` is the only easing curve.
- Phase hours in Asia/Kolkata: `6 <= h < 17` is light, `17 <= h < 19` is sunset, and everything else is dark.
- Every animation is disabled under `prefers-reduced-motion: reduce`.
- Footer credit: "sky: ascii-sky by unvalley", linked to https://github.com/unvalley/ascii-sky. Vendored files keep their LICENSE.
- OG routes (`src/app/og/**`) and the `generateMetadata` and `generateStaticParams` functions are not touched.

## Review Focus

1. **Hydration:** the clock, phase label and caption must not mismatch between server and client. They render a neutral value on the server and fill in after mount. Verify with `next build` plus a browser console showing no hydration warnings.
2. **Client navigation:** moving between pages must not remount the sky or leak canvases or listeners. `<Sky>` lives in the layout and calls `stop()` on unmount. Verify that navigating home → blog → home leaves one canvas in the DOM.
3. **Flash of wrong theme:** the phase must be on `<html>` before first paint (inline head script with `suppressHydrationWarning`). Verify that a hard reload at night shows no light flash.
4. **Touch and mobile at 375px:** the sky ignores touch by design. The layout must collapse to one column with no horizontal scroll. Verify with a headless screenshot at 375×812.
5. **Missing sky assets:** if `/ascii-sky/*` fails to load, the page must still render with the token background. `mounted.ready` is caught. Verify by renaming the folder locally once.

---

### Task 1: Vendor ascii-sky, phase logic and `<Sky>`

**Files:**
- Create: `src/vendor/ascii-sky/` (copy `src/*.ts` except `*.test.ts` and `react.tsx`, plus `LICENSE`, from https://github.com/unvalley/ascii-sky at HEAD; note the commit SHA in `src/vendor/ascii-sky/README.md`)
- Create: `public/ascii-sky/` (copy `assets/*`)
- Create: `src/lib/sky-phase.ts`
- Create: `src/lib/sky-phase.test.ts`
- Create: `src/components/sky.tsx`

**Interfaces:**
- Produces:
  - `type SkyPhase = "light" | "sunset" | "dark"`
  - `phaseForHour(h: number): SkyPhase`
  - `istHour(d?: Date): number`
  - `PHASE_SCRIPT: string`, the inline head script that sets `document.documentElement.dataset.sky`
  - `PHASE_LABEL: Record<SkyPhase, string>` = `{ light: "by day", sunset: "at dusk", dark: "tonight" }`
  - `<Sky />`, a client component that mounts the canvas, reads the phase from `html[data-sky]`, and exposes `useSkyPhase(): [SkyPhase, () => void]` (the current phase and a function that cycles light → sunset → dark) through `SkyProvider`

- [ ] **Step 1: Write the failing test** in `src/lib/sky-phase.test.ts` using `node:test` and `node:assert`:
  - `phaseForHour(5) === "dark"`, `(6) === "light"`, `(16) === "light"`, `(17) === "sunset"`, `(18) === "sunset"`, `(19) === "dark"`, `(23) === "dark"`
  - `istHour(new Date("2026-01-01T00:30:00Z")) === 6` (00:30 UTC is 06:00 IST)
- [ ] **Step 2: Run the test to see it fail.** Run `node --experimental-strip-types --test src/lib/sky-phase.test.ts`. Expected: FAIL, the module is not found.
- [ ] **Step 3: Implement `src/lib/sky-phase.ts`.** `istHour` uses `Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hour12: false })`. `PHASE_SCRIPT` inlines the same hour boundaries, because it must not import anything.
- [ ] **Step 4: Run the test.** Expected: 8 passing.
- [ ] **Step 5: Vendor ascii-sky.** Copy the files and fix imports so the vendored `.ts` files compile under the project tsconfig. The vendored code imports with `.ts` extensions; if `tsc` rejects them, set `allowImportingTsExtensions` or strip the extensions. Do not change any engine logic.
- [ ] **Step 6: Implement `src/components/sky.tsx`.**
  - Structure: `<div class="sky" aria-hidden><div class="sky-frame"><canvas/></div></div>`.
  - Call `mountSky(canvas, { theme: phase, assets: "/ascii-sky/" })` in an effect, and call `stop()` on cleanup.
  - Catch `ready` rejections.
  - Apply scroll parallax with a passive scroll listener: `translateY(scrollY * .35)` and `opacity = max(0, 1 - scrollY/500)`.
  - When the phase changes, call `setTheme` and write it to `document.documentElement.dataset.sky`.
- [ ] **Step 7: Commit.** `git commit -m "feat: vendor ascii-sky and add sky phase"`

### Task 2: Design system, fonts and layout shell

**Files:**
- Rewrite: `src/app/globals.css` (delete everything; add the tokens, base styles, `.sky` and `.sky-frame` mask, `.mono`, `.ul`, `.rv`, the row styles, `.split` rise, the reduced-motion block and the prose styles from Task 5; values copied from the mockup)
- Rewrite: `tailwind.config.ts` (fontFamily `sans: var(--font-geist)` and `mono: var(--font-geist-mono)`; colours map to the new tokens; drop serif)
- Rewrite: `src/app/layout.tsx` (Geist and Geist_Mono fonts; `<html suppressHydrationWarning>`; `<head><script dangerouslySetInnerHTML={{__html: PHASE_SCRIPT}}/></head>`; then `SkyProvider`, `<Sky/>`, `<div class="wrap">` containing `<Nav/>`, `<SkyCaption/>`, children and `<Footer/>`; and `CommandPalette`)
- Create: `src/components/nav.tsx` (replaces `navbar.tsx`; a mono line `home blog projects uses` with `.ul` links and the active route in `--fg`; keeps the h/b/p/u shortcuts and the command palette trigger hint `⌘K`)
- Create: `src/components/sky-caption.tsx` (the dot, "the sky over gandhinagar, now, {label}" with the swap animation, and "· click to change" on hover; calls the `useSkyPhase` cycle function)
- Create: `src/components/footer.tsx` (`© {year}` and the ascii-sky credit)
- Delete: `navbar.tsx`, `theme-provider.tsx`, `theme-toggle.tsx`, `command-palette-button.tsx`

**Interfaces:**
- Consumes: from Task 1, `SkyProvider`, `Sky`, `useSkyPhase`, `PHASE_SCRIPT` and `PHASE_LABEL`.
- Produces: the CSS classes `.wrap`, `.mono`, `.ul`, `.rv`/`.rv.in`, `.list`, `.hl`, `.row`, `.t`, `.ar`, `.d`, `.y` and `.split`, used by every later task.

- [ ] **Step 1: Write the files above.** The wrap padding-top is `calc(var(--sky-hero) - 40px)` on the home page only. Other pages use `calc(var(--sky-hero) * .55)` so the sky is a thinner band; implement this with a `data-page="home"` attribute set by the home page wrapper.
- [ ] **Step 2: Run `pnpm build`.** Expected: success. The command palette still compiles; restyle it in Task 6.
- [ ] **Step 3: Run `pnpm dev` and open `/`.** Expected: the sky animates, the nav and caption are visible, and clicking the caption cycles day, dusk and night with the page colours crossfading.
- [ ] **Step 4: Commit.** `git commit -m "feat: new design system, layout shell and sky caption"`

### Task 3: Interaction primitives

**Files:**
- Create: `src/components/ui/reveal.tsx` (`<Reveal as? i?>` adds the `.rv` class with `--i`, and one shared IntersectionObserver adds `.in` at threshold .15, once)
- Create: `src/components/ui/row-list.tsx`:
  - `<RowList>` renders `.list` with `.hl` and moves the highlight to the hovered row (offsetTop and offsetHeight)
  - `<Row href title desc? year? external? i?>` renders the `.row` anchor with `.t`, the `↗` arrow if external (otherwise `→`), `.d` and `.y`
- Create: `src/components/ui/section.tsx` (`<Section label>` is the 104px mono label gutter grid, with the label wrapped in a Reveal)
- Create: `src/components/ui/clock.tsx` (the odometer IST HH:MM, updating every 5s; renders `--:--` before mount)
- Create: `src/components/ui/copy-email.tsx` (the email ⇄ copied swap, 1400ms)
- Create: `src/components/ui/split-name.tsx` (letters rise with a 28ms stagger and a 300ms base delay)
- Delete: `src/components/reveal.tsx`, `src/components/scramble-text.tsx`, `src/components/local-time.tsx`, `src/components/section-scroll-handler.tsx`

**Interfaces:**
- Produces: `Reveal`, `RowList`, `Row`, `Section`, `Clock`, `CopyEmail` and `SplitName`, with the props listed above.

- [ ] **Step 1: Implement the primitives.** Behaviour and timings match the mockup's JS exactly.
- [ ] **Step 2: Fix the importers of the deleted files.** `grep -rn "reveal\"\|scramble-text\|local-time\|section-scroll-handler" src` should be empty once Tasks 4 to 6 land. Until then, a temporary build break is acceptable inside this task's commit only if Task 4 follows immediately. Otherwise, keep the deletions for Task 7.
- [ ] **Step 3: Commit.** `git commit -m "feat: interaction primitives"`

### Task 4: Home page

**Files:**
- Rewrite: `src/app/page.tsx`
- Rewrite: `src/components/header.tsx` (52px round avatar from `https://github.com/sudhanshu-bharti.png?size=160` as a plain `<img>` with a hover tilt; `SplitName`; the existing tagline copy; a meta line with Clock + " ist", resume (existing URL), github, x and CopyEmail)
- Rewrite into `Section` and `RowList` form:
  - `selected-work-section.tsx` (featured projects: title, description, period year, external href)
  - `work-experience-section.tsx` (company, role, period)
  - `blog-section.tsx` (latest posts → `/blog/[slug]`, with year)
  - `about-me.tsx` (same paragraphs, the Discord link, current focus, Spotify now playing as one mono line "♪ track — artist" or nothing, the stack as comma-separated mono text per category from `skillCategories`, and GitHub activity)
  - `links-section.tsx` (inline `.ul` links)
- Rewrite: `src/components/spotify-player.tsx` and `github-activity.tsx`. Keep the data fetching and replace the markup. GitHub activity is a contribution grid of 3px squares in `--fg` at opacity steps (0, .15, .35, .6, .9), with no colours, and the cells fade in with a stagger.
- Modify: `src/lib/skills.tsx` to drop the `icon` and `color` fields and the lucide imports.

- [ ] **Step 1: Implement.** Order: header, work, experience, writing, about, links.
- [ ] **Step 2: Run `pnpm build`, then `pnpm dev`.** Compare against the mockup at 1280px and 375px. Expected: the same structure and motion, no console errors and no hydration warnings.
- [ ] **Step 3: Commit.** `git commit -m "feat: rebuild home page"`

### Task 5: Blog index and post

**Files:**
- Rewrite: `src/app/blog/page.tsx` (h1 15px/500 "Writing", the existing subtitle in `--mid`, and `RowList` of all posts sorted by date desc, keeping the current sort and the `/` search hint only if `posts-list.tsx` keeps search)
- Rewrite: `src/components/posts-list.tsx` (the same filtering behaviour, rendered with Row)
- Modify: `src/app/blog/[slug]/page.tsx`. Markup only: a "← writing" `.ul` link, a mono date line, a 22px/500 title and `.prose`. Leave `generateStaticParams` and `generateMetadata` untouched.
- Modify: `src/app/blog/[slug]/mdx.tsx`. Element classes only, plus the Shiki theme: use `github-light` or `github-dark` chosen by CSS (`[data-sky=dark]` shows the dark variant). If dual output is too heavy, use Shiki's `themes: { light, dark }` with CSS variables.
- Modify: `globals.css` `.prose` section:
  - 15px/1.75 at a 62ch measure
  - headings at 500 weight
  - links as `.ul`
  - code blocks with a 1px `--line` border, 8px radius and 13px mono
  - images at an 8px radius

- [ ] **Step 1: Implement.**
- [ ] **Step 2: Run `pnpm build`.** Expected: all 4 posts are exported to `out/blog/*`. Open one in each phase; code blocks stay readable in dark.
- [ ] **Step 3: Commit.** `git commit -m "feat: rebuild blog index and post pages"`

### Task 6: Projects, Uses, 404 and command palette

**Files:**
- Rewrite: `src/app/projects/page.tsx` (h1 "Projects"; each project is a Row whose description is its description, with the achievements as a `.d` list and technologies as one mono line; keep the footer count line)
- Delete: `src/components/project-card.tsx`
- Rewrite: `src/app/uses/page.tsx` (the same text, with each category as a `Section` and each item as a non-link Row with title and description)
- Rewrite: `src/app/not-found.tsx` (the existing copy in the new type, plus a "← home" link)
- Modify: `src/components/command-palette.tsx`. Styles only: a `--bg` panel with a 1px `--line` border, 10px radius and a soft shadow; mono items; the active item uses `--hover`; open and close with a scale .98→1 and opacity .2s `--ease`. Keep all behaviour and keyboard handling.

- [ ] **Step 1: Implement.**
- [ ] **Step 2: Run `pnpm build` and visit `/projects`, `/uses` and `/nope`.** Press ⌘K. Expected: the new style everywhere and no leftover pink accent, serif or DM Sans.
- [ ] **Step 3: Commit.** `git commit -m "feat: rebuild projects, uses, 404 and palette"`

### Task 7: Cleanup and verification

**Files:**
- Delete unused components: `git-commit-skills`, `micrographics`, `post-item`, `posts`, `section-list`, `skill-orbit`, `skill-stack`, `tech-stack-section`, `treemap-skills`, `view-counter`, `motion-primitives/`, and any file from Task 3's delete list still present.
- Modify: `package.json`. Remove `motion`, `use-scramble`, `lucide-react` and `clsx`/`tailwind-merge` only if nothing imports them; confirm with `grep -rn "from \"<pkg>\"" src`.
- Modify: `.gitignore` to add `.superpowers/`.
- Delete: `public/alchemist.jpg`, only if nothing references it (`grep -rn alchemist.jpg src`).

- [ ] **Step 1: Delete and grep.** Expected: no import errors.
- [ ] **Step 2: Run `pnpm install`, `pnpm build` and `node --experimental-strip-types --test src/lib/sky-phase.test.ts`.** Expected: a clean build and passing tests.
- [ ] **Step 3: Check each Review Focus item.** Take headless screenshots at 1280×900 and 375×812 of `/`, `/blog`, one post, `/projects` and `/uses` in each phase (forced via the caption, or by setting `data-sky` in devtools). Expected: no horizontal scroll, a readable contrast in sunset, and one canvas after navigating.
- [ ] **Step 4: Commit.** `git commit -m "chore: remove old design system"`
