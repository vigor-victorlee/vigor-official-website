# Vigor website revamp — design spec

**Date:** 2026-06-15 · **Status:** approved direction, pre-implementation
**Direction:** C — "Spine" (mixed dark/light), chosen from three rendered boards in `docs/redesign/directions/`
**Audit basis:** `docs/superpowers/audits/2026-06-12-site-audit.md` (198 findings)

## 1. Goal & positioning

Full visual redesign of the Vigor marketing site (Next.js App Router, vanilla CSS). Reposition from the current dark-violet "AI-startup" look to **Palantir/Anduril gravitas × McKinsey/Accenture authority**: serious, operator-built, procurement-credible.

The site must serve four goals at once:
1. **Book pilot/consultation calls** (the existing `/contact` scheduler + 4-week pilot)
2. **Procurement credibility** — pass due-diligence for government and enterprise buyers
3. **Inbound lead volume** — organic + referral form fills
4. **Attract talent** — make engineers want to work here

The tension between these (procurement readers want calm readability; the deeptech/talent signal wants gravitas) is resolved by the Spine concept: **dark where you show the machine, light where you read and prove.**

## 2. Constraints

- **Keep the stack.** Next.js App Router + vanilla CSS (CSS files + custom-property tokens). No framework or CSS-library migration.
- **Keep all routes and the booking system.** `/`, `/products`, `/industries/[slug]`, `/contact`, `/about`, `/career`, `/api/book`, `/api/contact` stay functional. The custom scheduler/booking flow (recently bug-fixed) is preserved.
- **Keep the cinematic motion feel** (Lenis smooth-scroll + staggered reveals) at today's intensity — but every animation must earn its place and be GPU-friendly and reduced-motion-safe.
- **English only** this round (no EN/BM i18n).
- **Homepage first**, then propagate the system to the other pages after sign-off.
- Nothing else is sacred — hero deck, copy, components can all change.

## 3. The Spine design system

Single source of truth: rebuild `app/tokens.css`. Every other CSS file consumes these variables (the audit found ~93 hardcoded font stacks and ~148 off-scale px sizes bypassing the current tokens — this redesign eliminates that).

### 3.1 Color

One base per mode, one accent, no second hue. Dark = impact/capability zones; light = reading/proof zones.

```
/* Dark (impact) */
--ink-0:#0E0B16;  --ink-1:#15111F;  --ink-2:#1C1726;
--on-ink:#F2EFFA; --on-ink-mut:#A49DBE; --on-ink-dim:#6E6685;
--hair-ink:rgba(255,255,255,.10);

/* Light (reading) */
--paper-0:#F7F6F2; --paper-1:#FFFFFF; --paper-2:#EFEDE6;
--on-paper:#16131D; --on-paper-mut:#5C5668;
--hair-paper:rgba(20,17,29,.12);

/* Accent — single, evolved from the current brand violet but desaturated
   off the AI-gradient cliché */
--violet:#6D5BFF;        /* on light */
--violet-bright:#8B7BFF; /* on dark */
--violet-ghost:rgba(123,107,255,.14); /* glows / fills */

/* Signal — cool blue, RESERVED for live data viz only (never decorative) */
--signal:#4D9FFF;

/* Shadows — tinted to the base, never pure black */
--shadow-card:0 1px 2px rgba(20,17,29,.04), 0 14px 34px rgba(20,17,29,.08);
```

Dark zones get depth from the schematic grid + a single radial violet glow + hairline borders, not shadows.

### 3.2 Typography

Distinctive grotesque, loaded via `next/font/google` (kills the render-blocking `<link>` the audit flagged). Fixes the "only 400/700 weights, off-scale sizes, no tabular figures" findings.

- **Display + body:** Schibsted Grotesk (400/500/600/700)
- **Labels, eyebrows, data:** IBM Plex Mono (400/500/600)
- **Scale** (clamped, modular ~1.2):
  - Display XL (hero): `clamp(48px,7vw,96px)`, 700, `-0.035em`, line-height .98, `text-wrap:balance`
  - Display L (section h2): `clamp(32px,4vw,52px)`, 700, `-0.025em`
  - Heading M: 24px / 600
  - Lede: 21px / 400 / 1.5
  - Body: 16–17px / 400 / 1.6, measure ≤ 65ch
  - Eyebrow (mono): 12px / 500 / `0.24em` / uppercase
  - Micro (mono): **11px floor** (audit fix — no sub-11px type)
- **All numerals `font-variant-numeric: tabular-nums`** (stats, metrics, the live counters).

### 3.3 Spacing, layout, shape

```
--container:1240px; --container-wide:1400px;
--gutter:clamp(20px,5vw,56px);
--section-y:clamp(72px,10vw,132px);
--r-sm:8px; --r-md:12px; --r-lg:18px; --r-pill:999px;
```

12-column grid; asymmetric placement where it earns attention (no forced symmetry). Bottom section padding slightly > top (optical).

### 3.4 Motion

- Keep Lenis smooth-scroll inertia.
- Reveal pattern: `opacity` + `translateY(16px)`, 60ms stagger, ease `[0.2,0.7,0.1,1]`. Transform/opacity only (GPU).
- The live instrument panel animates counters (tabular-nums so digits don't reflow).
- **`@media (prefers-reduced-motion: reduce)`**: disable transforms/scroll-jacking, render final state instantly (audit fix — currently ignored site-wide).

### 3.5 Components

| Component | Notes |
|---|---|
| Button: primary | violet fill, `--r-md`, hover lift + active `scale(.98)` |
| Button: ghost | hairline border, transparent |
| Text link | underline in accent |
| Eyebrow | mono + dot, one tracking value (retire the 23 the audit found) |
| **Instrument panel** | dark, live metric rows + sparkline — grafted from Direction A (Signal) |
| **Editorial stat** | oversized tabular numeral + label — grafted from Direction B (Brief) |
| Case-study card | light: tag + big delta + body; dark variant: pull-quote |
| Bento capability grid | varied cell sizes — replaces the generic 3-equal-column row |
| Industry switcher | refined version of the current channel switcher |
| Footer | full identity + **legal links** (privacy/terms — PDPA gap) |
| Focus ring | visible `:focus-visible` on all interactive elements (audit fix) |

## 4. Homepage blueprint

The dark/light rhythm *is* the concept. Sections, in order:

| # | Section | Mode | Move |
|---|---|---|---|
| 1 | Nav | dark (glass) | sticky, shrink-on-scroll; mobile drawer at parity with desktop |
| 2 | Hero | **dark** | "Engineered, not pitched." + schematic grid + radial glow |
| 3 | Trust strip | **dark** | real client logos, whitened (Microsoft, Dell, Red Hat, MIMOS, MIDA, SIRIM…) |
| 4 | Capabilities | **light** | bento grid (5 disciplines) — replaces generic 3-col |
| 5 | Industries | **dark** | 6 verticals, refined switcher, real `/industries/[slug]` links |
| 6 | **Work / case studies** | **light** | NEW — anonymized stories with oversized proof numbers |
| 7 | Products | **dark** | Xentr.AI + VIGOR ESG (**now Live**), live instrument panel |
| 8 | **Insights** | **light** | NEW — 3 latest thought-leadership teasers |
| 9 | Manifesto + pilot CTA | **dark** | "one engineering spine" → book a pilot |
| 10 | Footer | **dark** | full identity + privacy/terms links |

## 5. New pages & content changes

- **`/work`** — case-studies index. Anonymized stories ("a federal agency", "a regional bank") with problem → intervention → outcome and a headline proof number. Placeholder copy now; user swaps in approved facts before launch.
- **`/insights`** — thought-leadership index + post template. Structure + 2–3 seed posts; not a commitment to a publishing cadence.
- **`/products`** — VIGOR ESG corrected to **Live**. This is load-bearing for the page's "design partner program" narrative, so the fold-in: move ESG to in-market, give it a real destination, and re-point the design-partner program at the genuine next product. (Resolves the audit's high-severity status contradiction.)
- **Legal** — `/privacy` and `/terms` pages + footer links (PDPA exposure for a gov-facing Malaysian firm).
- **`app/not-found.tsx`** — branded 404. **`app/sitemap.ts` / `app/robots.ts`** — proper sitemap + robots.

## 6. Audit fixes baked into the redesign

The redesign is the vehicle for the systemic findings (not one-off patches):
- Token consolidation (font stacks + sizes → variables)
- `next/font` (remove render-blocking Google Fonts `<link>`)
- Contrast ≥ 4.5:1 for body text on both bases
- `prefers-reduced-motion` honored by the whole animation layer
- Focus management + visible focus rings; keyboard-operable mega-menu/drawer/carousel/scheduler; `aria-*` on interactive controls
- Semantic HTML (`nav`/`main`/`section`/`article`/`footer`)
- One `<h1>` per page, correct heading order
- Skip-to-content link
- Retire the purple-gradient-clipped headline fingerprint

Already shipped separately (live): phone `tel:` links, dead-domain SEO/canonical/OG image, mobile-drawer 404s, booking-funnel abuse/sender/timezone fixes.

## 7. Implementation sequence (homepage first)

Each phase ends with `npm run build` + a preview screenshot before moving on.

- **Phase 0 — Foundation:** `next/font`; rebuild `app/tokens.css` (Spine tokens); base elements (type, buttons, eyebrows); a11y primitives (focus-visible, reduced-motion, skip-link).
- **Phase 1 — Homepage dark zones:** nav, hero, trust, industries, products (instrument panel), manifesto, CTA, footer.
- **Phase 2 — Homepage light zones:** capabilities bento, Work/case-studies section, Insights section.
- **Phase 3 — New pages:** `/work`, `/insights` (index + template).
- **Phase 4 — Propagate:** `/products` (ESG→Live), `/industries/[slug]`, `/contact`, `/about`, `/career` onto the Spine system.
- **Phase 5 — Strategic omissions:** `/privacy`, `/terms`, `not-found.tsx`, `sitemap.ts`, `robots.ts`.

## 8. CSS architecture

- `app/tokens.css` becomes the single token source (Section 3).
- Refactor `site.css`, `premium.css`, `inline.css`, `liveboard.css`, `carousel.css`, `industries.css`, `products.css`, `contact.css`, `footer.css` to consume tokens; delete dead rules the audit flagged.
- New: `app/work.css`, `app/insights.css` for the new sections/pages.
- Keep the import chain in `globals.css`.

## 9. Out of scope / deferred

- EN + Bahasa Malaysia i18n.
- Real (named or factual) case-study data — anonymized placeholders until the user supplies approved facts.
- An ongoing editorial/blog program (structure + seed posts only).
- Backend/API changes beyond what new pages require.

## 10. Success criteria

- All routes build and statically generate; no TypeScript errors.
- No render-blocking font request; `prefers-reduced-motion` respected; body contrast ≥ 4.5:1.
- Font sizes and colors come from tokens (no hardcoded `Manrope, sans-serif` or off-scale px).
- Booking + contact funnels remain functional end-to-end.
- `/work` and `/insights` exist; `/products` shows VIGOR ESG as Live; `/privacy`, `/terms`, custom 404, sitemap, robots all present.
- Homepage visually matches the approved Spine board, with A's instrument panel and B's editorial stats integrated.
