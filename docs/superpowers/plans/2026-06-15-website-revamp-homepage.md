# Vigor website revamp — homepage implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Vigor homepage and its design-token foundation in the "Spine" direction (mixed dark/light), in the existing Next.js App Router + vanilla CSS stack.

**Architecture:** A rebuilt `tokens.css` is the single source of truth; a new `base.css` carries element/typography/component/a11y primitives; the homepage is reassembled section-by-section in `app/page.tsx` + a new `app/home.css`, alternating dark (impact) and light (reading) zones per the spec. Fonts move to `next/font`. Existing components are refactored in place, not rewritten from scratch.

**Tech Stack:** Next.js 16 (App Router, Turbopack), React 19, vanilla CSS (custom-property tokens), `next/font/google` (Schibsted Grotesk + IBM Plex Mono), motion/react (Framer), Lenis + GSAP (existing).

**Spec:** `docs/superpowers/specs/2026-06-15-website-revamp-design.md`
**Visual reference:** `docs/redesign/directions/spine.html` (rendered board)

---

## Scope

This plan covers **Phase 0 (Foundation)** and **Phases 1–2 (Homepage)** from the spec. Deliberately deferred to follow-on plans (written after homepage sign-off):
- New pages `/work`, `/insights` (spec §5)
- Propagation to `/products` (ESG→Live), `/industries/[slug]`, `/contact`, `/about`, `/career` (spec §7 Phase 4)
- Strategic omissions: `/privacy`, `/terms`, `app/not-found.tsx`, `app/sitemap.ts`, `app/robots.ts` (spec §7 Phase 5)

Within this plan, the homepage **Work** and **Insights** sections are built as homepage teaser sections that link to the (not-yet-built) `/work` and `/insights` routes — those links are expected to 404 until the follow-on plan lands. That is acceptable and noted per task.

## Verification approach (read before starting)

The repo has no test runner — `package.json` scripts are `dev`, `build`, `start`, `lint`. This is a visual redesign, so each task is verified by concrete, applicable checks instead of unit tests:
- **Build:** `npm run build` compiles with no TypeScript errors and generates all routes.
- **Lint:** `npm run lint` passes.
- **Preview:** screenshot the running dev server (see Task 1 setup) and compare against `docs/redesign/directions/spine.html`.
- **Task-specific assertions:** stated per task (contrast ratio, reduced-motion behavior, keyboard operability, no console errors, no render-blocking font request).

Commit after each task. If a check fails, fix before committing.

## File structure

**Rewrite**
- `app/tokens.css` — Spine tokens only (color, type, spacing, radius, shadow, z-scale).

**Create**
- `app/base.css` — resets, typography classes, buttons, eyebrow, links, `:focus-visible`, `prefers-reduced-motion`, skip-link, `.zone-dark` / `.zone-light` section helpers.
- `app/home.css` — redesigned homepage section styles.
- `components/InstrumentPanel.tsx` — reusable live-metric panel (from Direction A).
- `components/StatBlock.tsx` — reusable oversized editorial stat (from Direction B).

**Modify**
- `app/layout.tsx` — `next/font`, remove render-blocking `<link>`, expose font CSS vars, skip-link, `<main id="main">` landmark.
- `app/globals.css` — import `base.css` after `tokens.css`; drop dead rules as encountered.
- `app/page.tsx` — reassemble homepage sections + dark/light rhythm.
- `components/Nav.tsx`, `components/Footer.tsx`, `components/TrustMarquee.tsx`, and the hero component(s) — refactor to Spine.
- `components/SmoothScroll.tsx` — guard Lenis with `prefers-reduced-motion`.
- `.claude/launch.json` — add a `dev` config for the Next server (preview).

---

## Phase 0 — Foundation

### Task 1: Preview config + fonts via next/font + layout shell

**Files:**
- Modify: `.claude/launch.json`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Add a Next dev server to launch.json**

Add a second configuration so the real site can be previewed (keep the existing `directions` entry):

```json
{
  "name": "dev",
  "runtimeExecutable": "npm",
  "runtimeArgs": ["run", "dev"],
  "port": 3000
}
```

- [ ] **Step 2: Replace the render-blocking font `<link>` with next/font**

In `app/layout.tsx`, remove the `<link href="https://fonts.googleapis.com/...">` in `<head>` and load fonts via `next/font/google`, exposing them as CSS variables:

```tsx
import { Schibsted_Grotesk, IBM_Plex_Mono } from "next/font/google";

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});
```

Apply the variables on `<html>`: `className={`${display.variable} ${mono.variable}`}`. Delete the `<head>` font link entirely.

- [ ] **Step 3: Add skip-link + main landmark**

Inside `<body>`, before `{children}`, add `<a href="#main" className="skip-link">Skip to content</a>`. Ensure page content is wrapped in `<main id="main">` (add to `app/page.tsx` and each page in later plans). Skip-link styles come in Task 3.

- [ ] **Step 4: Verify build + no font link**

Run: `npm run build`
Expected: compiles, all routes generate.
Run: `grep -n "fonts.googleapis" app/layout.tsx`
Expected: no matches.

- [ ] **Step 5: Commit**

```bash
git add app/layout.tsx .claude/launch.json
git commit -m "Load fonts via next/font; add skip-link + dev preview config"
```

### Task 2: Rebuild tokens.css with the Spine system

**Files:**
- Rewrite: `app/tokens.css`

- [ ] **Step 1: Write the Spine tokens**

Replace the contents of `app/tokens.css` with the spec §3 system. Font families bind to the next/font variables from Task 1:

```css
:root{
  /* dark (impact) */
  --ink-0:#0E0B16; --ink-1:#15111F; --ink-2:#1C1726;
  --on-ink:#F2EFFA; --on-ink-mut:#A49DBE; --on-ink-dim:#6E6685;
  --hair-ink:rgba(255,255,255,.10);
  /* light (reading) */
  --paper-0:#F7F6F2; --paper-1:#FFFFFF; --paper-2:#EFEDE6;
  --on-paper:#16131D; --on-paper-mut:#5C5668;
  --hair-paper:rgba(20,17,29,.12);
  /* accent + signal */
  --violet:#6D5BFF; --violet-bright:#8B7BFF; --violet-ghost:rgba(123,107,255,.14);
  --signal:#4D9FFF;
  /* type */
  --font-sans:var(--font-display),system-ui,-apple-system,"Segoe UI",sans-serif;
  --font-mono:var(--font-mono),ui-monospace,"SF Mono",monospace;
  /* scale */
  --text-micro:11px; --text-eyebrow:12px; --text-sm:14px; --text-base:16px;
  --text-lede:21px; --text-h3:24px; --display-l:clamp(32px,4vw,52px);
  --display-xl:clamp(48px,7vw,96px);
  --tracking-eyebrow:.24em; --tracking-display:-.035em;
  /* layout */
  --container:1240px; --container-wide:1400px;
  --gutter:clamp(20px,5vw,56px); --section-y:clamp(72px,10vw,132px);
  --r-sm:8px; --r-md:12px; --r-lg:18px; --r-pill:999px;
  --shadow-card:0 1px 2px rgba(20,17,29,.04),0 14px 34px rgba(20,17,29,.08);
  /* z-scale (audit: retire arbitrary 9999) */
  --z-nav:100; --z-overlay:200; --z-modal:300;
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: compiles (pages may look unstyled in spots until Task 3 — that's fine).

- [ ] **Step 3: Commit**

```bash
git add app/tokens.css
git commit -m "Rebuild tokens.css as the Spine design-token source of truth"
```

### Task 3: base.css — elements, type, components, a11y primitives

**Files:**
- Create: `app/base.css`
- Modify: `app/globals.css` (import after tokens.css)

- [ ] **Step 1: Create app/base.css**

Element resets + typography classes + components + a11y. Core rules (complete the set following these patterns):

```css
*{box-sizing:border-box}
body{font-family:var(--font-sans);background:var(--paper-0);color:var(--on-paper);
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
h1,h2,h3{margin:0;font-weight:700;text-wrap:balance;letter-spacing:var(--tracking-display)}
.display-xl{font-size:var(--display-xl);line-height:.98}
.display-l{font-size:var(--display-l);line-height:1.05;letter-spacing:-.025em}
p{line-height:1.6;max-width:65ch}
.lede{font-size:var(--text-lede);line-height:1.5;max-width:68ch}
.eyebrow{font-family:var(--font-mono);font-size:var(--text-eyebrow);
  letter-spacing:var(--tracking-eyebrow);text-transform:uppercase;
  display:inline-flex;align-items:center;gap:10px}
.stat{font-variant-numeric:tabular-nums}
/* zones */
.zone-dark{background:var(--ink-0);color:var(--on-ink)}
.zone-light{background:var(--paper-0);color:var(--on-paper)}
.container{max-width:var(--container);margin:0 auto;padding-inline:var(--gutter)}
.section{padding-block:var(--section-y)}
/* buttons */
.btn{font-weight:600;font-size:15px;border-radius:var(--r-md);padding:15px 26px;
  text-decoration:none;display:inline-flex;align-items:center;gap:8px;
  transition:transform .18s,background .18s,border-color .18s}
.btn:active{transform:scale(.98)}
.btn-primary{background:var(--violet);color:#0b0712}
.btn-ghost{border:1px solid var(--hair-ink);color:inherit}
/* focus + motion (audit fixes) */
:focus-visible{outline:2px solid var(--violet-bright);outline-offset:3px;border-radius:4px}
.skip-link{position:fixed;top:-60px;left:16px;z-index:var(--z-modal);
  background:var(--violet);color:#0b0712;padding:10px 16px;border-radius:var(--r-md);
  transition:top .2s}
.skip-link:focus{top:16px}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;
    transition-duration:.001ms!important;scroll-behavior:auto!important}
}
```

- [ ] **Step 2: Wire into the import chain**

In `app/globals.css`, ensure `@import "./tokens.css";` is first and add `@import "./base.css";` immediately after it.

- [ ] **Step 3: Verify build + lint**

Run: `npm run build && npm run lint`
Expected: both pass.

- [ ] **Step 4: Verify focus + reduced-motion manually**

Start preview (`dev`), screenshot, then in the preview eval: confirm `:focus-visible` shows a violet ring on Tab, and that `prefers-reduced-motion` (preview_resize colorScheme/emulation or DevTools) halts transitions.

- [ ] **Step 5: Commit**

```bash
git add app/base.css app/globals.css
git commit -m "Add base.css: typography, buttons, zones, focus + reduced-motion"
```

### Task 4: Guard smooth-scroll/animation with prefers-reduced-motion

**Files:**
- Modify: `components/SmoothScroll.tsx`

- [ ] **Step 1: Skip Lenis when reduced motion is requested**

In `components/SmoothScroll.tsx`, before initializing Lenis, bail out if the user prefers reduced motion:

```tsx
if (typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  return;
}
```

Place this guard at the top of the init effect so neither Lenis nor the rAF ticker starts. Do the same guard anywhere GSAP ScrollTrigger scroll-jacking is set up.

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: passes.
Manual: with reduced-motion emulation on, scrolling is native (no inertia), no console errors.

- [ ] **Step 3: Commit**

```bash
git add components/SmoothScroll.tsx
git commit -m "Respect prefers-reduced-motion in the smooth-scroll layer"
```

---

## Phase 1 — Homepage dark zones

> Each section task: build the markup in `app/page.tsx` (or its component) using semantic HTML and `.zone-dark`/`.container`/`.section`; add styles to `app/home.css`; match `docs/redesign/directions/spine.html`; verify build + screenshot + a11y; commit. Add `@import "./home.css";` to `globals.css` in Task 5 (first home section) if not already present.

### Task 5: Nav (Spine glass, dark)

**Files:**
- Modify: `components/Nav.tsx`
- Create/extend: `app/home.css` (nav styles); Modify `app/globals.css` (import home.css)

- [ ] **Step 1: Refactor the nav to Spine**

Glass dark nav (`backdrop-filter`, `--hair-ink` bottom border), `--z-nav`. Keep the existing sticky shrink-on-scroll behavior and the mega-menu. Use semantic `<header><nav>`. Nav items: Capabilities, Industries, Work, Products, Insights; primary CTA "Run a 4-week pilot" → `/contact`. Logo wordmark `VIGOR` + violet dot. The mobile drawer already routes correctly (recent fix) — keep parity (Products + 6 industries + utility).

- [ ] **Step 2: a11y**

Mega-menu triggers: `aria-haspopup="true"`, `aria-expanded` bound to open state, Escape closes (exists), focus-visible rings (from base.css). Burger button has `aria-label`.

- [ ] **Step 3: import home.css, build, screenshot, commit**

Add `@import "./home.css";` to `globals.css`. Run `npm run build`; screenshot; verify keyboard open/close of a menu.
```bash
git add components/Nav.tsx app/home.css app/globals.css
git commit -m "Spine nav: glass dark bar, aria-expanded menus, CTA to /contact"
```

### Task 6: Hero (dark)

**Files:**
- Modify: `app/page.tsx` (hero section); the existing `HeroIndustryDeck`/hero components may be replaced by the Spine hero.
- Extend: `app/home.css`

- [ ] **Step 1: Build the Spine hero**

Per `spine.html`: `.zone-dark` hero with the schematic grid (CSS background-image gridlines, radial-mask) + a single radial violet glow. `<h1 class="display-xl">Engineered,<br>not <span style="color:var(--violet-bright)">pitched.</span></h1>`, mono eyebrow with dot, `.lede` subhead, primary + ghost CTAs (→ `/contact`, `/work`), and a mono meta row of three proof points with `.stat` figures. One `<h1>` only.

- [ ] **Step 2: Reveal animation (reduced-motion safe)**

Stagger child reveal via the existing motion/react pattern (`opacity` + `translateY(16px)`, 60ms stagger). It must no-op under reduced motion (Task 3 global rule covers CSS transitions; for motion/react use the existing `Reveal` component or gate with `useReducedMotion()`).

- [ ] **Step 3: build, screenshot vs spine.html, commit**

Run `npm run build`; screenshot at 1440px; compare to the board. Check contrast: `--on-ink`/`--on-ink-mut` on `--ink-0` ≥ 4.5:1.
```bash
git add app/page.tsx app/home.css
git commit -m "Spine hero: dark, schematic grid, balanced display headline"
```

### Task 7: Trust strip (dark)

**Files:** Modify `components/TrustMarquee.tsx` (or homepage trust strip); extend `app/home.css`.

- [ ] **Step 1:** Dark hairline-bordered strip, label "Delivered alongside" (mono), real logos from `public/assets/` rendered as whitened silhouettes (existing approach). Use `next/image` with descriptive `alt` per logo (audit: no empty alt on meaningful logos).
- [ ] **Step 2:** build, screenshot, commit.
```bash
git commit -am "Spine trust strip: whitened logos, descriptive alt text"
```

### Task 8: Industries (dark)

**Files:** Modify `app/page.tsx` industries section + the switcher component; extend `app/home.css`.

- [ ] **Step 1:** Refine the existing channel-switcher into the Spine language (dark). Six verticals link to real `/industries/[slug]` routes (from `lib/industries.ts`/`lib/menus.ts`). Keyboard-operable tabs (`role="tablist"`/`tab`/`tabpanel`, arrow keys, `aria-selected`).
- [ ] **Step 2:** build, screenshot, verify keyboard switching, commit.
```bash
git commit -am "Spine industries: refined switcher, real routes, keyboard tabs"
```

### Task 9: Products (dark) + InstrumentPanel component

**Files:** Create `components/InstrumentPanel.tsx`; modify `app/page.tsx` products section; extend `app/home.css`.

- [ ] **Step 1: Build InstrumentPanel**

Reusable dark panel: header row (label + live LED), metric rows (`.stat` tabular-nums), a CSS-bar sparkline. Use `--signal` for live values (the only place `--signal` appears). Counter animation gated by `useReducedMotion()`.

- [ ] **Step 2: Products section**

Two products: Xentr.AI (live, → xentr.ai) and **VIGOR ESG marked Live** (this homepage section must not contradict — full ESG narrative fix lands in the propagation plan). InstrumentPanel beside the copy.

- [ ] **Step 3:** build, screenshot, commit.
```bash
git add components/InstrumentPanel.tsx app/page.tsx app/home.css
git commit -m "Spine products section + reusable InstrumentPanel (ESG shown Live)"
```

### Task 10: Manifesto + pilot CTA (dark)

**Files:** Modify `app/page.tsx`; extend `app/home.css`.
- [ ] **Step 1:** "One engineering spine" manifesto line + primary CTA panel → `/contact` (and `/contact?topic=design-partner`). `.zone-dark`.
- [ ] **Step 2:** build, screenshot, commit.
```bash
git commit -am "Spine manifesto + pilot CTA panel"
```

### Task 11: Footer (dark) + legal placeholders

**Files:** Modify `components/Footer.tsx`; extend `app/home.css`.
- [ ] **Step 1:** Spine dark footer: full company identity (address, registration, accreditations, socials — keep existing real data), simplified columns, and **Privacy / Terms links** pointing to `/privacy` and `/terms` (routes built in the follow-on plan; links may 404 until then — acceptable, noted). Phone/email already corrected.
- [ ] **Step 2:** build, screenshot, commit.
```bash
git commit -am "Spine footer: identity + privacy/terms links (routes pending)"
```

---

## Phase 2 — Homepage light zones

### Task 12: Capabilities bento (light)

**Files:** Modify `app/page.tsx` capabilities section; extend `app/home.css`.
- [ ] **Step 1:** `.zone-light` bento grid (varied cell sizes via `grid-template-areas`) for the five disciplines (Build, IoT/Cloud, Data, AI/ML, Compliance/ESG) — replaces the generic 3-equal-column row (audit). Cards: `--paper-1`, hairline, `--shadow-card`, `--r-lg`. CTA bottom-aligned across cards.
- [ ] **Step 2:** build, screenshot, check body contrast on `--paper-0` ≥ 4.5:1, commit.
```bash
git commit -am "Spine capabilities: light bento grid (replaces 3-col)"
```

### Task 13: Work / case-studies teaser (light) + StatBlock

**Files:** Create `components/StatBlock.tsx`; modify `app/page.tsx`; extend `app/home.css`.
- [ ] **Step 1: StatBlock** — oversized tabular numeral + label (from Direction B). Reusable.
- [ ] **Step 2: Work section** — `.zone-light`, 2–3 anonymized case-study cards (tag + StatBlock delta + one-line outcome; one dark pull-quote variant), "All case studies →" → `/work` (route pending). Copy uses anonymized placeholders per spec §9.
- [ ] **Step 3:** build, screenshot, commit.
```bash
git add components/StatBlock.tsx app/page.tsx app/home.css
git commit -m "Spine work/case-studies teaser + reusable StatBlock"
```

### Task 14: Insights teaser (light)

**Files:** Modify `app/page.tsx`; extend `app/home.css`.
- [ ] **Step 1:** `.zone-light` three latest-insight teaser cards (title, 1-line dek, date with `.stat`/tabular date, read-time), "All insights →" → `/insights` (route pending). Seed with 3 plausible draft titles (no lorem; real draft copy).
- [ ] **Step 2:** build, screenshot, commit.
```bash
git commit -am "Spine insights teaser (links to /insights, route pending)"
```

### Task 15: Homepage assembly, rhythm pass, full a11y sweep

**Files:** Modify `app/page.tsx` (section order + `<main id="main">`); touch `app/home.css` as needed.

- [ ] **Step 1: Lock section order + zone rhythm**

`app/page.tsx` order: Nav → Hero(dark) → Trust(dark) → Capabilities(light) → Industries(dark) → Work(light) → Products(dark) → Insights(light) → Manifesto+CTA(dark) → Footer(dark). Confirm clean dark↔light transitions (no abrupt same-tone seams). Wrap sections in `<main id="main">`.

- [ ] **Step 2: a11y + perf sweep**

- Exactly one `<h1>`; heading levels don't skip.
- Tab through the whole page: visible focus everywhere; mega-menu, switcher, drawer all keyboard-operable; skip-link works.
- Reduced-motion: full page renders static, no scroll-jack, no console errors.
- `grep -rn "fonts.googleapis" app/` → no matches.
- Body text contrast ≥ 4.5:1 in both zones (spot-check with preview_inspect).

- [ ] **Step 3: Full-page screenshots (light + dark sections), build, lint**

Run: `npm run build && npm run lint`
Capture top-to-bottom screenshots; compare rhythm against the spec blueprint.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx app/home.css
git commit -m "Assemble Spine homepage: section order, zone rhythm, a11y sweep"
```

---

## Self-review (completed by author)

- **Spec coverage:** §3 tokens → Tasks 2–3; §3.2 fonts → Task 1; §3.4 motion/reduced-motion → Tasks 3–4, 6, 9; §4 homepage sections 1–10 → Tasks 5–15; §6 audit fixes → distributed (next/font T1, tokens T2, focus/reduced-motion T3–4, contrast checks T6/T12/T15, semantic HTML + single h1 T15, alt text T7, aria T5/T8). New-page *teasers* covered (T13–14); full new pages/propagation/legal explicitly deferred (Scope). ESG-Live homepage representation → T9; full products fold-in deferred.
- **Placeholder scan:** No TBD/TODO. Anonymized case-study copy is an intentional, spec-sanctioned placeholder (§9), not a plan gap. Section-task CSS is specified by tokens/classes + visual reference rather than full literal CSS — a deliberate adaptation for a vanilla-CSS redesign (foundational tasks 1–3 carry complete code).
- **Type/naming consistency:** token names (`--ink-0`, `--on-ink`, `--violet`, `--violet-bright`, `--signal`, `--paper-0/1`, `--font-display`/`--font-mono`), classes (`.zone-dark/.zone-light`, `.container`, `.section`, `.eyebrow`, `.display-xl/.display-l`, `.lede`, `.stat`, `.btn/.btn-primary/.btn-ghost`, `.skip-link`), and components (`InstrumentPanel`, `StatBlock`) are used consistently across tasks.
