# Vigor website — premium-redesign audit

**Date:** 2026-06-12 · **Method:** 25-agent workflow — 12 dimension auditors, 12 adversarial verifiers, 1 completeness critic · **Scope:** full codebase + live site (thevigor.co)

**198 verified findings** — 31 high · 100 medium · 67 low (6 draft findings rejected during verification)

## Executive summary

Eight themes dominate the findings:

1. **The conversion funnel is partially broken in production.** The homepage closing CTA panel never becomes visible (orphaned `.reveal` with no observer), both `tel:` links drop a digit vs the displayed number, the booking scheduler computes the wrong date for UTC+ users (Malaysia is UTC+8), confirmation emails send from Resend's sandbox address and are silently rejected, and video-call bookings promise a Google Meet link that nothing generates.
2. **SEO identity crisis.** All metadata, canonicals, and og:image URLs point to `vigordigital.org` — a domain the site no longer serves on — so every page canonicalizes to a dead-domain URL and social shares are broken site-wide.
3. **Mobile users cannot reach key pages.** The mobile drawer links to `/capabilities` and `/solutions` (404s), omits all six industry landing pages that the desktop mega menu has, and its CTAs are bare hash anchors that no-op everywhere except the homepage.
4. **Accessibility is systemically below the bar a government buyer would test.** Body text on dark surfaces sits below 4.5:1 contrast, `prefers-reduced-motion` is ignored by the entire animation layer, no overlay manages focus, and carousel controls are wrapped in `aria-hidden`.
5. **The design-token system exists but is bypassed.** Hardcoded font stacks (~93 occurrences), ~148 off-scale px font sizes, 23 distinct letter-spacing values, and three competing page containers mean the documented system in `tokens.css` isn't what renders.
6. **AI-startup visual fingerprints.** Purple-gradient-clipped headlines, violet-on-dark everything, generic card patterns — exactly what the Palantir/McKinsey direction needs to shed.
7. **Procurement-credibility gaps.** No privacy policy or terms anywhere (PDPA exposure for a gov-facing Malaysian firm), inconsistent claims about government relationships, and a product whose status contradicts itself between pages.
8. **Lead APIs are abusable.** `/api/book` works as an unauthenticated outbound email relay to arbitrary addresses with zero rate limiting.

The full table of contents follows; every finding includes file:line evidence and a concrete fix, verified adversarially against the codebase.

## Severity summary by dimension

| Dimension | High | Medium | Low | Rejected |
|---|---|---|---|---|
| Typography | 1 | 7 | 5 | 0 |
| Color and surfaces | 1 | 8 | 4 | 1 |
| Layout | 2 | 7 | 4 | 1 |
| Interactivity and states | 1 | 8 | 5 | 1 |
| Content and copy | 3 | 8 | 7 | 0 |
| Component patterns and iconography | 1 | 12 | 5 | 0 |
| Code quality | 5 | 12 | 11 | 0 |
| Strategic omissions | 2 | 7 | 1 | 0 |
| Performance | 2 | 5 | 8 | 1 |
| Accessibility | 5 | 8 | 6 | 0 |
| Responsive and mobile | 3 | 6 | 6 | 1 |
| SEO and live site | 2 | 5 | 3 | 1 |
| Completeness critic (additional) | 3 | 7 | 2 | — |

## Typography

#### 1. Fonts loaded via render-blocking Google Fonts <link> instead of next/font (no preconnect)

**🔴 HIGH** · `app/layout.tsx:71-74`

```
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
```

**Fix:** Replace with next/font/google (Manrope + JetBrains_Mono) so fonts are self-hosted, subset, preloaded, and CLS-free with automatic size-adjusted fallbacks. If keeping the <link>, at minimum add <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""> — currently every page pays a 2-hop third-party request chain before text settles.

*Verification: Verified link at layout.tsx:71-74; grep across app/, components/, public/ finds zero preconnect, zero next/font, zero @font-face — no mitigation anywhere.*

#### 2. Animated hero stat counters use proportional figures — digits jitter during count-up

**🟡 MEDIUM** · `app/liveboard.css:286-295`

```
.lb-stat-v { font-family: Manrope, sans-serif; font-size: clamp(24px, 3.4vw, 34px); font-weight: 800; ... } /* no tnum; HeroLiveBoard.tsx:37-41 animates the value over 1.2s via useMotionValue/useTransform */
```

**Fix:** Add font-variant-numeric: tabular-nums (or font-feature-settings: "tnum" 1, "lnum" 1) to .lb-stat-v so the motion-animated count-up (components/HeroLiveBoard.tsx StatCounter) doesn't reflow horizontally on every frame. The codebase already does this correctly for .sf-stat .v (app/inline.css:527) and .stat-numeral (app/tokens.css:257) — apply the same to the live counter and to .hd-metric-v (liveboard.css:133-143).

*Verification: Verified .lb-stat-v at liveboard.css:286-295 with no tnum, count-up animation at HeroLiveBoard.tsx:37-41 (cited 38-41, off by one); repo-wide grep confirms tnum exists only on .stat-numeral and .sf-stat .v, neither of which applies here.*

#### 3. No text-wrap: balance/pretty anywhere — large headlines wrap with orphans

**🟡 MEDIUM** · `app/inline.css:397-406`

```
.hero-headline { font-size: clamp(48px, 7vw, 96px); ... max-width: 14ch; } /* grep for "text-wrap" across app/, components/ returns zero matches */
```

**Fix:** Add text-wrap: balance to all display/headline classes (.hero-headline, .section-head h2 site.css:259-268, .cta-panel h2 inline.css:868-878, .contact-title contact.css:44-52, .ind-title industries.css:56-64, .manifesto-body .quote inline.css:824-833) and text-wrap: pretty to body/lede paragraphs. With ch-capped multi-line 96px headlines, a single orphaned word is highly visible at this scale.

*Verification: Verified zero text-wrap matches repo-wide and all cited headline classes at cited lines; corrected one class name — industries.css uses .ind-title (56-64), not .ind-hero-title.*

#### 4. Token font stacks bypassed — 'Manrope, sans-serif' hardcoded ~50 times, losing the full fallback stack

**🟡 MEDIUM** · `app/globals.css:40, 89, 154, 236, 263, 327, 361, 398`

```
.utility-bar { ... font-family: Manrope, sans-serif; } /* tokens.css:114-119 defines --font-sans/--font-mono with full system fallbacks, but globals/contact/industries/products/liveboard/carousel/footer.css hardcode the family */
```

**Fix:** Replace every literal 'Manrope, sans-serif' (52 occurrences) and '"JetBrains Mono", monospace' (41 occurrences) with var(--font-sans) / var(--font-mono), which are used only 37 times today — also in JSX inline SVG styles (app/page.tsx:64, 82-83, 94, 271-278, 303-313). The hardcoded stacks drop the metric-compatible fallbacks (-apple-system, Segoe UI, Helvetica Neue) defined in tokens.css, worsening FOUT rendering, and make a future font swap a 9-file find-and-replace.

*Verification: Verified all 8 globals.css lines and the census (52 Manrope / 41 JetBrains hardcoded vs 37 var() uses); corrected one detail — MegaMenu.tsx has no hardcoded fontFamily (only fontSize), so it was dropped from the recommendation while page.tsx inline styles were confirmed.*

#### 5. Modular type scale abandoned — dozens of off-scale hardcoded px sizes fragment the hierarchy

**🟡 MEDIUM** · `app/tokens.css:129-146`

```
/* Modular scale 1.25 ... --text-xs:12px ... --display-xl:128px */ — but page CSS census: 11px×34, 10px×20, 10.5px×5, 9.5px×4, 12.5px×3, 13.5px×3, 14.5px×1, 15px×6, 17px×2, 22px×5, 26px×2, 28px×2
```

**Fix:** Re-map the ad-hoc sizes in inline.css, liveboard.css, contact.css, industries.css, products.css, carousel.css, footer.css onto the --text-*/--display-* tokens (extend the scale with one micro step, e.g. --text-2xs: 11px, if needed). Today font-size: var(--*) appears 28 times vs ~148 hardcoded px declarations plus ~20 hardcoded clamps, so the documented 1.25 scale exists only in tokens.css and the visual hierarchy drifts per page.

*Verification: Census re-run and verified: 28 var() font-sizes vs 148 fixed-px declarations + ~20 px-based clamps; the draft's per-size counts match exactly (14.5px appears once, in carousel.css:236).*

#### 6. Sub-10px all-caps micro-type (9px–9.5px) below legibility floor

**🟡 MEDIUM** · `app/liveboard.css:96-107, 279-285, 306-313, 322-330`

```
.lb-stat-k { font-family: "JetBrains Mono"; font-size: 9.5px; letter-spacing: 0.18em; text-transform: uppercase; } /* also MegaMenu.tsx:59,73 fontSize: 9 for LIVE/preview badges */
```

**Fix:** Raise all label type to an 11px minimum (10px absolute floor for badges). 9–9.5px uppercase mono with 0.18em tracking is unreadable on low-DPI displays and signals cramped, not premium — government/enterprise buyers skew toward older screens and accessibility audits. Affected: liveboard stat keys (.lb-stat-k), section labels (.lb-section-label), feed tags (.lb-feed-tag), panel tags (.hd-panel-tag), MegaMenu status chips, and the 10px tags in inline.css:136-143, 192-205, 220-222.

*Verification: Verified all four 9.5px liveboard selectors (line ranges corrected slightly: 96-107, 306-313, 322-330), fontSize: 9 at MegaMenu.tsx:59 and 73, and the 10px inline.css tags; no media query or zoom rule mitigates them. Second badge is 'preview', not 'DESIGN'.*

#### 7. Two competing eyebrow systems: 0.32em tracked sans vs 0.12-0.18em tracked mono on the same pages

**🟡 MEDIUM** · `app/site.css:231-242`

```
.eyebrow-violet { letter-spacing: var(--tracking-widest); /* 0.32em */ text-transform: uppercase; } vs .contact-eyebrow (contact.css:22-35): JetBrains Mono 0.18em, and .hr-prefix (inline.css:33-37): mono 0.12em
```

**Fix:** Pick one eyebrow standard and tokenize it. The homepage hero uses 0.32em-tracked Manrope (.hero-eyebrow, inline.css:377-389) while the hero rotator directly below it uses 0.12em-tracked mono (.hr-prefix); section eyebrows are 0.32em but every card/page eyebrow is 0.16-0.18em mono. The CSS census shows 23 distinct letter-spacing values with --tracking-* tokens used only 15 times — consolidate onto --tracking-wider (0.16em) and retire 0.32em, which gaps badly at 11-12px.

*Verification: Verified all four eyebrow selectors at corrected lines and re-ran the census: exactly 23 distinct letter-spacing values; tracking-token usage corrected from 12 to 15.*

#### 8. All-caps uppercase mono labels saturate every component level, diluting hierarchy

**🟡 MEDIUM** · `app/inline.css:111-115, 191-205, 216-223, 569-576, 703-710, 842-848`

```
.ind-num, .proj-cat, .proj-status, .proj-foot, .arm-num, .product-mark, .manifesto-attr — all { font-family: var(--font-mono); text-transform: uppercase; letter-spacing: 0.12-0.18em; font-size: 10-11px }
```

**Fix:** Reserve the uppercase-mono treatment for one role (e.g. section eyebrows + status badges) and demote the rest (card footers, attributions, metric keys) to sentence-case --text-sm at --weight-medium with normal tracking. When the eyebrow, the card number, the tag pills, the status chip, AND the card footer are all caps-mono-tracked, the device stops signalling anything — a known tell of template-grade dark-tech design.

*Verification: All seven selectors verified as uppercase mono 10-11px at the cited lines (added .manifesto-attr's actual range 842-848); distinct from the eyebrow-consistency and micro-size findings since it targets role saturation, not tracking or legibility.*

#### 9. Long-form copy exceeds ~65ch readable measure on product, industry, and Gemini sections

**⚪ LOW** · `app/products.css:163-169`

```
.prod-deep-desc { font-size: 16px; line-height: 1.65; max-width: 70ch; } /* also .ind-faqs max-width: 78ch (industries.css:336-341) with 15px answers (.ind-faq-a, industries.css:366-371); .gem-title p 16px in a 720px container ≈ 84ch (gemini.css:9-32) */
```

**Fix:** Cap reading copy at 60-65ch: tighten .prod-deep-desc to 62ch, .ind-faqs to 65ch (FAQ answers at 15px across a 78ch container are the worst offender), and give .gem-title p an explicit max-width: 60ch. The rest of the site is well-disciplined (52ch/56ch), so these three read as lapses.

*Verification: All three max-widths verified; corrected two details — FAQ answers are 15px (industries.css:366-371), the 13.5px the draft cited at 329-330 is .ind-engineer-fineprint, and .ind-faqs starts at line 336, not 337.*

#### 10. JetBrains Mono 600 used but only weights 400/500/700 are loaded — browser synthesizes the weight

**⚪ LOW** · `app/liveboard.css:166-169`

```
.hd-chip { font-family: "JetBrains Mono", monospace; font-size: 10px; font-weight: 600; ... } /* layout.tsx:72 loads JetBrains+Mono:wght@400;500;700 only */
```

**Fix:** Change .hd-chip to font-weight: 700 (or 500), or add 600 to the JetBrains Mono request. An unloaded weight gets faux-bolded or snapped to a neighbor depending on the browser, so the chips render inconsistently. Same audit applies if anyone uses tokens --weight-extralight/--weight-light (tokens.css:121-122) — Manrope 200/300 are not loaded either.

*Verification: Verified .hd-chip is the only mono-600 use in the codebase, no @font-face or second font source exists, and the Google Fonts URL omits mono 600; HeroSubRotator's fontWeight 600 inherits Manrope, which does load 600.*

#### 11. Same-size display headlines render with different tracking and weight (Gemini section vs hero)

**⚪ LOW** · `app/gemini.css:19-26`

```
.gem-title h2 { font-size: clamp(48px, 8vw, 96px); line-height: 1; letter-spacing: -0.02em; } /* no font-weight — inherits 700 from the h2 element rule at tokens.css:232; hero at the same 96px uses 800 / -0.04em (inline.css:399-402) */
```

**Fix:** Align .gem-title h2 with the display standard: font-weight: var(--weight-extrabold) and letter-spacing: var(--tracking-tighter) (-0.04em), matching .hero-headline, .contact-title, and .ind-title. Two 96px headlines two scrolls apart with visibly different weight and letterfit undermines the engineered-precision positioning.

*Verification: Verified .gem-title h2 declares no font-weight and tokens.css:232 sets h2 to --weight-bold (700), while .hero-headline is extrabold/-0.04em — the inconsistency is real and unmitigated.*

#### 12. 280px footer watermark has positive +0.06em tracking — display-scale text should track negative

**⚪ LOW** · `app/footer.css:118-135`

```
.ace-footer-mark { font-family: Manrope, sans-serif; font-weight: 800; font-size: clamp(140px, 18vw, 280px); letter-spacing: 0.06em; ... }
```

**Fix:** At 280px, +0.06em inserts ~17px between letters, making the watermark read as loosely typeset text rather than a wordmark. Either set letter-spacing to a display value (-0.02em to -0.04em) consistent with every other large headline, or replace the live-text watermark with the actual VIGOR logo SVG (public/assets/vigor-full-logo.svg) so brand letterfit is exact.

*Verification: Verified the rule exactly at footer.css:118-135 and confirmed public/assets/vigor-full-logo.svg exists; no media query overrides the tracking.*

#### 13. Dead weight tokens: --weight-extralight/--weight-light defined but those Manrope weights are never loaded

**⚪ LOW** · `app/tokens.css:121-122`

```
--weight-extralight:   200;
  --weight-light:        300; /* layout.tsx:72 loads Manrope:wght@400;500;600;700;800 */
```

**Fix:** Either remove the 200/300 tokens or load those weights (ideally via next/font with a variable axis, which gets all weights in one file). As-is they are a silent footgun: any future use renders a synthesized thin weight that looks broken in Manrope. Moving to the Manrope variable font would also let the 500/600 mid-weights breathe without extra requests.

*Verification: Verified tokens defined at tokens.css:121-122, referenced nowhere else in app/ or components/, and absent from the only font request (layout.tsx:72).*

## Color and surfaces

#### 1. Purple-gradient-clipped headline text repeated across the site — the AI-startup fingerprint

**🔴 HIGH** · `app/inline.css:407-412`

```
.hero-headline .accent { background: linear-gradient(110deg,#FFFFFF 0%,#B584F0 30%,#6A0DDD 65%,#4A0AA0 100%); background-clip: text; color: transparent; } — same device at contact.css:53-58, industries.css:65-70 and 98-104, liveboard.css:138-144, footer.css:126-132, inline.css:806-813, HeroSubRotator.tsx:37-40, HeroHeadline.tsx:46-50
```

**Fix:** White-to-violet gradient-clipped text on black is the most recognizable generic-AI-site tell, and it appears in 10 locations (hero headline, hero rotator, hero badge, contact title, industry titles, industry metrics, liveboard metrics, footer watermark, manifesto numerals). Keep the brand gradient for one signature surface (the CTA panel) and set headline accents in flat brand violet or solid white — this matters doubly for government/enterprise credibility.

*Verification: All 10 gradient-clip text locations verified by grep for background-clip:text/backgroundClip; line ranges corrected slightly (industries.css second instance is 98-104, liveboard 138-144, footer 126-132, inline second 806-813); pervasiveness justifies high.*

#### 2. Pure #000000 page canvas and section backgrounds site-wide

**🟡 MEDIUM** · `app/site.css:91-96`

```
body { background: var(--vigor-black); ... } with tokens.css:19 --vigor-black: #000000; repeated on .hero (inline.css:342), .arms (535), .capabilities (622), .industries-section (84), .projects-section (148), .products (674), .manifesto (783), .cta-section (854), .contact-main (contact.css:3-4), .ind-main (industries.css:3-4)
```

**Fix:** Move the page canvas and all flat section fills to the already-defined --bg-surface-inverse (#0B0A10, tokens.css:49) or one new violet-cast near-black token. Reserve #000000 for gradient endpoints; pure black reads harsh next to the violet atmosphere and crushes OLED contrast.

*Verification: All cited rules verified verbatim; downgraded high→medium because tokens.css:46 intentionally maps --bg-canvas-inverse to pure black (so it reads as a deliberate token choice, no brand book in repo to contradict it) and most hero/product/footer sections layer radial washes over the flat black.*

#### 3. Fragmented dark-surface palette: ~15 ad-hoc near-black hexes with conflicting hue casts

**🟡 MEDIUM** · `app/products.css:9, 131, 216`

```
rgba(20,20,28,.x)/rgba(8,8,12,.x) blue-gray in products.css:9,131,216 vs violet-cast rgba(20,14,38,.85)/rgba(8,6,16,.85) (liveboard.css:223, contact.css:87,228,480,516, industries.css:87,182,299,383, footer.css:6) vs #131220 (site.css:16), #14111E (inline.css:254), #0c0c12/#08080c (globals.css:304), #0a0a0d (globals.css:220), #050507 (carousel.css:134)
```

**Fix:** Collapse all card/panel surfaces onto a 2-3 step tokenized dark ramp (e.g. --surface-1 #0B0A10, --surface-2 #14111E, --surface-3 violet-cast rgba) sharing one hue cast. Blue-gray, violet, and neutral near-blacks currently sit side by side, so adjacent cards subtly disagree in temperature.

*Verification: Every cited hex/line verified by grep; products.css uses a blue-gray pair while liveboard/contact/industries/footer use a violet-cast pair, confirming the temperature mismatch; no shared surface token exists.*

#### 4. Accent ramp lives outside the token system — #b78bff (100% sat) is the de facto accent, not the brand ramp

**🟡 MEDIUM** · `app/globals.css:332`

```
color: var(--vigor-violet-400, #b78bff); — --vigor-violet-400 is never defined (tokens.css ramp is 100/200/300/500/700/900 only, lines 28-33), so the hardcoded fallback always wins; #b78bff hardcoded 47x across 11 files (industries.css 11x, contact.css 10x, liveboard.css 8x, HeroIndustryDeck.tsx 7x, ...), #cdb1ff 8x, #c9b3ff 2x
```

**Fix:** Define --vigor-violet-400 in tokens.css and replace all hardcoded #b78bff/#cdb1ff/#c9b3ff with ramp tokens. #b78bff is a fully-saturated (100% HSL) lavender that drifts off the brand ramp; pick one slightly desaturated value (e.g. align with #B584F0) and use it everywhere.

*Verification: Token gap and 47x/8x/2x hardcode counts verified; corrected the draft's claim that --vigor-violet-300 is referenced only 2x — it is actually referenced 24x in site.css/inline.css (the older homepage styles), which strengthens the split-accent point: newer pages hardcode #b78bff while older ones use the token.*

#### 5. Off-brand hot-violet CTA gradient instead of brand violet

**🟡 MEDIUM** · `app/contact.css:364`

```
.bf .btn-primary { background: linear-gradient(180deg, #7e1ff2, #5a08c0); box-shadow: 0 12px 32px rgba(106,13,221,0.42) ... } — repeated verbatim at contact.css:537 (.about-cta-btn) and industries.css:131 (.ind-cta-btn)
```

**Fix:** Primary CTAs elsewhere use flat --vigor-violet with --vigor-violet-700 hover (site.css:196-204). These three buttons invent two new violets (#7e1ff2 hotter/brighter than brand #6A0DDD). Unify on the existing .btn-primary token treatment so every conversion button is the same brand violet.

*Verification: All three gradient occurrences verified at the exact cited lines; #7e1ff2/#5a08c0 appear nowhere in tokens.css; site.css .btn-primary counter-example confirmed at lines 196-204.*

#### 6. Second accent color: 100%-saturation cyan introduced for the Xentr product visual

**🟡 MEDIUM** · `app/page.tsx:258-260, 278`

```
<stop offset="50%" stopColor="rgba(0,180,255,0.85)" /> ... fill="#7ED4FF">94.2%</text> — paired with inline.css:745 radial-gradient(ellipse 80% 60% at 30% 40%, rgba(0,180,255,0.22), transparent 60%) on .visual.xentr
```

**Fix:** Pure cyan (rgb(0,180,255), 100% saturation) breaks the single-accent violet system on the homepage. Recolor the OEE chart and its glow with the violet ramp, or if Xentr needs its own accent, confine it to the Xentr product page, not the brand homepage.

*Verification: Exact lines verified; repo-wide grep confirms cyan appears only in these homepage Xentr-card locations (page.tsx + inline.css:745), with no tokenized cyan anywhere — it is a one-off second accent.*

#### 7. Two additional non-token greens used decoratively (live dots, LIVE badge)

**🟡 MEDIUM** · `app/contact.css:37-42`

```
.contact-eyebrow .dot { background: #4ade80; box-shadow: 0 0 10px rgba(74,222,128,0.7); } — #4ade80/#4ADE80 also at liveboard.css:256,262-263, products.css:31,54, inline.css:204, contact.css:381-383; MegaMenu.tsx:63-64 uses a third green (rgba(45,200,110,0.18) bg + #7af0a8 text)
```

**Fix:** Tokens already define --status-success: #1F8F4E (tokens.css:74) but it is referenced nowhere. Replace the Tailwind-default #4ade80 and ad-hoc #7af0a8 with one tokenized success green, and only where it carries real status meaning — decorative 'live' glow dots in eyebrows dilute the accent system.

*Verification: All occurrences verified (inline.css:204 uses uppercase #4ADE80, easy to miss in case-sensitive grep); --status-success confirmed defined at tokens.css:74 and unused anywhere else in app/ or components/.*

#### 8. Oversaturated violet/navy radial washes at high alpha define the hero atmosphere

**🟡 MEDIUM** · `app/inline.css:345-353`

```
.hero::before { background: radial-gradient(ellipse 70% 60% at 18% 35%, rgba(106,13,221,0.55) 0%, ...), radial-gradient(ellipse 60% 50% at 85% 80%, rgba(45,46,131,0.55) 0%, ...) } — full-saturation brand violet at 0.55 alpha over #000
```

**Fix:** Lower the wash alphas to ~0.18-0.28 (the levels already used in .lb-card::before at liveboard.css:235 and footer.css:61/128) or desaturate the glow toward --vigor-violet-900. Full-saturation violet should be reserved for small accents, not 70%-viewport ambient fields.

*Verification: 0.55-alpha washes verified at inline.css:350-351 (rule block 345-353, draft's 349-352 corrected); the cited 0.18-0.22 counter-examples in liveboard.css and footer.css confirmed, so the site already demonstrates the calmer level the fix proposes.*

#### 9. Zero grain/noise texture anywhere — several sections are untreated flat black

**🟡 MEDIUM** · `app/inline.css:534-537, 622`

```
.arms { background: var(--vigor-black); } .capabilities { background: var(--vigor-black); } .projects-section (inline.css:148) likewise — none has a ::before/::after atmosphere layer; repo-wide grep for noise/grain/turbulence/feTurbulence returns nothing in app/, components/, or public/
```

**Fix:** Add a single reusable film-grain layer (4-6% opacity SVG feTurbulence or tiled noise PNG on body::after, mix-blend overlay) so large dark fields stop reading as sterile vector flatness, and give the dead sections (.arms, .capabilities, .projects-section) the same faint radial atmosphere the hero/products/footer already get.

*Verification: Grep confirms zero grain/noise assets or CSS anywhere; verified .arms/.capabilities/.projects-section have no pseudo-element treatment (unlike .hero/.lb-card/.site-footer); minor caveat: the hero does have a faint 80px grid texture (inline.css:356-368), so 'depth comes only from blur glows' overstates slightly but the core claim stands.*

#### 10. Untinted pure-black box-shadows bypass the tinted shadow tokens

**⚪ LOW** · `app/liveboard.css:224-225`

```
box-shadow: 0 30px 80px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.04); — same generic rgba(0,0,0,…) at site.css:21, globals.css:36, globals.css:308, inline.css:259, contact.css:88, contact.css:229
```

**Fix:** tokens.css:190-194 defines violet-navy-tinted shadows (rgba(15,12,30,…)) and --shadow-violet, but only one rule in the codebase uses them (site.css:203). Add a dark-surface elevation token (the existing tinted tokens are too light for 0.4-0.6 alpha use) and replace the seven hardcoded rgba(0,0,0,…) shadows so elevation carries the brand cast.

*Verification: All 7 untinted shadow locations and the single --shadow-violet usage (site.css:203) verified exactly; note the existing tinted tokens max out at 0.12 alpha so a direct swap isn't equivalent — the 'new dark-surface shadow token' branch of the recommendation is the actionable path.*

#### 11. Carousel edge fade uses an undefined --page-bg variable; opaque fallback mismatches the canvas and flattens glows

**⚪ LOW** · `app/carousel.css:134-135`

```
.ac-root::before { left: 0; background: linear-gradient(90deg, var(--page-bg, #050507), transparent); } (and mirrored ::after at 135) — grep confirms --page-bg is consumed only here and defined nowhere; body canvas is #000000
```

**Fix:** Define --page-bg on :root (equal to the canvas token) or swap the opaque fade for a mask-image fade (as .marquee already does at premium.css:69-70), so the carousel edges don't stamp slightly-gray opaque bands over the section background.

*Verification: Undefined variable confirmed (only two usages, zero definitions); fallback #050507 vs #000000 canvas mismatch confirmed; the marquee mask-image counter-pattern verified at premium.css:69-70.*

#### 12. Duplicate .pop-cta surface definitions with conflicting surface colors and borders

**⚪ LOW** · `app/site.css:13-23`

```
site.css:16-17: background: linear-gradient(180deg,#131220 0%,#0B0A10 100%); border: 1px solid rgba(255,255,255,0.12) — vs inline.css:252-259: background: linear-gradient(180deg,#14111E 0%,#0B0A10 100%); border: 1px solid rgba(106,13,221,0.32), plus different max-width (520 vs 560), radius (16 vs 18), shadow, and animation
```

**Fix:** Two competing modal surface specs exist; which renders depends on @import order in globals.css (site.css line 2, inline.css line 3 — inline.css wins at equal specificity). Delete the site.css block and keep one canonical modal surface so the popup can't silently change if import order shifts.

*Verification: Both blocks verified verbatim; @import order confirmed in globals.css:1-10 (inline.css imported after site.css, so it currently wins); the blocks also conflict on width/radius/animation, not just color.*

#### 13. CTA panel hardcodes the signature gradient instead of using the existing token

**⚪ LOW** · `app/inline.css:858`

```
.cta-panel { background: linear-gradient(110deg, #FFFFFF 0%, #E5D4FB 12%, #6A0DDD 38%, #2D2E83 70%, #000000 100%); } — same stops/angle as --vigor-gradient-signature (tokens.css:82-88)
```

**Fix:** Use background: var(--vigor-gradient-signature) so the brand's one signature surface stays in lockstep with the token if the gradient is ever retuned.

*Verification: Both the hardcoded gradient (inline.css:858) and the identical token definition (tokens.css:82-88) verified; values match stop-for-stop (whitespace aside).*

<details><summary>Rejected during verification</summary>

- **Perfectly even two-stop 135deg gradients on product visuals and hero mood variant** — Evidence exists as cited, but the issue is substantially mitigated: both .visual.xentr (inline.css:743-747) and .visual.esg (748-752) already layer the recommended radial 'atmosphere' gradient as the top layer, so the 135deg two-stop is only a barely-visible base fill — the recommendation prescribes a treatment that is already applied. The third citation (body[data-hero-mood="gradient"], inline.css:5) is a non-default variant: layout.tsx:76 ships data-hero-mood="cosmic", so that rule never renders in production. What remains is a 135deg-vs-110deg angle nitpick on hidden base layers — too trivial to act on.

</details>

## Layout

#### 1. Three different page containers — nav, footer, and content gutters never align

**🔴 HIGH** · `app/globals.css:91-99 (also app/footer.css:5,22-28, app/site.css:99-108, app/tokens.css:210-213)`

```
.main-inner { max-width: 1320px; padding: 18px 28px; } / .ace-footer { padding: 80px 32px 24px } with .ace-footer-grid { max-width: 1320px } / .container-wide { max-width: var(--container-wide) /*1440px*/; padding: 0 var(--gutter-lg) /*40px*/ }
```

**Fix:** Standardize on one container (e.g. max-width 1320-1360px, 40px gutter) shared by nav .main-inner, .container-wide sections, and .ace-footer-grid so the logo, section content, and footer columns share the same left edge on every page. Expose it as a single CSS token and remove the unused --container-max (1280px) or wire it in.

*Verification: Verified all three rules and their use (components/Nav.tsx:97, components/Footer.tsx:74-75, container-wide throughout page.tsx); at 1440px viewport the left edges compute to 88px (nav), 40px (content), 60px (footer grid). --container-max is only referenced by .container, which no TSX uses.*

#### 2. Trust strip applies flex properties inline to a grid container — stacked layout never renders on desktop

**🔴 HIGH** · `app/page.tsx:119 (CSS: app/site.css:288-293, mobile override site.css:442)`

```
<div className="trust-strip-inner" style={{ flexDirection: "column", gap: 18, alignItems: "stretch" }}> vs .trust-strip-inner { display: grid; grid-template-columns: auto 1fr; gap: 48px; align-items: center; }
```

**Fix:** flexDirection is ignored on a grid container, so the intended stacked layout only appears below the 960px media query; on desktop the long nowrap label renders beside the marquee with the inline gap:18 overriding the designed 48px gap. Add a CSS variant (.trust-strip-inner--stacked { grid-template-columns: 1fr; justify-items: center; gap: 18px }) and delete the inline style.

*Verification: Confirmed inline style and grid CSS; one correction — alignItems and gap DO apply to grid containers (so the inline gap:18 and stretch actually take effect), but flexDirection is a no-op, so the stacked intent silently fails above the 960px breakpoint at site.css:442.*

#### 3. Popup CTA modal capped with 100vh — submit area clips behind mobile browser chrome

**🟡 MEDIUM** · `app/inline.css:252-264`

```
.pop-cta { ... max-height: calc(100vh - 48px); overflow-y: auto; }
```

**Fix:** Use max-height: calc(100dvh - 48px) (with 100vh fallback). On iOS Safari 100vh exceeds the visible viewport, so the bottom of this conversion-critical modal (actions/fine print) can sit under the browser bar. Same fix applies to the duplicate .pop-cta block in app/site.css:13-23 which has no max-height at all.

*Verification: Verified: zero dvh usage anywhere in app/; .pop-cta at inline.css:252 is top-level (brace balance checked, not inside a media query) and wins over the site.css duplicate via @import order in globals.css, so calc(100vh - 48px) is the effective cap for components/PopupCTA.tsx.*

#### 4. Arms cards: 'Explore services/products' CTAs not bottom-aligned across the side-by-side pair

**🟡 MEDIUM** · `app/inline.css:543-552, 608-616`

```
.arm-card { padding: 48px 40px; ... } (block layout, no display:flex) and .arm-card .arm-link { display: inline-flex; ... } with no margin-top: auto
```

**Fix:** Both .arm-card elements stretch to equal height in the 1fr 1fr grid, but their copy lengths differ (e.g. the 'Hybrid endorsed brand…' bullet wraps while its counterpart does not), so the two arm-links land at different Y positions. Make .arm-card { display: flex; flex-direction: column } and .arm-link { margin-top: auto; align-self: flex-start } — the codebase already does this correctly for .prog-card (display:flex column, products.css:217-218) with .prog-card .arm-link { margin-top: auto } at products.css:239.

*Verification: Verified .arm-card has no flex layout and no margin-top:auto on the link; both cards in page.tsx:178-204 have differing copy lengths; the prog-card counter-pattern at products.css:217/239 confirmed exactly.*

#### 5. Perfectly symmetrical, identical 128px/128px padding on every homepage section

**🟡 MEDIUM** · `app/site.css:245-248`

```
.section { padding: var(--space-32) 0; position: relative; } /* --space-32 = 128px (tokens.css:175); applied to industries, projects, arms, capabilities, products, manifesto */
```

**Fix:** Six consecutive sections share the exact same symmetric rhythm, a generic-AI tell. Vary vertical padding by content weight (e.g. 160px before the manifesto 'moment', 96px between dense data sections) and use asymmetric top/bottom (e.g. 144px/96px) so adjacent sections compress and breathe instead of metronoming.

*Verification: Verified all six homepage <section> elements (page.tsx:128,147,165,210,229,334) use bare .section with no per-section padding overrides anywhere in app/*.css; .section-tight exists but is unused on the homepage.*

#### 6. Industry landing pages run on cramped 64px/48px section padding — half the homepage rhythm

**🟡 MEDIUM** · `app/industries.css:151-153`

```
.ind-section { padding: 64px 0; border-top: 1px solid rgba(255, 255, 255, 0.06); } .ind-section-tight { padding: 48px 0; } .ind-section-head { margin-bottom: 32px; }
```

**Fix:** These are the conversion landing pages for government/enterprise buyers, yet sections get 64px (48px tight) versus the homepage's 128px — they read dense and downmarket. Raise to ~96-120px with a 48-56px head margin, and keep the rhythm consistent with the homepage so the brand feels like one system.

*Verification: Verified at exactly the cited lines; no other rule widens .ind-section padding, and app/industries/[slug]/page.tsx applies ind-section-tight to three sections.*

#### 7. Equal-card grid monotony: 3-up and 4-up uniform card rows with no featured or spanning item

**🟡 MEDIUM** · `app/inline.css:168-172 (also app/industries.css:243-247, app/contact.css:430-434)`

```
.proj-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; } / .ind-projects { repeat(3, minmax(0,1fr)) } / .contact-alt-grid { repeat(4, minmax(0,1fr)) }
```

**Fix:** The projects wall, industry case rows, and contact methods are all identical-size cells — the most generic AI layout. Let the flagship project span 2 columns (grid-column: span 2) or adopt a bento pattern with one tall feature per filter view; on industry pages make the headline case study larger than the two supporting ones.

*Verification: All three grid rules verified at the cited lines; the only grid-column spans in the codebase are responsive full-width collapses (footer brand, prod-feature), so no featured/spanning card exists anywhere.*

#### 8. Zero overlap or layering depth — every section is a flat, full-width stacked stripe

**🟡 MEDIUM** · `app/page.tsx:116-363`

```
Hero, trust strip, and six sections all render as <section><div className="container-wide"> stripes; grep confirms no negative margins (margin: -*, margin-top: -*, margin-bottom: -*) exist anywhere in app/*.css.
```

**Fix:** Introduce z-axis composition at 1-2 seams: pull the trust strip or hero deck up over the hero's bottom edge with a negative margin, let the CTA panel straddle the boundary into the footer, or float the manifesto numeral across its section edge. Even one overlapping element breaks the flat-stack template feel.

*Verification: Verified by grep: zero negative margins in any app/*.css file and every homepage section follows the same section>container-wide stripe pattern; only decorative element is the in-footer .ace-footer-mark (footer.css:118).*

#### 9. Identical section-head template (eyebrow + h2 left, lede right) repeated five times down the homepage

**🟡 MEDIUM** · `app/page.tsx:130-137, 149-156, 167-174, 212-219, 231-238`

```
<div className="section-head reveal"><div className="left"><div className="eyebrow-violet">…</div><h2>…</h2></div><div className="right"><p className="lede">…</p></div> — same structure in all 5 sections
```

**Fix:** Keep the 1fr/2fr head for two sections, then vary: a full-width centered head for the capabilities carousel, a stacked left-only head for projects, and fold the products intro into the first product card. Premium sites change the header geometry as the narrative shifts; this repeats one grid verbatim.

*Verification: Verified all five section-head blocks at lines 130, 149, 167, 212, 231 carry the identical left/eyebrow-violet/h2 + right/lede structure on the shared 1fr/2fr grid (site.css:251-255).*

#### 10. prod-cols fixed 320px aside squeezes the three fluid columns to ~180-240px on 1081-1280px viewports

**⚪ LOW** · `app/products.css:2-10, 113-116`

```
.prod-cols { grid-template-columns: repeat(3, minmax(0, 1fr)) 320px; gap: 28px; padding: 36px; } @media (max-width: 1080px) { .prod-cols { grid-template-columns: 1fr 1fr; } }
```

**Fix:** At a common 13" laptop width the three product columns get ~180-240px each, forcing heavy wrapping beside a roomy fixed aside. Move the 2-column breakpoint up to ~1280px, or use minmax(220px, 1fr) columns with the feature aside dropping below first.

*Verification: Verified rules at cited lines and recomputed: inside container-wide at an 1100px viewport the three fluid columns get ~180px each (1020 content − 74 card padding/border − 320 aside − 84 gaps = ~542/3), confirming the squeeze band.*

#### 11. ind-others 5-up equal row stays 5 columns down to 920px — pills cramp and wrap

**⚪ LOW** · `app/industries.css:402-406, 431-434`

```
.ind-others { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; } @media (max-width: 920px) { .ind-others { grid-template-columns: repeat(2, 1fr); } }
```

**Fix:** Between 920-1100px each cell is ~160-175px including 36px total horizontal padding (.ind-other padding: 16px 18px), so 14px-semibold labels like 'Manufacturing' collide with the arrow or wrap to two lines while neighbours stay one line. Use grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)) or step 5→3→2 columns.

*Verification: Verified both rules at the cited lines; .ind-other (line 407) confirms 16px 18px padding plus a 14px arrow with 8px gap, leaving roughly 115-125px of text room per cell just above the 920px breakpoint.*

#### 12. Page-level layout overridden with inline styles instead of layout variant classes

**⚪ LOW** · `app/products/page.tsx:81-92`

```
<section className="hero" style={{ minHeight: "auto", paddingTop: 120, paddingBottom: 60 }}> ... <h1 className="hero-headline" style={{ maxWidth: 980 }}> <p className="hero-sub" style={{ maxWidth: 720 }}>
```

**Fix:** Create a .hero--compact modifier (padding: 120px 0 60px) and width modifiers in CSS. Inline pixel layout in JSX sits outside the stylesheet system, so future responsive rules can only override it with !important, and it forks the hero into two sources of truth. Same pattern at app/page.tsx:119 (trust strip) and app/career/page.tsx:97 (marginTop: 32).

*Verification: Inline styles verified verbatim at products/page.tsx:81-92 and the cross-references check out; one correction — no existing media query adjusts .hero's CSS padding (inline.css:341 is the only padding rule), so the draft's specific 'mobile media queries already reduce .hero padding' rationale was replaced with the maintainability argument.*

#### 13. Ad-hoc border-radius values (22/18/14/12/10px) on sibling cards instead of the radius tokens

**⚪ LOW** · `app/industries.css:181, 251, 344, 382, 414 (also app/contact.css:85, app/products.css:7)`

```
.ind-qual { border-radius: 18px } .ind-project { border-radius: 14px } .ind-faq { border-radius: 12px } .ind-cta-panel { border-radius: 22px } .ind-other { border-radius: 10px } — tokens.css:179-186 defines --radius-xs..pill
```

**Fix:** Cards sitting in the same vertical flow on one page carry five different corner radii, none drawn from the existing --radius-* scale (app/tokens.css:179-186). Map card geometry to two steps (e.g. --radius-xl for panels, --radius-md for inner items) so the page reads as one engineered system.

*Verification: All values verified as hardcoded px (no var() radius usage in industries.css); corrected lines — .ind-faq radius is at 344 (not 345) and .ind-cta-panel's 22px is at 382 (the cited 412-414 covers only .ind-other's 10px).*

<details><summary>Rejected during verification</summary>

- **body uses min-height: 100vh instead of 100dvh** — Evidence exists at app/site.css:94, but the issue has no practical effect: it is min-height (not height) on a body whose dark background propagates to the canvas regardless, and every page's content already exceeds one viewport, so 100vh overshoot on mobile is invisible. Too trivial to act on, and the one place the vh/dvh distinction genuinely matters (the popup modal) is already covered by its own confirmed finding.

</details>

## Interactivity and states

#### 1. Mobile drawer nav links point to non-existent routes (404)

**🔴 HIGH** · `components/Nav.tsx:170-174`

```
navItems={[ { label: "Capabilities", href: "/capabilities" }, { label: "Solutions", href: "/solutions" }, ...UTILITY_NAV ]} — app/ contains only about, api, career, contact, industries, products; no capabilities or solutions route
```

**Fix:** Point the drawer items to the real targets (/#capabilities and /#industries, or the mega-menu destinations like /industries/* and /products), or create the missing pages. Every mobile visitor who taps the first two nav items currently lands on a 404.

*Verification: Verified: no app/capabilities or app/solutions page, no redirects in next.config.mjs, no middleware.ts; lib/menus.ts confirms the desktop mega menu routes these labels to /#capabilities and /industries/* instead. Line corrected 168-175 -> 170-174.*

#### 2. No :focus-visible styles anywhere on the site

**🟡 MEDIUM** · `app/site.css:181-195`

```
grep ':focus-visible' across app/ and components/ returns 0 matches. The only :focus rules are input/select field borders (contact.css:304, site.css:61, inline.css:307); .btn, .sch-slot, .proj-filter, .main-link, .get-started etc. define :hover only
```

**Fix:** Add a global rule, e.g. :focus-visible { outline: 2px solid var(--vigor-violet-300); outline-offset: 2px; }, plus tailored rings for pill buttons and cards, so keyboard focus matches the brand instead of relying on UA defaults.

*Verification: Confirmed zero :focus-visible rules, but downgraded high -> medium: no global outline reset exists on buttons/links (outline:none/0 only on form inputs that get replacement focus borders), so modern-browser default focus rings still render — this is a polish/branding gap, not a lost-focus blocker.*

#### 3. No current-page indication in the nav

**🟡 MEDIUM** · `components/Nav.tsx:85-91`

```
{UTILITY_NAV.map((u) => (<a key={u.label} href={u.href}>{u.label}</a>))} — no usePathname/aria-current anywhere in the repo; the only active style (.nav-links a.active, site.css:155-161) belongs to the legacy .nav hidden by 'display: none !important' (globals.css:14)
```

**Fix:** Use usePathname() to set aria-current="page" and an active class on the matching utility link (and highlight Solutions when on /industries/*). Style it with the existing violet underline treatment from the dead .nav-links a.active rule.

*Verification: Verified: grep for usePathname/aria-current returns 0 matches in app/ and components/; .nav-links a.active confirmed at site.css:155-161 and .nav { display:none !important } at globals.css:14.*

#### 4. Mobile drawer CTAs use bare hash anchors that break off the home page

**🟡 MEDIUM** · `components/MobileDrawer.tsx:69-75`

```
<a className="btn btn-primary" href="#contact" onClick={onClose}>Start a project</a> ... <a className="btn btn-ghost" href="#industries" onClick={onClose}>Explore industries</a>
```

**Fix:** Change to /#contact and /#industries (or /contact). The drawer renders on every page; on /contact, /about, /career, /products and /industries/* there is no #contact or #industries element, so tapping the primary CTA silently does nothing.

*Verification: Verified: id="contact" (line 350) and id="industries" (line 128) exist only in app/page.tsx; no other page defines these ids, so the bare anchors are dead everywhere except the home page.*

#### 5. Featured product 'Open' link targets a wrong anchor id

**🟡 MEDIUM** · `app/products/page.tsx:124`

```
<a className="prod-feature-link" href="#xentrai"> — but the deep-dive section id is generated by slug("Xentr.AI") = "xentr-ai" (id={slug(p.name)} at line 140; slug() at line 238 replaces non-alphanumerics with '-')
```

**Fix:** Change href to "#xentr-ai" or generate it with the same slug() helper. The featured-card CTA — the most prominent link in the products overview — currently does nothing when clicked.

*Verification: Verified: slug() lowercases and maps '.' to '-', so 'Xentr.AI' -> 'xentr-ai'; grep confirms '#xentrai' appears nowhere as an id, only in this href.*

#### 6. Language pill is a dead control with dropdown affordance

**🟡 MEDIUM** · `components/Nav.tsx:78-84`

```
<button type="button" className="lang-pill" aria-label="Language"><Image .../><span>English</span><svg ...caret.../></button> — no onClick, no menu; globals.css:51-69 gives it cursor:pointer and a hover state
```

**Fix:** Either wire a real locale switcher (with open/close state and BM/EN options) or render it as a non-interactive badge without the button cursor and caret. A button that shows a chevron but never responds reads as broken to enterprise evaluators.

*Verification: Verified: .lang-pill referenced only in Nav.tsx and globals.css; no click handler, state, or external querySelector wiring exists, yet CSS gives it pointer cursor + hover affordance.*

#### 7. Project filter toggles cards with instant display:none — no transition

**🟡 MEDIUM** · `components/Projects.tsx:235-239`

```
className={`proj-card${visible ? "" : " hidden"}`} ... style={visible ? undefined : { display: "none" }} (plus .proj-card.hidden { display: none; } in app/inline.css:224)
```

**Fix:** Animate filtering: wrap cards in motion components with layout + AnimatePresence (fade/scale 200-250ms) so the grid reflows smoothly instead of snapping. This is the flagship homepage proof section, and the abrupt jump undercuts the otherwise polished card hovers.

*Verification: Verified: article element at lines 235-239 (className 237, inline display:none 239); .proj-card.hidden confirmed at inline.css:224; no motion/AnimatePresence anywhere in Projects.tsx.*

#### 8. CSS scroll-behavior:smooth conflicts with Lenis; anchors bypass Lenis

**🟡 MEDIUM** · `app/globals.css:28`

```
html { scroll-padding-top: 130px; scroll-behavior: smooth; } while components/SmoothScroll.tsx:16-23 instantiates new Lenis({ duration: 1.15, ... }) without anchors: true
```

**Fix:** Remove scroll-behavior: smooth and enable Lenis's anchors: true (or intercept anchor clicks with lenis.scrollTo with the 130px offset) so in-page jumps (#industries, /#capabilities) use one consistent smooth-scroll engine instead of two fighting ones — Lenis's own recommended CSS forces scroll-behavior: auto while smooth scrolling is active.

*Verification: Verified both sides: globals.css:28 sets scroll-behavior:smooth and SmoothScroll.tsx:16-23 creates Lenis with no anchors option; lenis ^1.3.23 in package.json supports the anchors option. Lenis only initializes when prefers-reduced-motion is off, which is exactly when the conflict occurs.*

#### 9. Pressed/active feedback only exists for .btn — all other controls lack it

**🟡 MEDIUM** · `app/site.css:195`

```
.btn:active { transform: translateY(1px); } is the only :active rule in the codebase; no whileTap anywhere; .get-started (globals.css:165), .sch-slot (contact.css:209), .sch-day (contact.css:155), .hd-tab (liveboard.css:49), .proj-filter (inline.css:162), .main-link (globals.css:130), .ac-card (motion.button, AppleCarousel.tsx:70) have hover only
```

**Fix:** Add :active states (transform: scale(0.98) or translateY(1px), ~80ms) to the pill CTAs, scheduler slots/days, deck tabs, filters, carousel cards (whileTap on the motion.button) and icon buttons so clicks feel acknowledged, matching the premium hover language already in place.

*Verification: Verified: grep ':active' across all CSS returns exactly one rule (site.css:195) and grep whileTap returns 0; every listed control confirmed hover-only at the cited locations.*

#### 10. Submit button has no disabled styling in popup form

**⚪ LOW** · `components/PopupCTA.tsx:178-180`

```
<button className="btn btn-primary" type="submit" disabled={submitting}> — .btn in app/site.css:181-195 has no :disabled rule; the only disabled styles are .bf .btn:disabled (app/contact.css:362, scoped to the booking form) and .ac-arrow:disabled (carousel.css:163, carousel arrows)
```

**Fix:** Add a generic .btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; } so the popup's submitting state visibly mutes the button like the booking form does.

*Verification: Verified: grep ':disabled' returns only the .bf-scoped and .ac-arrow rules, neither of which matches the popup's .btn; the submitting state changes only the label text.*

#### 11. Drawer close and burger buttons lack hover transition polish

**⚪ LOW** · `app/globals.css:187-252`

```
.nav-burger (187-199) has no transition property; .nav-burger:hover { background: rgba(255,255,255,0.08); } at 200; .mobile-drawer-close (241-252) has no :hover and no transition at all
```

**Fix:** Add transition: background 160ms ease, border-color 160ms ease to .nav-burger and give .mobile-drawer-close a hover state (e.g. background rgba(255,255,255,0.08), border-color brighten) consistent with .pc-close and .ac-modal-close.

*Verification: Verified: .nav-burger rule (187-199) lists no transition, hover at 200 snaps; .mobile-drawer-close (241-252) has neither hover nor transition; the cited consistency references exist (.pc-close:hover inline.css:277, .ac-modal-close:hover carousel.css:203).*

#### 12. FAQ accordions snap open with no animation and no hover state

**⚪ LOW** · `app/industries.css:342-371`

```
.ind-faq[open] { border-color: rgba(183,139,255,0.4); } (349) and .ind-faq-chev { transition: transform 240ms ease; } (364) are the only transitions; the <details> answer .ind-faq-a (366-371) pops in instantly; .ind-faq-q (350-362) has cursor:pointer but no :hover rule
```

**Fix:** Animate the answer reveal (grid-template-rows: 0fr -> 1fr wrapper technique, or a motion height animation) and add a subtle hover on .ind-faq-q (background rgba(255,255,255,0.03)) so the industry FAQ feels as considered as the rest of the page.

*Verification: Verified: plain <details>/<summary> in app/industries/[slug]/page.tsx:170-177 with no JS animation; grep confirms no .ind-faq-q:hover or .ind-faq:hover rule exists anywhere.*

#### 13. Popup CTA manual trigger is dead code and leaks listeners

**⚪ LOW** · `components/PopupCTA.tsx:22-35`

```
document.querySelectorAll<HTMLElement>("[data-pop-cta]").forEach((el) => { el.addEventListener("click", ...) }) — grep across app/, components/, lib/, public/ shows no element carries data-pop-cta; the effect cleanup removes only the keydown listener
```

**Fix:** Either add data-pop-cta to a visible CTA so the modal has a user-initiated path (currently it can only appear via the 120s timer), or delete the dead wiring; in both cases remove the click listeners in the effect cleanup.

*Verification: Verified: data-pop-cta matches only PopupCTA.tsx itself, and cleanup (line 34) removes only onKey — the listener leak is currently theoretical (zero matching elements) but the dead trigger path and timer-only modal are real.*

#### 14. Reveal sections depend on JS — opacity:0 with no fallback

**⚪ LOW** · `app/globals.css:427-437`

```
.reveal { opacity: 0; transform: translateY(24px); } (427-431) — visibility restored only by GSAP in components/Reveal.tsx:30-47; .reveal.is-in (432-437) exists but grep shows no code ever adds the is-in class
```

**Fix:** Add a no-JS/failed-hydration fallback (e.g. apply .reveal hiding only under html.js, or set the hidden state from gsap.set instead of stylesheet CSS) and delete the orphaned .reveal.is-in rule. If GSAP fails to load, homepage sections using .reveal stay invisible.

*Verification: Verified: 'is-in' appears only in globals.css:432, never in any TSX; Reveal.tsx animates via gsap.fromTo with ScrollTrigger only. Low is fair — SSR HTML still contains the content (crawlers unaffected), only no-JS/failed-JS visual rendering is hit.*

<details><summary>Rejected during verification</summary>

- **Hero deck progress dots animate width instead of transform** — Evidence is accurate (liveboard.css:190-200 transitions width 14px -> 24px), but the finding is too trivial to act on: a 240ms width transition on a 3px-tall dot once per 4.5s autoplay tick has imperceptible layout cost, and the suggested scaleX alternative would distort the pill's border-radius and stop sibling dots from reflowing (which the current design intends). Negligible real-world benefit.

</details>

## Content and copy

#### 1. Government-agency relationship claimed three different ways: 'accredited', 'Backed by', 'align with'

**🔴 HIGH** · `lib/cards.tsx:79`

```
"SIRIM · MIDA · MIMOS · NCER · MIDF accredited" — vs components/Footer.tsx:124 "Backed by SIRIM MIMOS MIDA NCER MIDF", app/about/page.tsx:74 "align with SIRIM, MIMOS, MIDA, NCER, and MIDF on grant-shaped R&D", and app/page.tsx:120 "Trusted by · Backed by Malaysia's innovation infrastructure"
```

**Fix:** Pick one verifiable phrasing and use it everywhere. 'Accredited' and 'Backed by' are specific, checkable claims a government procurement officer will verify; if the real relationship is grant-aligned R&D engagement, say exactly that (e.g. 'Grant-aligned R&D with SIRIM, MIMOS, MIDA, NCER, MIDF') in lib/cards.tsx:79, components/Footer.tsx:124, and app/page.tsx:120.

*Verification: All four phrasings verified at the cited lines; no shared source of truth exists for the claim, and 'accredited' is the strongest unverified wording.*

#### 2. VIGOR ESG product status contradicts itself across pages: 'In design' vs 'Live'

**🔴 HIGH** · `components/Projects.tsx:61-69`

```
Projects wall: "ESG & Carbon Reporting Platform" status: "Live" (line 63), foot2: "2026" (line 67) — but app/products/page.tsx:50 labels VIGOR ESG statusLabel: "In design", and lib/industries.ts:200-202 tags it "GOVERNMENT · 2025" with "Q3 2025 backfilled"
```

**Fix:** Decide the true status and date of the ESG platform and make all three surfaces agree. If the platform is in design, the project card should say 'In design' or be reframed as the underlying client engagement; a buyer comparing the Products page to the project wall will spot the contradiction immediately.

*Verification: Verified all three surfaces; also HeroIndustryDeck.tsx:56-59 shows the government ESG channel with 'Q3 2025 backfilled' — four surfaces, three different status/date stories. Line corrected from 62-68 to 61-69.*

#### 3. Both tel: links are missing a digit vs the displayed phone number; footer and contact formats also differ

**🔴 HIGH** · `app/contact/page.tsx:61-63`

```
href="tel:+60111113198" (11 digits, missing trailing 1) vs displayed "+60 11-1113 1981" and wa.me/601111131981 (12 digits). components/Footer.tsx:48: href "tel:+60111131981" (11 digits, missing a middle 1) vs its own label "+6011-111 31981" (12 digits)
```

**Fix:** Canonicalise the number once (tel:+601111131981 to match the WhatsApp link and displayed number), fix both tel: hrefs, and use one display format (+60 11-1113 1981) in app/contact/page.tsx:61-62 and components/Footer.tsx:48. Tap-to-call currently dials a wrong number from every page via the footer.

*Verification: Digit counts independently verified: both hrefs are 11-digit and each drops a different '1' from the 12-digit number shown to users and used by wa.me; the two display formats also differ.*

#### 4. Raw HTML entity '&rsquo;' renders literally in a careers card heading

**🟡 MEDIUM** · `app/career/page.tsx:19, 65`

```
label: "02 · You&rsquo;ve been on the floor" (line 19) is rendered as plain JSX text via {s.label} (line 65), so visitors see the literal string "You&rsquo;ve"; only body uses dangerouslySetInnerHTML (line 68)
```

**Fix:** Replace all '&rsquo;' entities in SIGNALS with real typographic apostrophes (’) in both label and body, then drop dangerouslySetInnerHTML entirely — it exists only to decode entities that shouldn't be entities.

*Verification: Confirmed: labels render via {s.label} (JSX-escaped) so the entity shows literally on the page; bodies at lines 16/26/31 decode only because of dangerouslySetInnerHTML.*

#### 5. Hardcoded fake-live telemetry in static copy ('last sync 03s', 'OEE +2.1pt this week')

**🟡 MEDIUM** · `components/HeroIndustryDeck.tsx:37`

```
caption: "Line 03 · last sync 03s" — a static string in the CHANNELS constant; lib/industries.ts:62 likewise hardcodes "OEE +2.1pt this week · 12 lines · 42ms p99" as a permanent project meta
```

**Fix:** Remove time-anchored freshness claims from static strings. Use period-stable phrasing ('synced in seconds', 'OEE +2.1pt over baseline') or wire the value to real data. A technical buyer who visits twice and sees identical 'live' values will read the whole dashboard motif as theatre.

*Verification: Both strings verified as hardcoded constants with no data wiring anywhere in the component or lib; the deck only cycles tabs on a timer.*

#### 6. Same projects carry different years on different pages

**🟡 MEDIUM** · `components/Projects.tsx:22, 121`

```
Hospital Superapp Platform foot2 "2025" (line 22) vs lib/industries.ts:130 "HEALTHCARE · 2024" and app/about/page.tsx:75-76 'first… superapp deployment in 2024'; Xentr.AI foot2 "2024" (line 121) vs lib/industries.ts:60 "MANUFACTURING · 2025"; also Manufacturing Frontier Operator App "2025" (line 112) vs industries.ts:65 "· 2024", and F&B superapp "2024" (line 31) vs industries.ts:326 "live since 2023"
```

**Fix:** Create a single source of truth for project metadata (one lib module) and derive both the home project wall and the industry pages from it, so years, names, and metrics can never drift.

*Verification: All cited year pairs verified; verification found two additional drift instances (Manufacturing Frontier Operator App, F&B superapp 2024-vs-since-2023) confirming the structural cause.*

#### 7. Mega-menu claims 'Five disciplines' while the Capabilities section shows eight cards

**🟡 MEDIUM** · `lib/menus.ts:22`

```
lede: "Five disciplines, one engineering team. From the PLC up to the agent." — CAPABILITY_CARDS in lib/cards.tsx:161-226 defines 8 capabilities (/01–/08), and the mega menu itself lists 7 items beneath this lede
```

**Fix:** Either count correctly ('Eight capabilities, one engineering team') or drop the number. Numeric self-contradictions are the cheapest credibility leak for an engineering brand whose tagline is precision.

*Verification: Confirmed: 'Five' matches neither the 7 items in the same menu nor the 8 capability cards the CTA links to; no other file redefines the count.*

#### 8. Internal shorthand 'P/A/O/M/Q' leaked into public copy

**🟡 MEDIUM** · `app/industries/[slug]/page.tsx:127-128`

```
"Detailed case studies (P/A/O/M/Q with named engineer + outcome metric) are published as we secure customer permission."
```

**Fix:** Replace the acronym with plain language, e.g. 'Detailed case studies — problem, approach, outcome, metrics — with a named engineer are published as we secure customer permission.' No external reader can decode P/A/O/M/Q; it reads like an unfinished internal note on all six industry pages.

*Verification: Verified at the cited lines; the acronym is defined nowhere in the codebase and the template renders on all six industry pages.*

#### 9. Popup qualifies budgets in USD while every industry page qualifies in RM

**🟡 MEDIUM** · `components/PopupCTA.tsx:147-151`

```
<option>Under USD 25k</option> … <option>USD 500k+</option> — but lib/industries.ts:51, 121, 331, 401 set qualifiers as "RM 500k+", "RM 1M+", "RM 800k+", "RM 200k+"
```

**Fix:** Switch the popup budget bands to RM (or show RM with a USD hint) to match the Malaysian government/enterprise audience and the RM-denominated fit criteria on the industry pages. Mixed currencies make the qualification bar ambiguous.

*Verification: Grep confirms USD appears only in the popup and RM only on industry pages — the two qualification surfaces use different currencies with no conversion hint anywhere.*

#### 10. '12 sites' metric attributed to Penang Adventist Hospital, a single-site hospital

**🟡 MEDIUM** · `lib/industries.ts:114-116`

```
metricValue: "12", metricUnit: "sites · 2.1k flows/day", metricCaption: "Penang Adventist Hospital · since 2024"; components/HeroIndustryDeck.tsx:48 repeats "Penang · 12 sites live"; lib/industries.ts:132 repeats "12 sites" on the superapp project meta
```

**Fix:** If '12 sites' spans clinics/locations under the network, say so ('12 locations across the network'); if it is multiple customers, don't attribute it to one named hospital. Healthcare buyers know Adventist is one campus — the pairing reads as inflated.

*Verification: All three '12 sites' attributions verified in code; Penang Adventist Hospital is a single-campus hospital, so the named-customer pairing is at minimum unverifiable and reads inflated.*

#### 11. House jargon 'frontier' used throughout copy and never defined

**🟡 MEDIUM** · `lib/cards.tsx:13, 24, 28`

```
"frontier ops apps" (lib/cards.tsx:13, 28), "operator-grade frontier apps" (lib/industries.ts:42), "Cloud / Frontier transformation" (components/PopupCTA.tsx:135), "Service Frontier Field App" / "Manufacturing Frontier Operator App" (components/Projects.tsx:100, 109), "frontier ops" (lib/menus.ts:63)
```

**Fix:** Replace 'frontier' with the plain term it means (frontline/field/operator apps) or define it once. Procurement evaluators cannot map 'Cloud / Frontier transformation' to a budget line; unexplained coinage reads as AI-generated filler in otherwise concrete copy.

*Verification: Grep across components/app/lib confirms 9 occurrences in 5 files with no definition anywhere; verification adds lib/menus.ts:63 to the list.*

#### 12. 18 of 19 project cards show the same 'Live' status; a partnership is listed alongside shipped projects

**⚪ LOW** · `components/Projects.tsx:15-187`

```
Every PROJECTS entry has status: "Live" except "Microsoft Enterprise AI Partnership" (status "Partner", foot2 "2026", lines 169-177) described as "Co-engineered enterprise AI engagements"
```

**Fix:** Vary statuses honestly (Live / Delivered / Handed over / In support) or drop the badge — a uniform label carries no information and looks generated. Move the Microsoft partnership off the project wall into the About/partners narrative; it's a relationship, not a deliverable.

*Verification: Verified by counting the PROJECTS array: 19 entries, 18 'Live' + 1 'Partner' (draft said 18 total — count corrected); the uniform-badge critique stands.*

#### 13. Anonymous 'lead engineer' bios with highly specific credentials read as personas

**⚪ LOW** · `lib/industries.ts:97-101`

```
"8 years on plant floors before joining Vigor. Certified Siemens S7. Previously led OEE platform rollout at a Tier-1 automotive supplier across 14 lines." — same unnamed pattern repeats at lines 167-171, 237-241, 307-311, 377-381, 447-451 for all six industries
```

**Fix:** Add names (the fineprint on industry pages already promises them 'as the team page rolls out') or soften to team-level claims ('our manufacturing leads average 8 years on plant floors'). Specific unverifiable bios without names are the classic fake-persona pattern reviewers flag.

*Verification: Verified all six unnamed blurbs; partially mitigated by the fineprint at app/industries/[slug]/page.tsx:149-153 promising names, which justifies low rather than medium severity.*

#### 14. Solitary 'LIVE' badge on the Immersive industry in the Solutions mega menu

**⚪ LOW** · `lib/menus.ts:78`

```
{ label: "Immersive", href: "/industries/immersive", desc: "3D wayfinding, spatial, AR/VR.", status: "live" } — the only item in either menu with a status; components/MegaMenu.tsx:56-69 renders it as a green LIVE pill
```

**Fix:** Remove the status field from the Immersive menu item. Live/preview badges belong to products (Xentr.AI, VIGOR ESG), not industries; one arbitrary green LIVE pill among six verticals looks like leftover test data.

*Verification: Confirmed the badge actually renders (MegaMenu.tsx has explicit live/preview pill markup) and that no other menu item in MENUS carries a status.*

#### 15. 'Get Started' is Title Case against the site's sentence-case voice

**⚪ LOW** · `components/Nav.tsx:131`

```
<span>Get Started</span> — every other CTA is sentence case ("Run a 4-week pilot" app/page.tsx:34, "Explore industries" app/page.tsx:39, "Book a 30-min consultation" app/about/page.tsx:95, "Submit project" PopupCTA.tsx:179)
```

**Fix:** Change to 'Get started' — or better, reuse the site's concrete CTA language ('Book a consultation') since 'Get started' is the one generic-SaaS phrase in an otherwise specific voice.

*Verification: Grep confirms 'Get Started' appears only at Nav.tsx:131 and every other CTA sampled across pages is sentence case.*

#### 16. Popup eyebrow 'Let's build something' is generic filler that clashes with the operator voice

**⚪ LOW** · `components/PopupCTA.tsx:120`

```
<div className="pc-eyebrow">Let&apos;s build something</div>
```

**Fix:** Replace with copy in the established register, e.g. 'Scope a real project' or 'Four-week pilot · scoped on the call'. The vague startup phrase undercuts a popup that otherwise asks pleasingly concrete questions (budget, timeline, project type).

*Verification: Verified at line 120; the rest of the modal (project type, budget, timeline fields) is concrete, so the generic eyebrow is the outlier.*

#### 17. Footer 'Company' column links to thevigor.co — the site itself

**⚪ LOW** · `components/Footer.tsx:40`

```
{ label: "thevigor.co", href: "https://thevigor.co" } listed alongside About/Contact/Career — and curl confirms thevigor.co is this site's live deployment (vigordigital.org 301-redirects to it), while app/layout.tsx:6 sets SITE_URL = "https://vigordigital.org" and app/api/contact/route.ts:54 says "Sent from vigordigital.org"
```

**Fix:** Remove the self-referential link or repurpose the slot (e.g. LinkedIn, Xentr.AI), and settle on one public domain name in copy and metadata — the live domain is thevigor.co but layout metadataBase and the contact-email footer both claim vigordigital.org.

*Verification: Externally verified: https://thevigor.co serves this Next.js site on Vercel and vigordigital.org redirects to it, so the footer genuinely links to itself and the metadata/domain copy mismatch is real.*

#### 18. Careers reply promise is an ambiguous sentence fragment

**⚪ LOW** · `app/career/page.tsx:83-84`

```
"Send an email with three production systems you've shipped, the customer, the year, and what broke at 3am. Reply within 5 working days."
```

**Fix:** Rewrite as 'We reply within 5 working days.' As written, 'Reply within 5 working days' parses as an instruction to the candidate — following an imperative sentence ('Send an email…'), the fragment reads as a second command, the opposite of the intended commitment.

*Verification: Verified at lines 83-84; the preceding sentence is imperative, so the fragment grammatically reads as a deadline imposed on the applicant.*

## Component patterns and iconography

#### 1. Footer link farm: 11 Capabilities/Industries links all resolve to two homepage anchors

**🔴 HIGH** · `components/Footer.tsx:16-31`

```
Lines 16-20: all 5 Capabilities links href="/#capabilities"; lines 26-31: all 6 Industries links href="/#industries". Real per-industry pages exist at app/industries/[slug] with slugs manufacturing/healthcare/government/smart-city/retail/immersive (lib/industries.ts 36-386), and lib/menus.ts 63-78 already links them from the mega-menu.
```

**Fix:** Point the Industries column at the existing /industries/<slug> pages (slugs in lib/industries.ts). Trim or retarget the Capabilities column to real destinations. Apply the same fix to lib/menus.ts lines 28-44, where every Capabilities mega-menu item links /#capabilities — and delete the stale comment at menus.ts 16-17 claiming the pages "haven't been built yet" (the Solutions menu already uses them).

*Verification: Verified: footer links confirmed verbatim; counter-check confirmed all six /industries/[slug] pages exist and are linked from the mega-menu, so the footer is provably stale. Corrected line range from 13-33 to 16-31. High severity fair — footer renders site-wide and the fix is trivial.*

#### 2. Favicon is an SVG with currentColor strokes and no ICO/PNG fallback

**🟡 MEDIUM** · `app/layout.tsx:62-64`

```
icons: { icon: "/assets/vigor-logomark.svg" } at layout.tsx 62-64; public/assets/vigor-logomark.svg uses <g stroke="currentColor" ... fill="none">. find over app/ and public/ returns no favicon.ico, no app/icon.*, no PNG sizes, no apple-touch-icon; public/ contains only assets/.
```

**Fix:** Bake the brand violet into the logomark SVG (currentColor in favicon context resolves to default black and vanishes on dark tab bars), and add favicon.ico + 32/192/512 PNGs + apple-touch-icon via Next metadata or app/icon.png. Safari does not render SVG favicons, so Safari users currently get a blank tab icon.

*Verification: Verified: metadata excerpt exact at lines 62-64, SVG confirmed currentColor-stroked, and exhaustive search confirmed zero raster/ICO/apple-touch fallbacks anywhere. Medium fair.*

#### 3. Two icon systems mixed: Tabler React icons in hero deck, hand-rolled Feather-style SVGs everywhere else

**🟡 MEDIUM** · `components/HeroIndustryDeck.tsx:5-13`

```
import { IconBuildingFactory2, IconHeartbeat, IconShieldCheck, IconRoute, IconShoppingBag, IconCube3dSphere } from "@tabler/icons-react" (package.json dep ^3.41.1). Grep confirms HeroIndustryDeck.tsx is the ONLY file importing tabler; lib/cards.tsx, Nav.tsx, Footer.tsx, AppleCarousel.tsx, MobileDrawer.tsx all use inline Feather-style <svg> paths.
```

**Fix:** Pick one icon source and wrap it in a single <Icon> component with fixed size/stroke props. The Tabler glyphs in the hero deck describe the same six verticals as the hand-rolled industry-card icons (lib/cards.tsx), so the mismatch in grid/corner language is visible on the same page.

*Verification: Verified: tabler import confirmed (corrected lines 5-12 to 5-13); grep confirmed no other tabler usage and inline SVGs everywhere else. Medium fair.*

#### 4. Icon stroke widths vary across four icon weights (1.5, 1.6, 2, 2.5) plus decorative strokes at 1 and 1.2

**🟡 MEDIUM** · `lib/cards.tsx:17, 168; components/AppleCarousel.tsx 114, 162; components/HeroIndustryDeck.tsx 235, 307; app/inline.css 120, 644`

```
Tally verified exactly: strokeWidth="2" x20, "1.6" x15, "1" x6, "2.5" x4, "1.2" x1 across tsx; CSS stroke-width:1.5 on .ind-card .ind-icon (inline.css 120) and .cap-cell .ico (inline.css 644); Tabler icons get stroke={1.6} (HeroIndustryDeck.tsx 307). Caveat: the "1" and "1.2" instances are decorative illustration strokes (hero schematic, product chart SVGs, HeroIndustryDeck.tsx 194/235), not UI icons — the true icon spread is 1.5/1.6/2/2.5.
```

**Fix:** Standardize on two weights max (e.g. 1.6 for display icons at 36-56px, 2 for 14-18px UI glyphs) and enforce via a shared Icon component. Close buttons and the FAQ chevron use 2.5, carousel arrows and nav carets 2, card icons 1.6, CSS overrides 1.5 — four competing icon weights.

*Verification: Verified: every count in the tally reproduced exactly via grep. Corrected the title (draft said 'five values' then listed six) and flagged that 1/1.2 belong to decorative illustrations, not icons; the four-weight icon inconsistency stands. Medium fair.*

#### 5. Cliche/mismatched icon metaphors on flagship industry and capability cards

**🟡 MEDIUM** · `lib/cards.tsx:68-70, 92-95, 117-120, 168, 216, 224`

```
Digital Government = house glyph ("M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6", line 69), Smart City = circle + 8 radial rays (92-95), Retail = shopping bag (117-120), AI & LLM = nearly identical circle + radial rays (168), Advisory = generic person (216), Support = envelope (224). Smart City (92-95) and AI & LLM (168) are visually the same sun/sparkle motif.
```

**Fix:** Commission or compose domain-specific glyphs (audit-trail seal for government, node-grid for smart city, agent-graph for AI, SLA pulse for support). Two unrelated offerings — Smart City and AI & LLM — currently share an almost identical icon at 56px on adjacent homepage carousels.

*Verification: Verified: all six cited paths exist at the exact lines; the Smart City vs AI & LLM near-duplication confirmed by comparing path data (same circle-r3 + 8-ray construction). Medium fair.*

#### 6. Every CTA pair is the same filled-pill + ghost-pill combo (8 instances)

**🟡 MEDIUM** · `app/page.tsx:32-39, 248-251, 289-292, 357-360`

```
Hero (33-39): btn-primary + btn-ghost; product cards (249-250, 290-291) and CTA panel (358-359): btn-light + btn-ghost; MobileDrawer.tsx 70-75: btn-primary + btn-ghost; products/page.tsx 164-167 and 228-229: filled + ghost; industries/[slug]/page.tsx 71-79: btn-primary/ind-cta-btn + btn-ghost/ind-cta-ghost. Every pairing is filled pill + ghost pill.
```

**Fix:** Vary secondary-action treatment by context: text link with arrow for low-commitment actions, inline anchor for navigation, single CTA where one action dominates. The identical pill+ghost pairing in every section flattens action hierarchy.

*Verification: Verified all 8 cited instances; corrected evidence — page.tsx 248-251/289-292/357-360 and products 228-229 use btn-light (not btn-primary) + btn-ghost, but all are the same filled+ghost pattern, so the finding holds. Medium fair.*

#### 7. One generic card recipe (1px border + dark gradient fill + violet hover border + translateY lift) reused for ~12 card types

**🟡 MEDIUM** · `app/inline.css:173-186, 543-556`

```
.proj-card (inline.css 173-186): rgba-white gradient + 1px var(--border-on-dark) + radius, hover border-color rgba(106,13,221,0.5) + translateY(-2px); .arm-card (543-556) identical recipe; same pattern in .ind-qual (industries.css 178-183), .ind-project (244-258, hover violet border + translateY(-2px)), .ind-other (407-429), .prod-deep (products.css 127-135), .prog-card (212-220).
```

**Fix:** Differentiate card families by structure, not just radius: ruled-list rows for projects, numbered editorial blocks for the about cards, flat hairline cells for qualifiers. Currently every surface on the site is the same rounded violet-glow box.

*Verification: Verified: all cited selectors exist with the described recipe; industries.css line refs adjusted (.ind-qual 178-183, .ind-project 244-258, .ind-other 407-429). Medium fair given it spans every page.*

#### 8. Carousel cards open full-screen modals; capability modals just repeat the card's one-line description

**🟡 MEDIUM** · `components/AppleCarousel.tsx:131-184`

```
Line 178: {cards[active].body ?? <p>{cards[active].description}</p>} inside .ac-modal-body, plus body-scroll lock (lines 56-64). CAPABILITY_CARDS (lib/cards.tsx 161-226) define no body property, so all 8 capability modals show only the sentence already visible on the card. Used on homepage at app/page.tsx 222.
```

**Fix:** For capabilities, remove the modal — clicking a card to read the same sentence behind a scroll-lock overlay is pure friction; link cards to detail anchors or industry pages. For industry cards, the modal content duplicates the existing /industries/[slug] pages — link there instead.

*Verification: Verified: fallback at line 178 exact; confirmed CAPABILITY_CARDS carry no body field while INDUSTRY_CARDS do, and CAPABILITY_CARDS are rendered through this carousel on the homepage. Medium fair.*

#### 9. Timed marketing popup modal auto-opens after 2 minutes

**🟡 MEDIUM** · `components/PopupCTA.tsx:12-20`

```
const t = setTimeout(() => { setOpen(true); sessionStorage.setItem("vigor-pop-shown", "1"); }, 120000); (lines 15-18). Grep confirms no [data-pop-cta] trigger element exists anywhere in the codebase, so the 2-minute timer is the ONLY way the budget/timeline qualification modal ever opens. Mounted on the homepage (app/page.tsx 367).
```

**Fix:** Remove the time-triggered interception — an unprompted budget/timeline modal contradicts the 'engineered, not pitched' positioning. Convert it to an inline qualification form on /contact (Scheduler + BookingForm already exist) or wire explicit triggers.

*Verification: Verified: timer exact at 15-18, sessionStorage once-per-session guard confirmed. Counter-evidence search strengthened the finding: zero data-pop-cta triggers exist, so the dead trigger listener (lines 22-29) means the popup is timer-only. Note it is mounted on the homepage only, not all pages. Medium fair.*

#### 10. Identical 'Live' pill + green status dot stamped on 18 of 19 project cards

**🟡 MEDIUM** · `components/Projects.tsx:18-185 (status fields); app/inline.css 196-206`

```
18 of 19 PROJECTS entries have status: "Live"; the only exception is status: "Partner" at line 171. inline.css 202-205: .proj-card .proj-status::before { content:""; width:6px; height:6px; border-radius:50%; background:#4ADE80; }.
```

**Fix:** A status badge that is the same value on 18 of 19 cards is decoration, not information. Replace it with a differentiating fact per card or reserve the badge for genuinely distinct states (In production / Handed over / Partner).

*Verification: Verified with corrected count: 19 entries total, 18 'Live' + 1 'Partner' (draft said 17 of 18). Also corrected wording: the dot is static (no blink animation; the glow box-shadow belongs to .badge-status, not .proj-status). Core issue stands; medium fair.*

#### 11. Three competing primary-button systems (flat violet pill, gradient pill, bespoke nav pill)

**🟡 MEDIUM** · `app/site.css:196-204; app/industries.css 120-136; app/contact.css 363-368; app/globals.css 147-172`

```
.btn-primary{background:var(--vigor-violet)} (site.css 196-199) vs .ind-cta-btn{background:linear-gradient(180deg,#7e1ff2,#5a08c0); box-shadow:...inset 0 1px 0 rgba(255,255,255,0.18)} (industries.css 120-136) vs .bf .btn-primary{same gradient+inset} (contact.css 363-368) vs .get-started{rgba-white 1px-border ghost pill} (globals.css 147-172). Industry hero CTAs stack both classes (btn btn-primary ind-cta-btn) so the override wins there.
```

**Fix:** Consolidate to one primary-button definition in tokens/site.css and delete the page-level overrides. The most conversion-critical component currently changes identity between homepage, industry pages, booking form, and nav.

*Verification: Verified all four definitions verbatim; corrected contact.css line ref from 352-368 to 363-368. Medium fair.*

#### 12. Non-functional language selector pill in the site-wide utility bar

**🟡 MEDIUM** · `components/Nav.tsx:78-84`

```
<button type="button" className="lang-pill" aria-label="Language"><Image src="/assets/UKFlag.png" .../> <span>English</span> <svg...><path d="M6 9l6 6 6-6"/></svg></button> — no onClick, no menu. Grep confirms lang-pill appears only here plus CSS hover styling (globals.css 51-70); no event handler or locale logic anywhere.
```

**Fix:** Remove the control until a BM/zh locale ships, or wire it to a real switcher. A chevron-affordance button that does nothing on click is a credibility leak — and a Union Jack for 'English' on a Malaysian gov-facing site is an odd flag choice; a plain 'EN | BM' text toggle would be cleaner.

*Verification: Verified: button confirmed handler-less at exact lines; counter-evidence search found only a :hover style, no delegated click listener or i18n setup. Medium fair.*

#### 13. Raster PNG logo in Nav and Footer while brand SVGs exist in the repo

**🟡 MEDIUM** · `components/Nav.tsx:99-105; components/Footer.tsx 78`

```
Nav: <Image src="/assets/VigorLogo.png" width={154} height={58} priority/>; Footer line 78: same PNG at width={146} height={48}. sips confirms VigorLogo.png is 257x96px — below the 308px needed for the nav's 154px display at 2x retina. public/assets contains vigor-full-logo.svg and vigor-wordmark.svg.
```

**Fix:** Swap both usages to an SVG lockup. Caveat verified as warranted: vigor-full-logo.svg strokes rely on currentColor and vigor-wordmark.svg renders its name via a <text> element with an unstyled class (would fall back to a default font when loaded as an image) — give the SVGs explicit brand color and outlined text first.

*Verification: Verified: PNG dimensions (257x96) and both usages confirmed; under-resolution at 2x retina is arithmetic fact. Also confirmed the draft's own caveat is load-bearing — the wordmark SVG is not drop-in usable. Medium fair.*

#### 14. Default collapsed accordion FAQ pattern on all six industry pages

**⚪ LOW** · `app/industries/[slug]/page.tsx:168-180`

```
<details key={i} className="ind-faq"><summary className="ind-faq-q"><span>{f.q}</span><svg className="ind-faq-chev"...><path d="M6 9l6 6 6-6"/></svg></summary> (lines 170-176). No `open` attribute anywhere — all items collapsed by default on all six industry pages (industries.css 336-363 styles confirm).
```

**Fix:** If kept, open the first item by default or switch to a two-column question/answer ledger so buyers can scan answers without six clicks. The rotating-chevron accordion is the most recognizable template-FAQ pattern.

*Verification: Verified: pattern and all-collapsed default confirmed (no open attribute, grep). Downgraded medium→low: native details/summary is accessible and works without JS, and accordions are accepted on premium sites — the critique is stylistic with a small actionable nub.*

#### 15. Status badges and chips are one-off inline styles, not a shared component

**⚪ LOW** · `components/MegaMenu.tsx:56-83`

```
Inline-styled LIVE span (fontSize 9, background rgba(45,200,110,0.18), color #7af0a8) at lines 56-69 and DESIGN span (color #cdb1ff) at 70-83. Parallel hand-styled variants confirmed: .badge-status (inline.css 753-777, #4ADE80 glow dot), .hd-panel-tag (liveboard.css 96-107), .hd-chip (liveboard.css 168-176), .ind-tags span (inline.css 132-143), .prod-status-dot (products.css 49-55).
```

**Fix:** Extract a single <Badge status> component / .badge utility and reuse it across all six locations. Six separately hand-styled pill variants with hardcoded hexes guarantee drift in size, casing, and color semantics.

*Verification: Verified: all six badge implementations exist at the cited (lightly corrected) locations with divergent hardcoded values. Low fair.*

#### 16. PopupCTA modal styles defined twice with conflicting values

**⚪ LOW** · `app/site.css:1-82; app/inline.css 240-336`

```
site.css 13-23: .pop-cta{max-width:520px; border-radius:16px; border:1px solid rgba(255,255,255,0.12)} vs inline.css 252-264: .pop-cta{max-width:560px; border-radius:18px; border:1px solid rgba(106,13,221,0.32)}. globals.css imports site.css (line 2) before inline.css (line 3), so the inline.css copy silently wins for equal-specificity rules.
```

**Fix:** Delete the dead site.css 1-82 copy (or the inline.css one) so the component has a single source of truth. Two divergent definitions is how the next edit lands in the dead copy and appears to do nothing.

*Verification: Verified: both blocks exist with exactly the conflicting values quoted; import order confirmed in globals.css lines 1-3. Low fair — no visual bug today, but a real maintenance trap.*

#### 17. Lead-engineer card uses a generic person-glyph circle avatar

**⚪ LOW** · `app/industries/[slug]/page.tsx:140-145; app/industries.css 301-315`

```
<div className="ind-engineer-mark"><svg ...><path d="M12 12a4 4 0 100-8 4 4 0 000 8z"/><path d="M5 21a7 7 0 0114 0"/></svg></div> — stock head-and-shoulders icon; industries.css 301-312: 56px circle, violet tint. Renders on all six industry pages in the 'lead engineer' section whose copy claims 'an engineer, not a sales rep'.
```

**Fix:** Until real photos ship, replace the anonymous person-glyph circle with something ownable: a monogram tile, a JetBrains Mono role code (e.g. 'ENG·MFG'), or a squared-off mark consistent with the engineered aesthetic.

*Verification: Verified: glyph and CSS confirmed at corrected lines (CSS 301-315). The adjacent fineprint already admits photos are pending, but the visual fix remains actionable. Low fair.*

#### 18. Arrow affordances mix text '→' glyphs and SVG arrow icons

**⚪ LOW** · `app/page.tsx:188, 201; components/MegaMenu.tsx 102; lib/menus.ts 23, 58; app/contact/page.tsx 70; app/industries/[slug]/page.tsx 130`

```
Text glyphs: 'Explore services →' (page.tsx 188), 'Explore products →' (201), 'Open →' (MegaMenu 102), 'All capabilities →'/'All solutions →' (menus.ts 23/58), 'WhatsApp →' (contact 70), 'Ask for a reference call →' (industries page 130). SVG arrow (path M5 12h14M13 5l7 7-7 7) in hero CTA (page.tsx 35-37), industry hero CTA (industries page 73-75), and .ind-other .arrow links.
```

**Fix:** Standardize on the SVG arrow inside a shared link component (animatable on hover, consistent stroke weight); the typographic '→' renders at varying weight/baseline per font fallback and can't transition.

*Verification: Verified: every cited instance of both styles confirmed at the cited lines; the same link pattern genuinely gets different arrows per file. Low fair.*

## Code quality

#### 1. Homepage closing CTA panel renders permanently invisible (orphaned .reveal)

**🔴 HIGH** · `app/page.tsx:350-363 (with app/globals.css:427-437)`

```
<section className="cta-section" id="contact"> ... <div className="cta-panel reveal"> — CSS: .reveal { opacity: 0; transform: translateY(24px); } and .reveal.is-in is never applied by any JS
```

**Fix:** The CTA section is the only .reveal element NOT wrapped in <Reveal> (lines 349-363 sit outside any wrapper), so GSAP never animates it and globals.css keeps it at opacity:0 — the homepage's final conversion CTA never appears. Wrap the section in <Reveal> like its siblings, or remove the 'reveal' class. Also delete the dead .reveal.is-in rule (globals.css:432) since nothing toggles is-in.

*Verification: Verified: CTA at page.tsx:350-363 has class 'reveal' outside all <Reveal> wrappers; grep confirms only Reveal.tsx queries '.reveal' (scoped to its own ref) and 'is-in' exists only in globals.css:432. Prior commit 261d654 fixed this exact failure mode on the hero, confirming the mechanism.*

#### 2. Scheduler computes slot date with toISOString(), off by one day for UTC+ users

**🔴 HIGH** · `components/Scheduler.tsx:67`

```
const activeDayISO = activeDay.toISOString().slice(0, 10); // activeDay is local midnight (d.setHours(0,0,0,0) at line 40)
```

**Fix:** For any visitor in a UTC+ timezone (including Malaysia, the target market), local midnight converts to the previous UTC date, so the booked dateISO — shown in the confirmation, emailed, and encoded in the .ics — is one day earlier than the day the user clicked. Format from local date parts instead: `${y}-${pad(m+1)}-${pad(d)}` using getFullYear/getMonth/getDate.

*Verification: Verified end-to-end: day buttons render from local Date parts (correct), but onSelect passes activeDayISO (Scheduler.tsx:123 area); BookingForm.fmtSlotLong (line 32), /api/book slotToUTC (route.ts:58-65), email subject and .ics DTSTART all consume the off-by-one dateISO. UTC+8 local midnight serializes to the previous UTC date.*

#### 3. tel: links dial a different number than displayed (digit dropped, 3 variants site-wide)

**🔴 HIGH** · `app/contact/page.tsx:61-65 (and components/Footer.tsx:48)`

```
<a href="tel:+60111113198">+60 11-1113 1981</a> ... wa.me/601111131981 — Footer: { label: "+6011-111 31981", href: "tel:+60111131981" }
```

**Fix:** Three different numbers are hardcoded: WhatsApp uses 601111131981 (matches the displayed number), contact tel: uses 60111113198 (digit missing, reordered) and footer tel: uses 60111131981 (digit missing). Tap-to-call from the primary conversion page dials a wrong number. Define a single PHONE constant in lib (e.g. lib/site.ts) with display + E.164 forms and use it in Footer and Contact.

*Verification: Verified by digit count: displayed/WhatsApp = 601111131981 (12 digits); contact tel: = 60111113198 (11 digits); footer tel: = 60111131981 (11 digits, different from contact's). No shared phone constant exists in lib/ (only cards.tsx, industries.ts, menus.ts).*

#### 4. metadataBase/canonical hardcoded to vigordigital.org while site is live at thevigor.co

**🔴 HIGH** · `app/layout.tsx:6, 12, 40, 59-61`

```
const SITE_URL = "https://vigordigital.org"; ... metadataBase: new URL(SITE_URL), ... alternates: { canonical: SITE_URL }
```

**Fix:** Every page on https://thevigor.co emits a canonical and og:url pointing at a different domain, telling search engines the real site is a duplicate. Point SITE_URL at the production domain (or NEXT_PUBLIC_SITE_URL env), and note the root-level canonical also stamps the homepage URL onto subpages; per-page canonicals should come from each route.

*Verification: Verified live: https://thevigor.co serves this app and emits canonical/og:url = https://vigordigital.org on every page including /contact (no per-page alternates exist — grep confirms alternates only in layout.tsx). Nuance: vigordigital.org 301s back to thevigor.co, so total deindexing is unlikely, but all subpages canonicalizing to a cross-domain redirecting homepage URL is a serious SEO defect; high stands.*

#### 5. Mobile drawer links to nonexistent /capabilities and /solutions routes; drawer CTAs use homepage-only fragments

**🔴 HIGH** · `components/Nav.tsx:170-174 (and components/MobileDrawer.tsx:70-75)`

```
navItems={[ { label: "Capabilities", href: "/capabilities" }, { label: "Solutions", href: "/solutions" }, ...UTILITY_NAV ]} — no such routes exist under app/
```

**Fix:** Both primary mobile nav items 404 (only /, /about, /career, /contact, /products, /industries/[slug] exist). Point them at /#capabilities and /#industries (matching MENUS cta hrefs in lib/menus.ts), or expose the mega-menu columns in the drawer. Also fix MobileDrawer CTAs href="#contact"/"#industries" which are dead anchors on every page except the homepage — use /#contact and /#industries.

*Verification: Verified: app/ contains only about, api, career, contact, industries, products, page.tsx — no /capabilities or /solutions route. MobileDrawer.tsx:70,73 use bare '#contact'/'#industries' fragments; lib/menus.ts CTAs confirm the intended /#capabilities and /#industries targets.*

#### 6. /products page has no Footer and no <main> landmark

**🟡 MEDIUM** · `app/products/page.tsx:75-235`

```
return ( <> <Nav /> ... <section className="cta-section"> ... </section> </> ); — Footer is never imported; content is bare <section>s with no <main>
```

**Fix:** Every other page renders <Footer /> after the content; /products simply ends after the CTA, dropping contact details, accreditations and company registration from the page. Add <Footer /> and wrap page content in <main> as the about/career/contact/industry pages do.

*Verification: Verified: Footer is rendered by page.tsx, about, career, contact and industries/[slug] — products/page.tsx imports only Nav and HeroSpotlight and the JSX ends at the CTA section (line 233) with no <main> anywhere.*

#### 7. /contact page exports no metadata (entire page is a client component)

**🟡 MEDIUM** · `app/contact/page.tsx:1-9`

```
"use client"; ... export default function ContactPage() — no `export const metadata` possible; page falls back to the root default title/description
```

**Fix:** The primary conversion page is titled 'VIGOR — Engineered, not pitched.' with the homepage description. Keep page.tsx as a server component exporting Metadata (title: 'Contact — VIGOR Digital', page-specific description) and move the useState/Scheduler/BookingForm pairing into a small client child component.

*Verification: Verified: grep for metadata exports shows about, career, products and industries define metadata; contact/page.tsx is 'use client' with none, and the only client state is one useState<Slot> easily extractable to a child.*

#### 8. Open Graph / Twitter image is an SVG, unsupported by social crawlers

**🟡 MEDIUM** · `app/layout.tsx:44-58`

```
openGraph: { images: [{ url: "/assets/vigor-full-logo.svg", width: 1200, height: 630, ... }] }, twitter: { images: ["/assets/vigor-full-logo.svg"] }
```

**Fix:** LinkedIn, Facebook, WhatsApp and X do not render SVG og:image — exactly the channels government/enterprise buyers share links on, so previews show no image. Export a 1200x630 PNG/JPG OG card and reference it instead (or use Next's opengraph-image.tsx generation).

*Verification: Verified: no opengraph-image.tsx exists anywhere in app/, public/assets contains no 1200x630 raster card, and the live site's og:image/twitter:image resolve to the SVG logo.*

#### 9. Dead component: HeroLiveBoard defined but never imported (plus ~150 lines of orphaned lb-* CSS)

**🟡 MEDIUM** · `components/HeroLiveBoard.tsx:1-119 (CSS: app/liveboard.css:252-404)`

```
export default function HeroLiveBoard() { ... } — no import of HeroLiveBoard anywhere in app/ or components/
```

**Fix:** Delete components/HeroLiveBoard.tsx and the now-unreachable selectors in liveboard.css (.lb-live, .lb-stats, .lb-stat*, .lb-section*, .lb-feed*, .lb-partners, .lb-partner, .lb-foot, .lb-pulse). HeroIndustryDeck only reuses .lb-card, .lb-head and .lb-head-title — keep those three.

*Verification: Verified: file is exactly 119 lines, grep finds zero imports; HeroIndustryDeck's only lb-* classes are lb-card/lb-head/lb-head-title; liveboard.css 252-404 contains exactly the orphaned selectors listed.*

#### 10. Dead component: HeroRotator defined but never imported (plus orphaned .hero-rotator/.hr-* CSS)

**🟡 MEDIUM** · `components/HeroRotator.tsx:1-43 (CSS: app/inline.css:23-52, app/inline.css:233-234, app/globals.css:440-441)`

```
export default function HeroRotator() { ... } — never imported; CSS .hero-rotator/.hr-prefix/.hr-words/.hr-word ships on every page
```

**Fix:** Delete components/HeroRotator.tsx (superseded by HeroSubRotator) and remove the .hero-rotator, .hr-prefix, .hr-words, .hr-word rules from inline.css and the '.hr-word { display:none }' helpers in globals.css.

*Verification: Verified: file is exactly 43 lines with zero imports; hero-rotator/hr-* class strings appear only in HeroRotator.tsx itself; all three CSS line cites confirmed (inline.css:23-52, 233-234; globals.css:440-441). HeroSubRotator is the live replacement imported by page.tsx.*

#### 11. 66-line commented-out 'legacy schematic' JSX kept in homepage source, with its dead CSS

**🟡 MEDIUM** · `app/page.tsx:46-111 (CSS: app/inline.css:474-529)`

```
{/* legacy schematic removed ... <div className="schematic-head"> ... <div className="sf-stat">... end of legacy */}
```

**Fix:** Delete the commented block — it ships in git history anyway and bloats the page component. Then remove the now-unused .schematic-head, .schematic-body, .schematic-svg, .schematic-foot and .sf-stat rules from inline.css (only referenced inside this comment). Keep .hero-schematic (inline.css:465-473) — it is live on line 43.

*Verification: Verified: comment block spans page.tsx:46-111; schematic-head/sf-stat appear in no TSX outside the comment; inline.css 474-529 is exactly the dead block and correctly excludes the live .hero-schematic at 465.*

#### 12. Popup CTA styled twice with conflicting rules in two CSS files

**🟡 MEDIUM** · `app/site.css:1-82 (duplicate: app/inline.css:237-331)`

```
site.css: #pop-cta-overlay { z-index: 11000; } — inline.css: #pop-cta-overlay { z-index: 10001; } — full duplicate blocks for .pop-cta, .pc-close, .pc-eyebrow, .pc-field, .pc-row, .pc-actions, .pc-success with different sizes and animations
```

**Fix:** The entire popup block is defined in both files with different values; which one wins depends silently on @import order (inline.css, imported after site.css in globals.css). Keep one canonical block (inline.css's, which matches the rendered look) and delete the other ~80 lines. The display:none/.show toggling is also vestigial — PopupCTA always renders className="show" and AnimatePresence already mounts/unmounts the dialog.

*Verification: Verified: both files define the identical selector set (site.css 1-82, inline.css 237-331) with conflicting z-index (11000 vs 10001) and animations; globals.css imports site.css(2) before inline.css(3); PopupCTA.tsx:83 hardcodes className="show" inside AnimatePresence, confirming the toggle is vestigial.*

#### 13. Legacy nav and footer CSS ships dead, suppressed with a display:none !important kill-switch

**🟡 MEDIUM** · `app/site.css:111-178, 302-314, 317-400 (and app/globals.css:14, 451, 454)`

```
globals.css: .nav { display: none !important; } /* override the old .nav */ — site.css still defines .nav, .nav-inner, .nav-links, .nav-lang, .site-footer, .footer-top, .footer-base, .trust-strip .marks/.mark
```

**Fix:** No markup uses the old .nav or .site-footer/.footer-* classes (Nav renders .vigor-nav-root, Footer renders .ace-footer-*). Delete the legacy blocks (~150 lines), the .nav kill-switch in globals.css:14, and the .footer-top mobile overrides in globals.css:451/454 that target the removed footer.

*Verification: Verified dead: nav-inner/nav-links/nav-lang/site-footer/footer-top/.marks appear in no TSX (only nav-burger uses a nav- prefix). Line range corrected: 282-301 (.trust-strip, .trust-strip-inner, .trust-strip .label) is LIVE and used by page.tsx:117-120 — only .trust-strip .marks/.mark at 302-314 is dead.*

#### 14. Large blocks of dead CSS in inline.css for sections that no longer exist

**🟡 MEDIUM** · `app/inline.css:2-13, 54-79, 90-143, 413-425, 440-462, 623-668 (plus responsive echoes at 227-234, 893-901)`

```
.industries-grid / .ind-card (90-143), .cap-grid / .cap-cell (623-668), .hero-meta (440-462), .trust-strip .marks.logos/.logo (54-79), .hero-headline .strike (413-425), body[data-hero-mood=minimal|gradient|grid] variants
```

**Fix:** These selectors match nothing: industries/capabilities were rebuilt as AppleCarousel (.ac-*), the trust strip uses TrustMarquee (.marquee-*), .hero-meta/.strike appear in no TSX, and body is hardcoded to data-hero-mood="cosmic" (which has no rule) so the mood variants are unreachable. Purge them (~200 lines) or wire the data-attribute theming to something real.

*Verification: Verified each selector against all TSX: zero matches for industries-grid/ind-card/cap-grid/cap-cell/strike/hero-meta (industries page uses the distinct .ind-hero-meta class); TrustMarquee renders .marquee-*; layout.tsx:76 hardcodes data-hero-mood="cosmic" with no matching rule. Range corrected: 84-89 (.industries-section) is live, dead block starts at 90.*

#### 15. Seven npm dependencies declared but never imported (incl. an entire unused Tailwind toolchain)

**🟡 MEDIUM** · `package.json:12-25`

```
"@tailwindcss/postcss": "^4.2.4", "class-variance-authority": "^0.7.1", "clsx": "^2.1.1", "lucide-react": "^1.11.0", "postcss": "^8.5.12", "tailwind-merge": "^3.5.0", "tailwindcss": "^4.2.4"
```

**Fix:** Nothing in app/, components/ or lib/ imports any of these, there is no postcss/tailwind config, and no CSS file contains tailwind directives — the styling is hand-rolled CSS. Remove all seven from package.json to shrink installs and stop signalling a stack that isn't there. (@tabler/icons-react is the real icon dependency, used by HeroIndustryDeck.)

*Verification: Verified: per-package grep across app/components/lib/next.config.mjs finds zero imports of all seven; no postcss.config.* or tailwind.config.* exists; no @tailwind/@theme directives in any app/*.css. Dropped the draft's 'lucide-react 2-major-versions-stale' sub-claim — package-lock resolves 1.11.0 cleanly and the staleness is unverifiable; the unused-dependency core stands.*

#### 16. Featured-product card links to broken #xentrai anchor

**🟡 MEDIUM** · `app/products/page.tsx:124`

```
<a className="prod-feature-link" href="#xentrai"> — the deep-dive article id is generated by slug("Xentr.AI") => id="xentr-ai"
```

**Fix:** Clicking 'Open' on the featured Xentr.AI card does nothing because no element has id="xentrai". Use href={`#${slug("Xentr.AI")}`} (i.e. #xentr-ai), matching the footer's /products#xentr-ai links.

*Verification: Verified: slug() at products/page.tsx:238-240 lowercases and replaces non-alphanumerics with '-', so 'Xentr.AI' → 'xentr-ai' (article id at line 140); 'xentrai' matches no id. Footer.tsx:7 confirms the correct '/products#xentr-ai' form.*

#### 17. Homepage has no <main> landmark; trust strip is a bare div between sections

**🟡 MEDIUM** · `app/page.tsx:16-368, 117`

```
return ( <> <Nav /> {/* HERO */} <section className="hero"> ... <div className="trust-strip" id="trusted"> ... <Footer /> — no <main> wrapper
```

**Fix:** The about/career/contact/industry pages all wrap content in <main>; the homepage (and /products) skip it, so screen-reader/SEO landmarks are inconsistent across the site. Wrap everything between <Nav/> and <Footer/> in <main>, and make the trust strip a <section aria-label="Trusted by"> rather than a div.

*Verification: Verified: grep confirms <main> in about(16)/career(39)/contact(15)/industries(38) but none in page.tsx or products/page.tsx; trust strip is a plain div at line 117. Missing main landmark is a standard moderate-impact a11y rule — medium is fair.*

#### 18. Arbitrary z-index magic numbers (11000 / 10001) with no scale

**⚪ LOW** · `app/site.css:3 (also app/inline.css:244)`

```
#pop-cta-overlay { position: fixed; inset: 0; z-index: 11000; ... } — elsewhere: mega-overlay 48, nav 50, mobile-drawer 100, ac-modal-overlay 200
```

**Fix:** The layering system is otherwise a tidy 48/50/100/200 ladder; the popup jumps to 10001/11000 for no reason. Define z-index tokens in tokens.css (--z-nav, --z-overlay, --z-modal, --z-popup) and assign the popup the next step (e.g. 300), removing the duplicated conflicting values.

*Verification: Verified via full z-index inventory: globals.css 48/50/100, carousel.css 200, then 10001/11000 only for the popup. Downgraded high→low... downgraded medium→low: no user-facing defect (popup correctly tops everything); pure maintainability nit largely fixed as a side effect of deduplicating the popup CSS.*

#### 19. Duplicate .fade-up utility defined with different keyframes and delays in two files

**⚪ LOW** · `app/site.css:424-435 (duplicate: app/premium.css:185-194)`

```
site.css: .fade-up { animation: vigor-fade-up ... } .fade-up-1 {0.05s} ... .fade-up-4 {0.35s} — premium.css: .fade-up { animation: fade-up 700ms ... } .fade-up-1 {80ms} ... .fade-up-3 {240ms}
```

**Fix:** premium.css (imported later) silently wins for .fade-up/-1/-2/-3, leaving the site.css copy dead except the .fade-up-4 delay stub. Keep a single definition in one file and delete the other.

*Verification: Verified both blocks exist with different keyframes/delays; globals.css import order (site.css line 2, premium.css line 4) confirms premium.css wins at equal specificity. page.tsx actively uses fade-up-1 and fade-up-3, so the conflict is live, not theoretical.*

#### 20. MegaMenu styled with inline style objects, including copy-pasted badge styles

**⚪ LOW** · `components/MegaMenu.tsx:24-36, 54-84`

```
style={{ fontSize: 9, letterSpacing: "0.12em", padding: "2px 6px", borderRadius: 4, background: "rgba(45, 200, 110, 0.18)", color: "#7af0a8" }} — structurally identical object repeated for the DESIGN badge (violet variant)
```

**Fix:** The mega menu mixes the codebase's class-based CSS with ~6 inline style objects (CTA link, item row, LIVE badge, DESIGN badge, head paragraph), duplicating badge styling the .badge-status pattern already implements. Extract .mega-cta, .mega-item-row and a shared .menu-badge[data-status] class into globals.css and drop the inline objects.

*Verification: Verified all cited inline style objects at lines 24, 29-36, 54, 57-65, 71-79. Corrected: the two badge objects share structure but differ in colors (green vs violet), and .badge-status in inline.css is scoped to .product-card — so a new shared class is needed rather than direct reuse. Downgraded medium→low: single-component style-consistency issue with no functional impact.*

#### 21. Hero headline/sub-rotator visual styling hardcoded as inline style objects

**⚪ LOW** · `components/HeroHeadline.tsx:32-51 (also components/HeroSubRotator.tsx:23-41)`

```
style={{ display: "inline-block", padding: "0.04em 0.22em", borderRadius: 14, background: "linear-gradient(180deg, rgba(106,13,221,0.32)...", boxShadow: "0 0 40px rgba(106,13,221,0.35)..." }}
```

**Fix:** The signature hero treatment (gradient chip, border, glow, gradient-clipped text) lives in JS objects instead of the design-system CSS, bypassing tokens.css variables and making the brand accent unthemable. Move these to .hero-word-chip / .hero-sub-accent classes using --vigor-* tokens; keep only the motion props in JSX.

*Verification: Verified: HeroHeadline.tsx:32-51 hardcodes the violet chip gradient/border/glow and gradient-clipped text in raw rgba/hex; HeroSubRotator.tsx:23-41 does the same for the rotating accent (only one var() used). No corresponding classes exist in any CSS file.*

#### 22. Products page rebuilds its hero with hardcoded-pixel inline overrides

**⚪ LOW** · `app/products/page.tsx:81-92, 99`

```
<section className="hero" style={{ minHeight: "auto", paddingTop: 120, paddingBottom: 60 }}> ... <h1 className="hero-headline" style={{ maxWidth: 980 }}> ... <p className="hero-sub" style={{ maxWidth: 720 }}>
```

**Fix:** Inline px values fork the .hero component per-page and won't respond to the responsive clamp()/media-query rules in inline.css. Add a .hero--compact modifier class (padding via --space-* tokens, max-widths in ch) and reuse it for any future subpage heroes.

*Verification: Verified all cited inline styles at lines 81, 83, 88, 92 and the paddingTop:0 override at line 99; no .hero modifier class exists in any CSS file.*

#### 23. Trust-strip layout patched with inline styles on the homepage

**⚪ LOW** · `app/page.tsx:119-120`

```
<div className="trust-strip-inner" style={{ flexDirection: "column", gap: 18, alignItems: "stretch" }}> <div className="label" style={{ textAlign: "center" }}>
```

**Fix:** These inline styles fight the .trust-strip-inner grid definition in site.css:288 (display:grid — flexDirection does nothing on it) — evidence the CSS was never updated when the marquee replaced the old logo row. Fold the intended column layout into .trust-strip-inner in site.css and delete the inline patches.

*Verification: Verified: site.css:288-293 defines .trust-strip-inner as display:grid with grid-template-columns auto 1fr; the inline flexDirection is a no-op on a grid container while gap/alignItems silently override — confirming the patch-over-stale-CSS diagnosis.*

#### 24. PopupCTA wires click triggers to a [data-pop-cta] attribute that exists nowhere, and never removes the listeners

**⚪ LOW** · `components/PopupCTA.tsx:22-35`

```
document.querySelectorAll<HTMLElement>("[data-pop-cta]").forEach((el) => { el.addEventListener("click", ...) }); — cleanup only removes the keydown listener
```

**Fix:** No element in the codebase carries data-pop-cta, so this query is dead code; and if one were added, the anonymous listeners are never removed on unmount (leak/double-fire on remount). Either delete the block or use a single delegated document-level click handler that is removed in the effect cleanup.

*Verification: Verified: 'data-pop-cta' appears only inside PopupCTA.tsx itself; effect cleanup at line 34 removes only the keydown handler, and the click listeners are anonymous closures that cannot be removed.*

#### 25. Language selector button is decorative — no handler, no menu, one language

**⚪ LOW** · `components/Nav.tsx:78-84`

```
<button type="button" className="lang-pill" aria-label="Language"> <Image src="/assets/UKFlag.png" ... /> <span>English</span> <svg .../>chevron</button> — no onClick, no aria-expanded, no menu
```

**Fix:** A chevroned button that does nothing reads as broken to keyboard users and implies an i18n capability that doesn't exist. Either implement the language menu (BM/EN would be meaningful for government buyers) or render it as static text / remove it until i18n ships.

*Verification: Verified: the button at Nav.tsx:78-84 has no onClick/aria-expanded and no language menu component or i18n setup exists anywhere in the codebase; .lang-pill even has a hover style, reinforcing the false interactivity affordance.*

#### 26. dangerouslySetInnerHTML used to render static copy containing HTML entities

**⚪ LOW** · `app/career/page.tsx:66-69 (data: 12-33)`

```
<p className="about-card-body" dangerouslySetInnerHTML={{ __html: s.body }} /> — bodies are plain strings using &rsquo; entities
```

**Fix:** The only 'HTML' in these strings is the &rsquo; apostrophe entity. Replace the entities with real ’ characters (or {"'"}) and render {s.body} as a normal child — removing an unnecessary dangerouslySetInnerHTML that linters and security reviews will keep flagging.

*Verification: Verified: SIGNALS bodies (lines 16, 21, 26, 31) contain no markup beyond &rsquo; entities; the data is static and local, so no injection risk — low severity (lint/review noise) is fair.*

#### 27. Email-escape helper, recipients and FROM constants copy-pasted across both API routes

**⚪ LOW** · `app/api/book/route.ts:5-14 (duplicate: app/api/contact/route.ts:5-14)`

```
const RECIPIENTS = ["victorlee@vigordigital.org", "info@vigordigital.org"]; const FROM = process.env.CONTACT_FROM || ...; const escape = (s: string) => ... — identical in both routes
```

**Fix:** Extract RECIPIENTS, FROM, the escape() helper and the raw Resend fetch into lib/email.ts so the two routes can't drift (e.g. a recipient change must currently be made twice).

*Verification: Verified: lines 5-14 of both route files are byte-identical (RECIPIENTS, FROM fallback, escape helper); both also hand-roll the same Resend fetch pattern. No lib/email.ts exists.*

#### 28. Mobile responsive layer built on !important overrides

**⚪ LOW** · `app/globals.css:444-472`

```
@media (max-width: 720px) { .hero-headline { font-size: clamp(40px, 11vw, 64px) !important; } .proj-grid { grid-template-columns: 1fr !important; } .hero-schematic { display: none !important; } ... }
```

**Fix:** The mobile rules need !important only because base styles live in later-imported files (inline.css) — a symptom of the 11-file @import cascade. Co-locate each component's breakpoint rules with its base rules (as carousel.css and footer.css already do) and drop the !important flags; several also target dead classes (.cap-grid, .industries-grid, .footer-top) and can be deleted outright.

*Verification: Verified: 14 !important declarations across the two mobile blocks (444-455, 458-472); globals.css's own rules come before the 11 @imports' contents in cascade order... correction: the @imports (including inline.css) are processed before globals' own rules, but the !importants guard against equal-specificity later... in practice they exist to beat inline.css base rules; .cap-grid/.industries-grid/.footer-top confirmed dead in all TSX.*

## Strategic omissions

#### 1. No privacy policy or terms-of-service pages anywhere on the site (PDPA exposure)

**🔴 HIGH** · `components/Footer.tsx:34-42, 122-134`

```
Company column links only: About, Contact, Career, thevigor.co (lines 36-41). Footer meta row (122-134) has accreditations + company reg number but zero legal links. find over app/ confirms no /privacy or /terms route exists; grep for privacy|terms|pdpa across app/components returns only marketing copy in lib/industries.ts.
```

**Fix:** Create app/privacy/page.tsx (PDPA 2010 personal-data notice, ideally English + Bahasa Malaysia per s.7(3)) and app/terms/page.tsx; add a legal-links row to the footer next to the company registration line. Critical for a firm whose industry copy repeatedly claims "PDPA-native" and "PDPA-compliant" (lib/industries.ts:108,142) while the site itself publishes no privacy notice.

*Verification: Verified: no privacy/terms route in app/, no legal links in Footer.tsx, and PDPA claims confirmed at lib/industries.ts:108,142,148; high severity fair given forms collect personal data.*

#### 2. og:image is broken site-wide: SVG asset on a metadataBase domain that 404s

**🔴 HIGH** · `app/layout.tsx:6, 12, 44-51, 57, 60`

```
const SITE_URL = "https://vigordigital.org" (line 6) feeds metadataBase (12), og:image url "/assets/vigor-full-logo.svg" 1200x630 (44-51), twitter image (57) and canonical (60). Verified live: https://vigordigital.org/assets/vigor-full-logo.svg returns HTTP 404 (only the domain root 301s to thevigor.co; asset paths do not redirect); the same asset is 200 on thevigor.co.
```

**Fix:** Set SITE_URL/metadataBase to https://thevigor.co (also fixes the canonical pointing at a redirecting domain), and replace the SVG with a real 1200x630 PNG/JPG social card (e.g. app/opengraph-image.png) — Facebook, LinkedIn, WhatsApp and X scrapers do not render SVG og:images, so every share of every page currently shows a blank card.

*Verification: Verified live: og:image absolute URL 404s; root of vigordigital.org 301s to thevigor.co but /assets/* does not, so the share image is dead even before the SVG-format problem.*

#### 3. Lead forms collect personal data with no privacy notice or policy link at point of collection

**🟡 MEDIUM** · `components/BookingForm.tsx:189 (also components/PopupCTA.tsx:177)`

```
BookingForm.tsx:189 <span className="bf-fineprint">No marketing list. We respond within 24 hours.</span>; PopupCTA.tsx:177 "We won't add you to a marketing list." Name, work email, company, role and project brief are POSTed to /api/book (BookingForm.tsx:74) and /api/contact (PopupCTA.tsx:52), both emailed via Resend (api.resend.com, app/api/book/route.ts:170,191; app/api/contact/route.ts:65) — a third-party processor — with no consent/notice text.
```

**Fix:** Add a one-line PDPA notice under both submit buttons (e.g. "By submitting you agree to our Privacy Policy" linking to /privacy) covering purpose of collection and the third-party email processor. Applies to BookingForm and the PopupCTA project form.

*Verification: Verified both fineprint lines and Resend processing; corrected evidence — PopupCTA posts to /api/contact, not /api/book. No consent text exists anywhere in either form.*

#### 4. No sitemap — app/sitemap.ts missing, live /sitemap.xml returns 404

**🟡 MEDIUM** · `app/sitemap.ts:n/a (file does not exist)`

```
app/ contains no sitemap.ts and public/ has no sitemap.xml (verified via find); verified live curl https://thevigor.co/sitemap.xml returns 404. Site has 11 indexable routes (home, products, about, contact, career, 6 industry pages from lib/industries.ts).
```

**Fix:** Add app/sitemap.ts enumerating the static routes plus INDUSTRIES.map(i => `/industries/${i.slug}`) from lib/industries.ts, using the corrected production base URL.

*Verification: Verified in-repo (no sitemap.ts/sitemap.xml anywhere) and live (404); medium severity fair.*

#### 5. No robots config — app/robots.ts missing; live robots.txt is a Cloudflare-injected default with no Sitemap directive

**🟡 MEDIUM** · `app/robots.ts:n/a (file does not exist)`

```
No app/robots.ts or public/robots.txt in repo (verified via find/ls); curl https://thevigor.co/robots.txt returns Cloudflare's "BEGIN Cloudflare Managed content" content-signals file with Content-Signal: search=yes,ai-train=no, Disallow: / for ClaudeBot/GPTBot/CCBot/Google-Extended etc., and no Sitemap: line — a crawl policy the site owner never authored.
```

**Fix:** Add app/robots.ts allowing all crawlers, disallowing /api/, and pointing Sitemap: at the new sitemap URL, so the site controls its own crawl policy instead of inheriting Cloudflare's injected default (which currently blocks AI crawlers for a company selling AI services).

*Verification: Verified live: robots.txt is the Cloudflare managed content-signals block with no Sitemap directive; baseline crawling is allowed (Allow: /) but AI-assistant crawlers are blocked unchosen, which keeps this at medium for an AI vendor.*

#### 6. No custom 404 page (app/not-found.tsx) — notFound() dead-ends into Next.js's unbranded default

**🟡 MEDIUM** · `app/industries/[slug]/page.tsx:33`

```
if (!ind) notFound(); (line 33, import at line 2) — app/ has no not-found.tsx (verified via ls/find), so any mistyped URL or bad industry slug renders the bare black-and-white Next.js default with no nav, no branding, and no link back; verified live: https://thevigor.co/this-page-does-not-exist returns 404.
```

**Fix:** Add app/not-found.tsx with Nav + Footer, the site's visual language, and recovery links (home, industries, contact/book-a-call) so a dead link from a stale proposal or search result doesn't strand a government/enterprise buyer.

*Verification: Verified: notFound() at line 33, no not-found.tsx anywhere in app/, live 404 confirmed; medium severity fair for an enterprise-facing site.*

#### 7. No skip-to-content link site-wide; homepage and products page also lack a <main> landmark

**🟡 MEDIUM** · `app/layout.tsx:76-79`

```
<body …><SmoothScroll />{children}</body> (lines 76-79) — grep for skip|sr-only|visually-hidden across app/ and components/ returns nothing; app/page.tsx (8 sections) and app/products/page.tsx (6 sections) render bare <section> blocks with no <main>, while contact (line 15), career (39), about (16) and industries (38) pages do have one.
```

**Fix:** Add an <a href="#main" class="skip-link">Skip to content</a> as the first element in <body> (visually hidden until focused), and wrap homepage and products page content in <main id="main">. Keyboard users currently tab through the full mega-menu nav on every page — a WCAG 2.4.1 failure that matters for government accessibility procurement.

*Verification: Verified: zero skip-link/sr-only hits codebase-wide; <main> present on 4 pages but absent on home and products exactly as claimed.*

#### 8. No analytics of any kind — zero conversion measurement on a lead-generation site

**🟡 MEDIUM** · `app/layout.tsx:67-82`

```
RootLayout renders only a font link + SmoothScroll + children (lines 67-82); grep across app/, components/, lib/ and package.json for gtag|analytics|plausible|posthog|fathom|umami|clarity|mixpanel|segment|hotjar finds only product marketing copy (e.g. "manufacturing analytics"), no tracking integration or script.
```

**Fix:** Add a privacy-friendly, cookieless analytics tool (Plausible, Fathom, or Vercel Analytics) to measure traffic, industry-page engagement, and booking-funnel drop-off (slot pick → form submit). Cookieless tooling also avoids triggering a cookie-consent banner requirement; if GA4 is chosen instead, a consent mechanism must ship with it.

*Verification: Verified: no analytics dependency in package.json and no tracking script anywhere; medium fair for a site whose sole purpose is lead generation.*

#### 9. /products page renders with no Footer — page ends at the CTA with no site-wide links, contact info, or legal anchor

**🟡 MEDIUM** · `app/products/page.tsx:76-78, 219-234`

```
return ( <> <Nav /> … {/* CTA */} <section className="cta-section">…</section> </> ); — Footer is never imported or rendered (grep for Footer in the file returns nothing), unlike every other page (app/page.tsx:366, contact:96, career:111, about:104, industries/[slug]:239 all render <Footer />).
```

**Fix:** Import and render <Footer /> after the CTA section on app/products/page.tsx so visitors who scroll past the CTA aren't stranded without the site-wide navigation, contact details, and (once added) legal links every other page carries.

*Verification: Verified: no Footer import/usage in products page while all five other page routes render it; line refs corrected (return at 76, CTA section 219-234).*

#### 10. Incomplete favicon set: single SVG icon only — /favicon.ico 404s, no apple-touch-icon, no web manifest

**⚪ LOW** · `app/layout.tsx:62-64`

```
icons: { icon: "/assets/vigor-logomark.svg" } (lines 62-64) — verified live: https://thevigor.co/favicon.ico returns 404. No app/icon.png, no app/favicon.ico, no apple-touch-icon, no manifest.ts/site.webmanifest, no theme-color/themeColor anywhere in the repo (verified via grep/ls).
```

**Fix:** Add app/favicon.ico plus PNG icons (32px, 192px, 512px), an apple-touch-icon (180px), app/manifest.ts, and a theme-color meta. Safari and older enterprise browsers don't render SVG favicons, and iOS home-screen bookmarks currently get a blank tile.

*Verification: Verified all claims (live favicon.ico 404, no manifest/apple-touch-icon/theme-color in repo); severity downgraded medium→low — modern Chromium/Firefox render the SVG icon fine, so impact is limited to Safari/legacy branding polish.*

## Performance

#### 1. Three overlapping animation systems (Lenis + GSAP/ScrollTrigger + Framer Motion) with a perpetual rAF ticker

**🔴 HIGH** · `components/SmoothScroll.tsx:16-29`

```
const lenis = new Lenis({...}); lenis.on("scroll", ScrollTrigger.update); const tickerCb = (time) => lenis.raf(time * 1000); gsap.ticker.add(tickerCb); gsap.ticker.lagSmoothing(0);
```

**Fix:** GSAP is only used for SmoothScroll plumbing and Reveal.tsx fade-ups while Framer Motion ('motion') is used in 13 components. Drop GSAP entirely: replace Reveal with motion's whileInView (or IntersectionObserver + CSS), and drive Lenis with its own requestAnimationFrame loop (e.g. Lenis autoRaf), removing ~30KB gz of JS and the gsap.ticker that wakes the main thread every frame for the lifetime of every page.

*Verification: Evidence exact at lines 16-29; grep confirms GSAP imports exist only in SmoothScroll.tsx and Reveal.tsx (Reveal used 6x on app/page.tsx), and motion/react is imported in exactly 13 component files.*

#### 2. Render-blocking Google Fonts <link> with no preconnect, 8 font files, not using next/font

**🔴 HIGH** · `app/layout.tsx:70-75`

```
<head><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" /></head>
```

**Fix:** The cross-origin stylesheet blocks first paint on every page (no rel=preconnect to fonts.googleapis.com/fonts.gstatic.com is declared anywhere), and the LCP element is font-dependent headline text. Switch to next/font/google (Manrope, JetBrains_Mono) which self-hosts, inlines the @font-face CSS, and removes both third-party connections. Also trim weights: 5 Manrope + 3 JetBrains Mono weights = 8 font files; 3-4 weights are enough.

*Verification: Link tag confirmed at layout.tsx:71-74 requesting 5+3 weights; repo-wide grep finds zero 'preconnect' and zero 'next/font' occurrences.*

#### 3. Hero rotators run setInterval forever — keep re-rendering when scrolled offscreen or tab is backgrounded

**🟡 MEDIUM** · `components/HeroHeadline.tsx:10-13`

```
const t = setInterval(() => setI((p) => (p + 1) % WORDS.length), 2400); — same pattern in HeroSubRotator.tsx:18 (2.4s) and HeroIndustryDeck.tsx:270 (4.5s, paused only on hover)
```

**Fix:** Three intervals tick for the entire page lifetime, each forcing a React re-render plus an AnimatePresence mount/exit spring — even when the hero is offscreen (user reading footer) or the tab is hidden. Gate each interval with useInView(ref) and a document.visibilitychange check (or motion's useAnimationFrame + inView), so rotation only runs while the hero is actually visible.

*Verification: All three intervals verified at the cited lines (HeroHeadline.tsx:11, HeroSubRotator.tsx:18, HeroIndustryDeck.tsx:270 with AUTO_MS=4500); all three components are mounted in app/page.tsx hero; no useInView or visibilitychange gating exists anywhere.*

#### 4. ~750KB of carousel JPEGs loaded as raw CSS background-image — bypasses next/image (no lazy-load, no srcset, no AVIF/WebP)

**🟡 MEDIUM** · `components/AppleCarousel.tsx:83-89`

```
<div className="ac-card-image" style={{ backgroundImage: `url(${c.image})` }} aria-hidden="true" /> — images from lib/cards.tsx: retail.jpg 187KB, smartcity.jpg 162KB, healthcare.jpg 145KB…
```

**Fix:** All six industry JPEGs (~750KB total) download eagerly on homepage load, below the fold, at full resolution, competing with LCP bandwidth. Replace the background-image div with <Image fill sizes="(max-width:720px) 90vw, 420px" loading="lazy" /> inside the card (object-fit:cover reproduces the styling), letting Next serve resized AVIF/WebP — typically a 60-75% byte reduction. The industries/[slug] hero already does this correctly with <Image fill>.

*Verification: background-image div confirmed at lines 83-89; ls confirms six JPEGs totaling 753KB (770,648 bytes) in public/assets/industries/; AppleCarousel rendered twice on app/page.tsx (lines 140, 222); app/industries/[slug]/page.tsx:42 indeed uses next/image.*

#### 5. No prefers-reduced-motion coverage for CSS keyframe animations or Framer Motion — only Lenis is guarded

**🟡 MEDIUM** · `app/premium.css:76`

```
animation: marquee-slide 38s linear infinite; — also beam-rotate 6s infinite (premium.css:54), lb-blink/lb-pulse 1.6s infinite (liveboard.css:264,391), pulse infinite (inline.css:491), fade-up (premium.css:186)
```

**Fix:** components/SmoothScroll.tsx:11 disables Lenis under reduced motion, but every CSS keyframe (infinite marquee, blink/pulse dots, beam rotation, entrance fades), html{scroll-behavior:smooth} (globals.css:28), and all motion/react animations still run. The existing body[data-motion="off"] kill-switch (inline.css:14-16) is hardcoded to "on" in layout.tsx:76. Add a global @media (prefers-reduced-motion: reduce){ *{animation:none!important; transition:none!important} html{scroll-behavior:auto} } block and wrap the app in <MotionConfig reducedMotion="user">.

*Verification: All cited animation lines verified (premium.css:54,76,186; liveboard.css:264,391; inline.css:491); repo-wide grep finds prefers-reduced-motion only in SmoothScroll.tsx:11 and zero MotionConfig usage; data-motion="on" hardcoded at layout.tsx:76.*

#### 6. GeminiEffect animates 10 SVG paths per scroll frame with half of them under a live feGaussianBlur filter

**🟡 MEDIUM** · `components/GeminiEffect.tsx:85-98`

```
<filter id="gem-blur"><feGaussianBlur stdDeviation="3" /></filter> ... <g filter="url(#gem-blur)" opacity="0.55">{PATHS.map(... <GeminiPath ... value={values[i]} />)}
```

**Fix:** strokeDashoffset on the blurred group changes every scroll frame (useScroll + useTransform on 5 MotionValues shared by both layers), forcing the browser to re-rasterize the SVG filter (CPU-bound, not compositable) for the full 1600x800 viewBox on each frame of Lenis-smoothed scrolling. Drop the blurred duplicate layer and fake the glow with a wider, lower-opacity stroke or a static CSS drop-shadow on the section, keeping only the 5 crisp animated paths.

*Verification: Evidence exact at lines 85-98: 5 paths duplicated into blurred (filter=url(#gem-blur)) and crisp groups, both driven by the same scroll-bound MotionValues; component mounted on homepage at app/page.tsx:330.*

#### 7. Document-wide pointermove handler does layout reads + style writes on every pointer event

**🟡 MEDIUM** · `components/Projects.tsx:204-214`

```
const onMove = (e: PointerEvent) => { const card = (e.target as HTMLElement).closest(".proj-card"); ... const r = card.getBoundingClientRect(); card.style.setProperty("--px", ...); }; document.addEventListener("pointermove", onMove);
```

**Fix:** The listener is attached to document, so it runs closest() on every pointer move anywhere on the homepage, and interleaves getBoundingClientRect (layout read) with two custom-property writes per event — pointermove can fire above frame rate, and writes invalidate style while Lenis is transforming scroll. Attach the listener to the .proj-grid container only, throttle with requestAnimationFrame, and read the rect once per frame.

*Verification: Code verified exactly at lines 204-214 (useEffect attaching document-level pointermove with closest + gBCR + two setProperty calls per event); Projects is mounted on the homepage.*

#### 8. TrustMarquee is a 'use client' component with zero interactivity — ships hydration JS for a pure-CSS marquee

**⚪ LOW** · `components/TrustMarquee.tsx:1`

```
"use client";\n\nimport Image from "next/image"; — component contains no hooks, no event handlers; animation is CSS-only (premium.css marquee-slide)
```

**Fix:** Remove the "use client" directive so the marquee renders as a server component — next/image and the CSS animation work fine without hydration, and app/page.tsx is itself a server component so the conversion takes effect. More broadly, 18 of 19 components are client components (only Footer.tsx is not); audit each for the same pattern when restyling (HeroSpotlight and GeminiEffect are the only decorative ones that genuinely need client JS).

*Verification: Confirmed: file has "use client" at line 1 and zero hooks/handlers (grep finds none); corrected the draft's component count from '19 of 21' to 18 of 19 client components in components/.*

#### 9. HeroSpotlight calls getBoundingClientRect on every mousemove over the hero

**⚪ LOW** · `components/HeroSpotlight.tsx:14-21`

```
const handle = (e: MouseEvent) => { const r = parent.getBoundingClientRect(); ... el.style.setProperty("--mx", `${x}%`); }; parent.addEventListener("mousemove", handle);
```

**Fix:** Same read-then-write-per-event pattern as Projects.tsx: a layout read followed by style writes on every mousemove while the hero rotators are simultaneously re-rendering. Cache the rect (recompute on resize/scroll end) and throttle updates to one per animation frame.

*Verification: Code verified exactly at lines 14-21; listener scoped to the hero parent element (not document), so low severity is appropriate.*

#### 10. PopupCTA attaches click listeners to [data-pop-cta] elements without cleanup

**⚪ LOW** · `components/PopupCTA.tsx:22-35`

```
document.querySelectorAll("[data-pop-cta]").forEach((el) => { el.addEventListener("click", (e) => {...}); }); ... return () => window.removeEventListener("keydown", onKey);
```

**Fix:** The effect's cleanup removes only the keydown handler; the anonymous click handlers on every [data-pop-cta] element are never removed and can stack on remount (e.g. App Router navigation back to the page). It also only binds elements that exist at mount time. Store the handler in a variable and remove it in cleanup, or better, use event delegation with a single document-level listener that is removed on unmount.

*Verification: Verified exactly at lines 22-35: anonymous per-element click handlers with no removal path, cleanup removes only the window keydown listener.*

#### 11. Dead components HeroRotator and HeroLiveBoard (with their own setInterval loops) are unimported cruft

**⚪ LOW** · `components/HeroRotator.tsx:16-21`

```
export default function HeroRotator() { ... setInterval(() => setI((p) => (p + 1) % WORDS.length), 2400) — neither HeroRotator nor HeroLiveBoard is imported anywhere in app/
```

**Fix:** Delete components/HeroRotator.tsx and components/HeroLiveBoard.tsx (grep confirms no imports). They cost nothing at runtime today, but they carry the same unguarded-interval pattern and risk being re-wired during the redesign; removing them also lets the unused parts of app/liveboard.css (.lb-pulse, .lb-feed, .lb-stats) be pruned from the global CSS payload.

*Verification: Re-ran the grep: zero imports of HeroRotator or HeroLiveBoard outside their own files; setInterval confirmed at HeroRotator.tsx:19 within the cited 16-21 range.*

#### 12. Six unused dependencies in package.json (lucide-react, tailwind stack, cva, clsx, tailwind-merge)

**⚪ LOW** · `package.json:12-25`

```
"@tailwindcss/postcss": "^4.2.4", "class-variance-authority": "^0.7.1", "clsx": "^2.1.1", "lucide-react": "^1.11.0", "tailwind-merge": "^3.5.0", "tailwindcss": "^4.2.4"
```

**Fix:** Grep finds zero imports of lucide-react, clsx, tailwind-merge, or class-variance-authority, and there is no postcss/tailwind config or @import "tailwindcss" anywhere — the site is plain CSS. Remove all six (plus postcss if unused) to cut install/build time and avoid an accidental second icon library creeping into the bundle alongside @tabler/icons-react.

*Verification: Verified: all six listed at package.json:13-15,18,24-25; grep across app/components/lib (.ts/.tsx/.css) finds zero references, and no tailwind.config or postcss.config file exists in the repo root.*

#### 13. Legacy .nav ruleset ships in global CSS but is force-hidden with display:none !important

**⚪ LOW** · `app/globals.css:14`

```
.nav { display: none !important; } — while app/site.css:111-160+ still ships the full legacy .nav/.nav-inner styles incl. backdrop-filter: blur(16px)
```

**Fix:** The old nav's complete style block (sticky positioning, blur, link styles) is downloaded on every page only to be neutralized by an !important override. Delete the legacy .nav rules from app/site.css and the override, trimming dead bytes from the single global stylesheet that all 11 CSS files funnel into.

*Verification: Override confirmed at globals.css:14; legacy .nav/.nav-inner/.nav-links block confirmed in site.css starting line 111; no TSX uses these classes (Nav.tsx renders .vigor-nav-root); globals.css @imports exactly 11 CSS files.*

#### 14. Sticky nav backdrop-filter blur(14px) recomputed every frame during Lenis-smoothed scroll

**⚪ LOW** · `app/globals.css:21-22`

```
.vigor-nav-root { position: sticky; ... backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
```

**Fix:** Because Lenis animates scroll on the main thread every frame, the full-width nav blur is re-evaluated continuously while scrolling — measurable on low-end Android, the dominant device class for Malaysian buyers. Since .is-shrunk already raises background opacity to 0.94, consider an opaque (or near-opaque) background once scrolled and reserving the blur for the top-of-page state, or reducing the radius.

*Verification: backdrop-filter blur(14px) confirmed at globals.css:21-22 on the sticky .vigor-nav-root; .is-shrunk at lines 33-37 confirmed raising background to rgba(8,8,12,0.94) with no blur reduction.*

#### 15. Contact page is client-rendered at the page level for one piece of shared state

**⚪ LOW** · `app/contact/page.tsx:1-10`

```
"use client";\n...\nexport default function ContactPage() { const [slot, setSlot] = useState<Slot | null>(null);
```

**Fix:** The whole conversion-critical page (hero copy, contact-alt cards) hydrates as client JS just to share `slot` between Scheduler and BookingForm, and a client page cannot export route metadata. Extract a small <BookingSection> client component holding the slot state, and keep the page itself a server component with static hero/footer sections and proper metadata.

*Verification: "use client" at line 1 and useState slot at line 10 confirmed; grep confirms no metadata export anywhere under app/contact/ (and no contact layout.tsx), so the route inherits only the root metadata.*

<details><summary>Rejected during verification</summary>

- **Math.random() during render in hero Heatmap causes SSR/client hydration mismatch** — The claimed mechanism does not occur. Heatmap is the viz for the 'retail' channel (index 4 in CHANNELS), but HeroIndustryDeck renders only the active channel's viz inside <AnimatePresence mode="wait"> (VIZ[ch.id] at ~line 343), and the initial state is active=0 ('manufacturing' → Sparkline). The Heatmap is therefore never present in the server-rendered HTML or the hydration render — Math.random() first executes purely client-side when rotation/click reaches retail, so no hydration error is logged and no re-render penalty exists. Additionally, VIZ elements are module-scope constants, so React reuses the same element across parent re-renders rather than re-randomizing. What remains (impure render in a decorative SVG) is too trivial to act on as a performance finding.

</details>

## Accessibility

#### 1. prefers-reduced-motion ignored by entire animation layer

**🔴 HIGH** · `app/premium.css:72-77`

```
.marquee-track { ... animation: marquee-slide 38s linear infinite; } — zero `@media (prefers-reduced-motion)` rules exist in any of the 12 CSS files; no MotionConfig in any component; layout.tsx:76 hardcodes data-motion="on" so the inline.css:14 kill-switch is never wired.
```

**Fix:** Only SmoothScroll.tsx:11 checks the media query (Lenis). Add a global `@media (prefers-reduced-motion: reduce)` block that kills animations/transitions and `scroll-behavior: smooth` (globals.css:28), wrap the app in `<MotionConfig reducedMotion="user">` for all motion/react components (HeroHeadline, MegaMenu, AppleCarousel, etc.), and gate GSAP Reveal via gsap.matchMedia. The existing `body[data-motion="off"]` hook (inline.css:14) can be reused — it is currently never wired to the user's OS preference.

*Verification: Verified: grep across all 12 CSS files and all components finds only SmoothScroll.tsx:11 checking the media query; marquee animation confirmed at premium.css:77; Reveal.tsx confirmed GSAP-based with no matchMedia gate; layout.tsx:76 hardcodes data-motion="on". Line range tightened to 72-77.*

#### 2. No focus management in any overlay (popup, carousel modal, mobile drawer, mega menu)

**🔴 HIGH** · `components/PopupCTA.tsx:78-108`

```
<motion.div id="pop-cta-overlay" role="dialog" aria-modal="true" ...> — repo-wide grep shows zero `.focus()`, `autoFocus`, or `tabIndex` usage; the popup also auto-opens after 120s (lines 15-18) without moving focus.
```

**Fix:** On open, move focus into the dialog (close button or first field); trap Tab inside while open; restore focus to the invoking element on close. Applies equally to AppleCarousel's modal (Escape works at lines 48-54 but focus stays on the now-hidden card track) and MobileDrawer. Without this, aria-modal hides the page from screen readers while keyboard focus remains in the obscured background.

*Verification: Verified: repo-wide grep for .focus()/autoFocus/tabIndex returns nothing; dialog markup at PopupCTA.tsx:78-91 and 120s auto-open timer at lines 15-18 confirmed.*

#### 3. Carousel Previous/Next buttons wrapped in aria-hidden="true"

**🔴 HIGH** · `components/AppleCarousel.tsx:106-129`

```
<div className="ac-controls" aria-hidden="true"> <button type="button" className="ac-arrow" ... aria-label="Previous"> — focusable buttons inside an aria-hidden container.
```

**Fix:** Remove aria-hidden from .ac-controls. Focusable elements inside aria-hidden containers are a WCAG 4.1.2 failure (axe: aria-hidden-focus): keyboard users land on 'ghost' stops that screen readers cannot announce. The aria-labels already exist — they are just silenced. Used twice on the homepage (Industries + Capabilities sections).

*Verification: Verified: aria-hidden="true" on .ac-controls at line 106 with two aria-labelled buttons inside (107-128); AppleCarousel rendered twice on the homepage at app/page.tsx:140 and 222; at least one arrow is always enabled/focusable.*

#### 4. Text contrast below 4.5:1 across all dark surfaces (white at 32–45% opacity)

**🔴 HIGH** · `app/tokens.css:61`

```
--fg-on-dark-subtle: rgba(255,255,255,0.42); → ≈3.9:1 on near-black. Also 0.32 (≈2.9:1) cap-cell .num inline.css:667 & footer.css:107; 0.38 (≈3.4:1) site.css:391; 0.40 (≈3.7:1) footer.css:96, liveboard.css:186; 0.45 (≈4.4:1) in carousel.css:93, contact.css:190/350/449, footer.css:73, globals.css:353.
```

**Fix:** Raise every text color below rgba(255,255,255,0.5) to at least 0.56 (≈5.9:1) — these are mostly 9.5–12px mono labels (hero-meta .k, proj-foot, sch-slots-count, bf-fineprint, mega-col h5, ace-footer-meta, pc-actions .small, trust-strip .label) which need the full 4.5:1, not the large-text 3:1. Fix the token first, then sweep the ~25 hard-coded rgba values found in site.css, inline.css, footer.css, liveboard.css, contact.css, carousel.css, globals.css.

*Verification: Verified: token at tokens.css:61 and ~25 hard-coded sub-0.5 white text colors confirmed by grep on dark surfaces (--bg-surface-inverse #0B0A10); contrast ratios recomputed and accurate. Evidence corrected: 0.45 appears in 4 files, not 8.*

#### 5. Mega-menu triggers lack aria-expanded/aria-haspopup and break keyboard flow

**🔴 HIGH** · `components/Nav.tsx:110-125`

```
<button ... className="main-link" onMouseEnter={...} onFocus={() => setOpenMm(item.mm)} onClick={...}> — no aria-expanded, aria-haspopup, or aria-controls; panel renders in a separate overlay after the header (lines 148-164).
```

**Fix:** Add aria-expanded={openMm === item.mm} and aria-haspopup="true" with aria-controls pointing at the panel. Tabbing from 'Capabilities' focuses 'Solutions', whose onFocus swaps the open menu, so a keyboard user can never reach the Capabilities panel in order (it sits after Get Started + burger in DOM). Don't open on focus alone (open on Enter/Space/click), and return focus to the trigger when Escape closes (Nav.tsx:61-70 closes but strands focus). The burger (lines 133-138) also needs aria-expanded={drawerOpen}.

*Verification: Verified: repo-wide grep finds zero aria-expanded/aria-haspopup/aria-controls; onFocus opener at line 118, panel rendered after header at 148-164, Escape handler at 61-70 with no focus restore, burger at 133-142 all confirmed.*

#### 6. Auto-rotating hero content has no pause/stop mechanism (WCAG 2.2.2)

**🟡 MEDIUM** · `components/HeroHeadline.tsx:10-13`

```
const t = setInterval(() => setI((p) => (p + 1) % WORDS.length), 2400); — h1 word swaps every 2.4s forever; HeroSubRotator.tsx:17-20 same; HeroIndustryDeck.tsx:268-274 auto-advances every 4.5s (AUTO_MS=4500), paused only by mouse hover (lines 281-282).
```

**Fix:** Auto-updating content running >5s needs a pause/stop/hide control (Level A). At minimum: stop rotators after a few cycles or when prefers-reduced-motion is set; pause HeroIndustryDeck on focus-within and touch (onMouseEnter-only pause excludes keyboard/mobile); the h1 churn also makes the page's primary heading unstable for screen readers.

*Verification: Verified: all three intervals confirmed at cited lines (HeroHeadline.tsx:11, HeroSubRotator.tsx:18, HeroIndustryDeck.tsx:270-272 with AUTO_MS=4500 at line 14); deck pause is mouse-only at lines 281-282.*

#### 7. role="listitem" on carousel <button> destroys button semantics

**🟡 MEDIUM** · `components/AppleCarousel.tsx:68-76`

```
<div className="ac-track" ref={trackRef} role="list"> ... <motion.button ... type="button" className="ac-card" role="listitem" onClick={() => setActive(i)}>
```

**Fix:** An explicit role overrides the implicit one — screen readers announce these cards as plain list items, never exposing that they are actionable buttons that open a modal. Wrap each button in an element carrying role="listitem" (or drop the list roles entirely) so the button keeps its native role and 'expands to dialog' can be conveyed (add aria-haspopup="dialog").

*Verification: Verified: role="list" at line 68 and role="listitem" on motion.button at line 75 with onClick opening the modal at line 76.*

#### 8. Carousel modal and mobile drawer lack dialog semantics and accessible names

**🟡 MEDIUM** · `components/AppleCarousel.tsx:133-148`

```
<motion.div className="ac-modal-overlay" ...> <motion.div layoutId={...} className="ac-modal" ...> — no role="dialog", aria-modal, or aria-labelledby; MobileDrawer.tsx:24-39 likewise uses bare divs/aside.
```

**Fix:** PopupCTA already does this correctly (role="dialog" aria-modal aria-labelledby="pc-title"). Mirror it: give the carousel modal role="dialog" aria-modal="true" aria-labelledby pointing at .ac-modal-title, and the drawer role="dialog" aria-modal="true" aria-label="Menu", so assistive tech knows a modal context opened.

*Verification: Verified: carousel modal overlay/panel at lines 133-148 and MobileDrawer.tsx:24-39 carry no dialog ARIA; PopupCTA.tsx:80-82 confirmed as the correct in-repo precedent. Distinct from the focus-management finding (semantics vs focus).*

#### 9. Industry deck tablist is an incomplete ARIA tabs pattern

**🟡 MEDIUM** · `components/HeroIndustryDeck.tsx:293-319`

```
<div className="hd-rail" role="tablist" aria-label="Industry channels"> ... <button ... role="tab" aria-selected={isActive} ...> — no aria-controls/id, no role="tabpanel" on .hd-panel (line 326), no arrow-key navigation or roving tabindex.
```

**Fix:** Either complete the pattern (tabpanel with id + aria-labelledby, arrow-key handler, tabIndex={isActive ? 0 : -1} on tabs) or remove the tab roles and use plain buttons with aria-pressed — a half-implemented tablist sets screen-reader expectations (arrow keys) that silently fail.

*Verification: Verified: tablist/tab/aria-selected at lines 293-303, .hd-panel without tabpanel role at line 326; repo-wide grep confirms zero onKeyDown handlers and zero role="tabpanel".*

#### 10. Scheduler selection state invisible to assistive tech

**🟡 MEDIUM** · `components/Scheduler.tsx:119-127`

```
<button ... className={`sch-slot${isSelected ? " is-selected" : ""}`} onClick={...}>{t}</button> — selected/active state conveyed only via CSS class and color; day buttons (lines 86-96) likewise.
```

**Fix:** Add aria-pressed={isSelected} to slot buttons and aria-pressed={active} to day buttons (or model days as tabs/radiogroup). Without it a screen-reader user booking the consultation — the site's primary conversion — cannot tell which slot is chosen, and the day-switch slot refresh happens silently (consider a polite live region announcing 'Showing 12 slots for Fri 13 Jun').

*Verification: Verified: slot buttons at lines 119-127 and day buttons at lines 86-96 convey state via className only; no aria-pressed/aria-selected/live region anywhere in the file.*

#### 11. "Meeting type" label not associated with the radio group

**🟡 MEDIUM** · `components/BookingForm.tsx:168-180`

```
<div className="bf-field"> <label>Meeting type</label> <div className="bf-mode"> <label className="bf-mode-opt"> <input type="radio" name="mode" ...
```

**Fix:** A bare <label> with no htmlFor labels nothing — screen readers announce the radios as just 'Video call (Google Meet)' with no group context. Wrap the radios in <fieldset><legend>Meeting type</legend> (restyle fieldset to be borderless) so the group name is announced.

*Verification: Verified: bare <label>Meeting type</label> with no htmlFor at line 169, radios at 172/176; no fieldset/legend or role="radiogroup" anywhere in the form.*

#### 12. No <main> landmark on home/products pages and no skip-to-content link site-wide

**🟡 MEDIUM** · `app/page.tsx:21`

```
Sections render directly after <Nav /> with no <main> wrapper (products/page.tsx:81 same); grep finds no skip link in any component; contact/about/career/industries do use <main>.
```

**Fix:** Wrap home and products page content in <main>, and add a visually-hidden 'Skip to content' link as the first focusable element in Nav. Keyboard users currently re-tab through the utility bar, two mega-menu triggers, Get Started, and burger on every page before reaching content.

*Verification: Verified: first <section> at app/page.tsx:21 and products/page.tsx:81 with no <main>; <main> confirmed present only in career/contact/about/industries pages; repo-wide grep finds no skip link (WCAG 2.4.1 bypass-blocks).*

#### 13. Touch targets well under 44px in nav and booking UI

**🟡 MEDIUM** · `app/globals.css:51-65, 79-85`

```
.lang-pill { font-size: 13px; padding: 4px 8px; } (~26px tall); .utility-links a { font-size: 13px; } with no padding (~16px); .bf-slot-clear 'Change' (contact.css:265-274) 11px text + 2px/4px padding; .pc-close 32×32 (site.css:25-27).
```

**Fix:** Bring interactive elements to ≥44×44px effective hit area (WCAG 2.5.5 AAA / iOS HIG; WCAG 2.5.8 AA requires 24px, which the bare utility links and .bf-slot-clear fail outright): add vertical padding or an ::after expansion to utility links and lang-pill, enlarge .bf-slot-clear to a proper button, and bump .pc-close, .mobile-drawer-close, and .ac-modal-close to 44px. These sit on flows (nav, booking, popup dismissal) where mis-taps directly cost conversions.

*Verification: Verified all cited CSS (globals.css:51-65, 79-85; contact.css:265-274; .pc-close 32x32 at site.css:25-27); note 44px is AAA/HIG guidance — the hard AA (2.5.8) failures are the ~16px utility links and ~15px .bf-slot-clear, which keeps medium fair.*

#### 14. No :focus-visible styles anywhere; inputs strip outline

**⚪ LOW** · `app/site.css:54-64`

```
.pc-field input, .pc-field select { ... outline: none; transition: all 150ms; } — grep shows zero `:focus-visible` rules across all 12 CSS files; outline also removed at inline.css:305 and contact.css:301 (outline: 0).
```

**Fix:** Inputs do get a :focus border/box-shadow replacement, but every button and link (nav links, .btn, .sch-day, .sch-slot, .proj-filter, .ac-card, footer links) relies on the default UA ring, which clashes with the premium violet aesthetic and is invisible on some custom backgrounds. Add a global `:focus-visible { outline: 2px solid var(--vigor-violet-300); outline-offset: 2px; }` and component-tuned variants for pill buttons and dark cards.

*Verification: Evidence verified, but severity downgraded high→low: inputs have a clearly visible :focus replacement (violet border + 3px box-shadow at site.css:61-64, contact.css:304-308) and the UA :focus-visible ring is never globally stripped from buttons/links, so this is a polish/consistency gap rather than a WCAG failure.*

#### 15. Form errors not linked to fields (no aria-invalid/aria-describedby)

**⚪ LOW** · `components/BookingForm.tsx:182-186`

```
{error ? (<div className="bf-error" role="alert">{error}</div>) : null} — single generic message; offending inputs never get aria-invalid or aria-describedby. Same pattern in PopupCTA.tsx:171-175.
```

**Fix:** role="alert" announces the message (good), but a screen-reader user tabbing back through the form gets no indication of which field failed. Set aria-invalid on the failing input(s) and aria-describedby pointing at the error id; ideally validate per-field rather than one combined string.

*Verification: Verified: error blocks at BookingForm.tsx:182-186 and PopupCTA.tsx:171-175; repo-wide grep finds zero aria-invalid/aria-describedby.*

#### 16. Headings used as styling inside nav and footer (h4/h5 outside document outline)

**⚪ LOW** · `components/MegaMenu.tsx:23, 51, 99`

```
<h4>{data.title}</h4> ... <h5>{col.heading}</h5> in the mega menu (renders before the page h1 when open); Footer.tsx:99/111 uses <h5> for column labels after page content that ends at h2/h3.
```

**Fix:** Screen-reader heading navigation hits h4/h5 menu labels before the h1 and jumps h2→h5 at the footer. Replace mega-menu and footer headings with <div>/<p> styled identically (they are visual labels, not document structure), or use h2 with an sr-only prefix inside <nav>/<footer> landmarks.

*Verification: Verified: h4 at MegaMenu.tsx:23, h5 at 51 and 99, Footer.tsx h5 at 99 and 111. Severity adjusted medium→low: mega-menu headings only exist in the DOM while the menu is open, and heading-order clutter does not block any task — consistent with the other (low) heading-skip finding.*

#### 17. Skipped heading levels on products and contact pages

**⚪ LOW** · `app/products/page.tsx:88, 122`

```
h1 (line 88) is followed by <h3>Xentr.AI</h3> (line 122) before the first h2 (line 148). Contact page: h1 → h3 'Confirmed.' (BookingForm.tsx:104). Homepage: section h2 → card h4 (Projects.tsx:245).
```

**Fix:** Promote the products-page featured-card h3 to h2 (or demote it to a styled div since .prod-feature is a teaser), make BookingForm's success heading an h2, and use h3 for project-card titles under the 'What we've shipped' h2 so no level is skipped.

*Verification: Verified: h1 at products/page.tsx:88, h3 at 122, first h2 at 148; h3 'Confirmed.' at BookingForm.tsx:104; h4 project titles at Projects.tsx:245.*

#### 18. Language pill is a non-functional button with misleading semantics

**⚪ LOW** · `components/Nav.tsx:78-84`

```
<button type="button" className="lang-pill" aria-label="Language"> <Image src="/assets/UKFlag.png" alt="" ... /> <span>English</span> <svg ...caret... /> — no onClick, no menu, no aria-haspopup/expanded.
```

**Fix:** Screen readers announce 'Language, button' with a dropdown caret implying a switcher, but activating it does nothing. Either implement the language menu (with aria-haspopup/aria-expanded) or render it as a static <span> until the feature exists — fake controls erode trust fastest for AT users.

*Verification: Verified: button at Nav.tsx:78-84 has no onClick handler and no associated menu anywhere in the component tree.*

#### 19. Project filter buttons expose no pressed state and filter silently

**⚪ LOW** · `components/Projects.tsx:218-228`

```
<button type="button" className={`proj-filter${active === f.f ? " active" : ""}`} onClick={() => setActive(f.f)}>{f.label}</button> — active state is class/color only; hidden cards get display:none (line 239) with no announcement.
```

**Fix:** Add aria-pressed={active === f.f} so the current filter is announced, and a polite live region (e.g. 'Showing 4 of 18 projects') after filtering, since hidden cards simply vanish with no feedback for screen-reader users.

*Verification: Verified: filter buttons at lines 218-228 use className only; filtered cards removed via style display:none at line 239 with no live region.*

## Responsive and mobile

#### 1. Mobile drawer top-level links 404 (/capabilities and /solutions routes do not exist)

**🔴 HIGH** · `components/Nav.tsx:170-174`

```
navItems={[ { label: "Capabilities", href: "/capabilities" }, { label: "Solutions", href: "/solutions" }, ...UTILITY_NAV ]} — app/ contains only about/, api/, career/, contact/, industries/[slug]/, products/; next.config.mjs has no rewrites and there is no middleware
```

**Fix:** Point these drawer items to the same destinations the desktop mega menu uses (/#capabilities and /#industries per lib/menus.ts), or build the routes. Mobile users currently 404 from the two primary nav items.

*Verification: Verified hrefs at Nav.tsx:171-172 and absence of routes/rewrites/middleware; lib/menus.ts:16-17 even documents the intent to avoid these 404s, which the drawer violates.*

#### 2. Mega menu vs mobile drawer parity: six industry landing pages unreachable on mobile

**🔴 HIGH** · `components/MobileDrawer.tsx:54-67`

```
Drawer renders only 5 flat links; mega menu (lib/menus.ts:63-78) links /industries/manufacturing…/immersive, but .main-links and .mega-panel are display:none at <=960px (globals.css:176, 422-424). /industries/ hrefs exist nowhere else except cross-links on the industry pages themselves; footer 'Industries' column links all go to /#industries (Footer.tsx:26-31)
```

**Fix:** Mirror the MENUS data inside the drawer (accordion groups for Capabilities/Solutions) so the six /industries/[slug] landing pages are reachable on <=960px viewports. Today they are desktop-hover-only.

*Verification: Confirmed via grep: only entry points to /industries/[slug] are lib/menus.ts (mega menu, hidden <=960px) and industry-page cross-links. Corrected one claim: /products IS reachable on mobile via the footer Product column (Footer.tsx:7-10), so the finding is scoped to the six industry pages.*

#### 3. Mobile drawer CTAs use bare hash anchors that silently no-op on every page except home

**🔴 HIGH** · `components/MobileDrawer.tsx:69-76`

```
<a className="btn btn-primary" href="#contact"> (line 70) and <a className="btn btn-ghost" href="#industries"> (line 73) — ids #contact/#industries exist only in app/page.tsx (lines 350 and 128); clicking on /about, /career, /contact, /products or any industry page closes the drawer and navigates nowhere
```

**Fix:** Use absolute paths (/contact or /#contact, /#industries). Since the header Get Started button is hidden <=960px (globals.css:179), these broken anchors are the only header-level conversion path on every non-home page.

*Verification: Verified anchors and grepped all id= attributes: #contact/#industries/#capabilities exist only on app/page.tsx. High severity fair — primary mobile conversion CTA is dead on all non-home pages.*

#### 4. Hero industry deck hidden entirely on phones; its purpose-built mobile CSS is dead code

**🟡 MEDIUM** · `app/globals.css:461`

```
.hero-schematic { display: none !important; } at @media (max-width: 720px) — page.tsx:43 wraps <HeroIndustryDeck /> in .hero-schematic, and liveboard.css:202-215 defines a <=720px layout for the same deck (.hd-body 1fr, .hd-rail horizontal scroll) that can never apply
```

**Fix:** Remove the display:none so the existing <=720px deck layout (single column, horizontally scrollable tab rail) renders; the mobile hero currently loses the site's signature proof element. If hiding is intentional, delete the unreachable liveboard.css mobile block.

*Verification: Evidence verified exactly; downgraded high→medium because hiding a heavy interactive widget on phones is a plausible deliberate pattern (the !important suggests intent) — the certain defect is the intent conflict and dead CSS, not unambiguous breakage.*

#### 5. Popup CTA modal sized with 100vh — clipped by iOS Safari toolbars

**🟡 MEDIUM** · `app/inline.css:262-263`

```
.pop-cta { … max-height: calc(100vh - 48px); overflow-y: auto; } inside #pop-cta-overlay (position:fixed, align-items:center) — on iOS Safari 100vh resolves to the large viewport, so when browser chrome is expanded the centered modal can extend behind the toolbar, hiding the submit row. No dvh/svh units exist anywhere in the codebase
```

**Fix:** Add max-height: calc(100dvh - 48px) after the 100vh declaration (kept as fallback). Optionally apply the same treatment to .ac-modal's max-height: min(82vh, 720px) in carousel.css:180 if that modal gains taller content.

*Verification: Verified at inline.css:262; corrected the draft's claim of a 'duplicate rule in site.css' — site.css styles .pop-cta padding only and has no max-height rule, and .ac-modal lives in carousel.css:180 (min(82vh,720px)), not inline.css.*

#### 6. Form inputs at 14px font-size trigger iOS Safari auto-zoom on focus

**🟡 MEDIUM** · `app/contact.css:290-304`

```
.bf-field input, .bf-field textarea, .bf-field select { … font-size: 14px; } (contact.css:295) — same 14px on .pop-cta input/select (inline.css:299-305) and .pc-field input/select (site.css:54-60). No 16px override exists at any breakpoint, and layout.tsx exports no viewport meta that would suppress zoom
```

**Fix:** Set input/select/textarea font-size to 16px at mobile widths (or globally). iOS zooms the page on focus for any control under 16px, breaking the booking-form layout mid-conversion.

*Verification: All three cited declarations verified; grepped for counter-evidence (16px input overrides, maximum-scale/user-scalable viewport meta) and found none — Next.js default viewport does not suppress focus zoom.*

#### 7. No coherent breakpoint system — nine ad-hoc widths across CSS files, some conflicting

**🟡 MEDIUM** · `app/globals.css:175-184, 419-471`

```
Distinct max-widths in use across app/*.css: 1100 (x3), 1080 (x2), 960 (x4) + 961 min, 920 (x2), 720 (x12), 640 (x1), 560 (x3), 540 (x1), 480 (x2). The same .pop-cta component gets mobile rules at 540px (inline.css:327) and 560px (site.css:79)
```

**Fix:** Standardize on 3-4 tokens (e.g. 1100/960/720/480) and align contact/industries (920) and products (1080/640) to them; resolve the .pop-cta 540-vs-560 duplicate so the modal has one mobile rule.

*Verification: Breakpoint census verified by grep across all app/*.css; the .pop-cta 540 vs 560 duplicate confirmed at inline.css:327 and site.css:79.*

#### 8. Manifesto numeral clamp floor inverted — locked at 160px on phones

**🟡 MEDIUM** · `app/inline.css:806`

```
.manifesto-num { font-size: clamp(160px, 24vw, 320px); } — 24vw drops below the 160px floor for any viewport under ~667px, so the decorative numeral renders 160px tall on a 360px screen. No media query anywhere overrides .manifesto-num; the only mobile manifesto rule is .manifesto-inner { 1fr } at 1100px (inline.css:895)
```

**Fix:** Lower the floor (e.g. clamp(96px, 24vw, 320px)) or reduce it in the 720px media query so the numeral scales with the viewport instead of dominating a phone screen above the manifesto copy.

*Verification: Declaration verified at inline.css:806; grepped all manifesto rules and confirmed no mobile override exists — at 360px the numeral is 44% of viewport width.*

#### 9. Industry-page hero title has no mobile type-scale step (48px floor unscaled)

**🟡 MEDIUM** · `app/industries.css:56-64`

```
.ind-title { font-size: clamp(48px, 7vw, 88px); line-height: 0.98; } — industries.css media blocks at 431 (920px) and 437 (560px) contain no .ind-title override, unlike .hero-headline (globals.css:445 clamp(40px,11vw,64px), 480px: clamp(36px,10vw,56px)) and .contact-title (contact.css:557 → 44px)
```

**Fix:** Add an .ind-title override in the existing 560px block (e.g. clamp(36px, 10vw, 48px)) so industry heroes match the rest of the site's mobile display scale; at 320-360px, 7vw is far below the 48px floor so the title never scales down.

*Verification: Verified .ind-title at industries.css:56-64 and inspected both media blocks (431-442) — no title override; sibling pages do step their display type down at mobile widths.*

#### 10. Header 'Get Started' CTA removed on mobile, leaving only the burger

**⚪ LOW** · `app/globals.css:175-181`

```
@media (max-width: 960px) { .utility-bar { display: none; } .main-links { display: none; } .main-inner { grid-template-columns: auto 1fr; } .get-started { display: none; } } — free space remains next to the logo in the 2-column grid
```

**Fix:** Keep a compact Get Started pill beside the burger on mobile (there is room in the 2-column grid). Hiding the primary CTA behind a drawer weakens mobile conversion on a lead-gen site.

*Verification: Evidence verified at globals.css:175-181; downgraded medium→low because CTA-behind-burger is a common deliberate pattern, and once the drawer's broken anchor (separate high finding) is fixed the CTA is one tap away.*

#### 11. Conflicting !important mobile grid overrides between globals.css and inline.css

**⚪ LOW** · `app/globals.css:457-468`

```
globals.css:463 @media 720px .cap-grid { grid-template-columns: 1fr 1fr !important } silently defeats inline.css:900 .cap-grid { grid-template-columns: 1fr } at the same width; globals.css:451/454 also override .footer-top, which only exists in CSS (site.css:332) — Footer.tsx renders ace-footer classes, so the rules target nothing
```

**Fix:** Pick one owner per component for responsive rules and delete the dead/overridden blocks (.footer-top rules, inline.css cap-grid 720px rule). The !important layer makes mobile behavior unpredictable for future edits.

*Verification: Both conflicts verified; grep confirmed footer-top appears in no TSX file, only CSS — Footer.tsx (line 74+) uses ace-footer classes exclusively.*

#### 12. scroll-padding-top fixed at desktop nav height (130px) on all viewports

**⚪ LOW** · `app/globals.css:28-29`

```
html { scroll-padding-top: 130px; } section[id] { scroll-margin-top: 130px; } — no responsive override exists (only other scroll-padding rules are horizontal, carousel.css:11-12); on mobile the utility bar is hidden and main-inner padding shrinks to 14px at 480px, so the sticky header is far shorter than 130px
```

**Fix:** Reduce scroll-padding/scroll-margin to ~80px inside the max-width:960px media query so anchor jumps (#industries, #capabilities) don't land with a 60px+ dead gap above the section heading on mobile.

*Verification: Verified at globals.css:28-29 and grepped for responsive overrides — none exist; mobile header is one bar (~66-70px) vs the 130px desktop allowance.*

#### 13. Scheduler header and card padding not adapted for ~360px screens

**⚪ LOW** · `app/contact.css:82-97`

```
.sch { padding: 26px 28px; } .sch-head { display: flex; justify-content: space-between; align-items: flex-end; } — no flex-wrap and no padding reduction in the 560px block (contact.css:552-557); Scheduler.tsx:71-79 renders 'Pick a 30-minute slot' plus the 'Malaysia · MYT (UTC+8)' chip side by side in ~262px of content width
```

**Fix:** In the 560px block, add .sch { padding: 20px 16px; } and .sch-head { flex-wrap: wrap; gap: 8px; } so the title and timezone chip stack cleanly instead of wrapping mid-phrase; this also widens the 3-column slot grid.

*Verification: Verified .sch/.sch-head rules at contact.css:82-97, the JSX at Scheduler.tsx:71-79, and confirmed the 560px block only adjusts .sch-slots, not the card or header.*

#### 14. Sub-44px touch targets: footer links, booking-form Clear, project filters

**⚪ LOW** · `app/footer.css:75-83`

```
.ace-footer-col ul { gap: 8px } with inline 14px links (~22px hit area, footer.css:75-82); .bf-slot-clear { font-size: 11px; padding: 2px 4px } (contact.css:265-274); .proj-filter { padding: 8px 16px; font-size: 13px } (inline.css:153-161)
```

**Fix:** Give footer links display:block with ~6px vertical padding, bump .bf-slot-clear to a min 44x32px hit area (padding: 8px 10px), and raise .proj-filter to ~10px vertical padding on touch widths to approach the 44px guideline.

*Verification: All three declarations verified at the cited locations; no touch-width padding overrides exist for any of them.*

#### 15. Drawer body-scroll lock uses overflow:hidden, which iOS Safari ignores for touch

**⚪ LOW** · `components/MobileDrawer.tsx:15-21`

```
useEffect sets document.body.style.overflow = "hidden" on mount and restores on cleanup — iOS Safari can still rubber-band scroll the page behind the fixed drawer; grep confirms no overscroll-behavior or touch-action rules exist anywhere in app/ or components/
```

**Fix:** Use the position:fixed body-lock pattern (store scrollY, set body position:fixed/top:-y, restore on close) or add overscroll-behavior: contain on .mobile-drawer-panel so the page can't scroll behind the open drawer on iOS.

*Verification: Verified the effect at MobileDrawer.tsx:15-21 and confirmed no compensating overscroll/touch-action CSS exists; known iOS Safari limitation, low severity is fair.*

<details><summary>Rejected during verification</summary>

- **Gemini section pins stage pills with vh-based sticky offsets — shifts as iOS toolbar collapses** — The cited CSS exists (gemini.css:40-50, top: 60vh; margin: 60vh auto 0 inside .gem-root min-height:140vh), but the claimed failure mechanism is wrong: vh is a stable unit on both iOS Safari and Android Chrome — it resolves once against the large viewport and does NOT re-resolve as browser chrome shows/hides, so the pills cannot 'jump 50-80px' during scroll. Only dvh-based lengths re-resolve dynamically, and the proposed fix (top: 60svh) would merely change the constant, not eliminate any jump. The residual concern (pills sitting proportionally lower when chrome is expanded) is speculative and minor.

</details>

## SEO and live site

#### 1. All SEO metadata points to vigordigital.org, a domain the site no longer serves on

**🔴 HIGH** · `app/layout.tsx:6, 12, 40`

```
const SITE_URL = "https://vigordigital.org" (line 6) feeds metadataBase (line 12) and og:url (line 40). Live check today: `curl -sI https://vigordigital.org` returns HTTP/2 301 -> http://thevigor.co (Hostinger LiteSpeed, insecure http target), and subpaths 404 (`curl -sI https://vigordigital.org/about` -> HTTP/2 404, /assets/vigor-full-logo.svg -> 404). The site actually serves on https://thevigor.co.
```

**Fix:** Change SITE_URL to "https://thevigor.co" so metadataBase, og:url and canonical resolve to the live domain. Separately fix the existing apex redirect at the host: it currently targets insecure http://thevigor.co and only covers the root — make it a path-preserving 301 to https://thevigor.co (apex and www).

*Verification: Code confirmed at cited lines; live evidence corrected — apex returns 301 (insecure http target), not 404 as drafted; subpaths do 404. Core issue (metadata on non-serving domain) fully verified.*

#### 2. Static root-layout canonical makes every page canonicalize to the dead-domain homepage URL

**🔴 HIGH** · `app/layout.tsx:59-61`

```
alternates: { canonical: SITE_URL } — verified live today: /, /about, /contact and /industries/manufacturing all emit <link rel="canonical" href="https://vigordigital.org"/>, telling Google every subpage is a duplicate of a homepage on a different domain that 301s away (and whose subpaths 404). No per-page canonical override exists anywhere (grep across app/, components/, lib/ found only this one).
```

**Fix:** Remove the static canonical from the root layout. With metadataBase fixed to https://thevigor.co, add per-page canonicals (alternates: { canonical: "/about" } etc., and `/industries/${slug}` inside generateMetadata) so each URL self-canonicalizes.

*Verification: Code at lines 59-61 exact; live canonical tag re-verified on all four pages via curl; grep confirmed no per-page mitigation.*

#### 3. og:image is a 515-byte SVG logo falsely declared 1200x630, resolving to a 404 URL

**🟡 MEDIUM** · `app/layout.tsx:44-51, 57`

```
images: [{ url: "/assets/vigor-full-logo.svg", width: 1200, height: 630 }] (and twitter.images line 57) — live og:image resolves to https://vigordigital.org/assets/vigor-full-logo.svg which returns HTTP/2 404 (verified by curl); the SVG itself is 515 bytes, and SVG is unsupported as og:image by Facebook, LinkedIn, WhatsApp and X, so social previews render with no image even after the domain fix.
```

**Fix:** Create a real 1200x630 raster share card (public/og.png), reference it in openGraph.images and twitter.images, and fix metadataBase so the absolute URL resolves on thevigor.co. Industry pages' og images (lib/industries.ts heroImage paths) inherit the same dead-domain resolution and are fixed by the same metadataBase change.

*Verification: All evidence re-verified live (404 on absolute URL, 515-byte SVG); severity lowered to medium because the 404-domain component is remediated by the SITE_URL finding — the residual unique issue is the unsupported SVG format and fake dimensions.*

#### 4. No sitemap — app/sitemap.ts missing and live /sitemap.xml returns 404

**🟡 MEDIUM** · `app/sitemap.ts:n/a (file does not exist)`

```
find across app/ and public/ shows no sitemap.ts/sitemap.xml; live check: `curl -sI https://thevigor.co/sitemap.xml` -> HTTP/2 404.
```

**Fix:** Add app/sitemap.ts returning all 11 routes (/, /products, /about, /contact, /career, and the six /industries/[slug] pages via INDUSTRIES from lib/industries.ts) with lastModified dates, then submit it in Google Search Console.

*Verification: Absence confirmed in repo and live; severity lowered to medium — an 11-page fully nav-interlinked site is crawlable without a sitemap, so impact is moderate rather than high. Route count of 11 verified (6 industry slugs in lib/industries.ts).*

#### 5. /contact (primary conversion page) has no metadata — inherits the homepage title and description

**🟡 MEDIUM** · `app/contact/page.tsx:1-9`

```
"use client" at line 1 with no metadata export and no app/contact/layout.tsx (directory contains only page.tsx) — verified live: /contact serves <title>VIGOR — Engineered, not pitched.</title> and the homepage meta description instead of contact-specific copy.
```

**Fix:** Client components cannot export metadata. Move the interactive body (useState, Scheduler, BookingForm) into components/ContactClient.tsx and make app/contact/page.tsx a server component that exports metadata (e.g. title "Contact", description about the 30-minute consultation) and renders the client component.

*Verification: Confirmed in code (grep shows no metadata export for contact, no contact layout file) and live via curl; severity medium is fair for the main conversion page.*

#### 6. Brand name duplicated in every page title: "About — VIGOR Digital · VIGOR Digital"

**🟡 MEDIUM** · `app/layout.tsx:15 (plus app/about/page.tsx:7, app/career/page.tsx:7, app/products/page.tsx:6, app/industries/[slug]/page.tsx:20)`

```
Layout template "%s · VIGOR Digital" (line 15) combines with page titles that already hardcode the brand — live <title> tags verified: "About — VIGOR Digital · VIGOR Digital" and "Manufacturing — VIGOR Digital · VIGOR Digital".
```

**Fix:** Strip the hardcoded "— VIGOR Digital" / "— VIGOR" suffix from every per-page title (use bare "About", "Careers", "Products", `${ind.label}`) and let the layout template append the brand exactly once.

*Verification: All five cited line numbers verified exact in code; duplicated titles re-verified in live HTML for /about and /industries/manufacturing.*

#### 7. No Organization/LocalBusiness JSON-LD anywhere on the site

**🟡 MEDIUM** · `app/layout.tsx:67-82`

```
grep for ld+json/schema.org across app/, components/, lib/ returns zero hits; live homepage HTML contains 0 occurrences of application/ld+json (verified via curl | grep -c).
```

**Fix:** Inject an Organization (or ProfessionalService) JSON-LD script in the root layout: name VIGOR Digital, legalName "Vigor Digital Solution Sdn. Bhd.", url https://thevigor.co, logo, Penang/Malaysia address, contactPoint, and sameAs links. This matters for a company selling to government and enterprise buyers searching the brand.

*Verification: Absence confirmed both in source (grep exit 1) and in live homepage HTML (count 0); RootLayout body at lines 67-82 is where the script would go.*

#### 8. No robots.txt — app/robots.ts missing and live /robots.txt returns 404

**⚪ LOW** · `app/robots.ts:n/a (file does not exist)`

```
No robots.ts in app/ and no robots.txt in public/ (find verified); live check: `curl -sI https://thevigor.co/robots.txt` -> HTTP/2 404.
```

**Fix:** Add app/robots.ts allowing all user-agents, disallowing /api/, and pointing to https://thevigor.co/sitemap.xml. Note: the previously reported x-robots-tag: noindex header is confirmed ABSENT today on thevigor.co (no x-robots-tag header; page meta robots is index, follow), so only the missing file needs fixing.

*Verification: Absence confirmed in repo and live, and noindex-header absence re-verified; severity lowered to low because a 404ing robots.txt is treated as allow-all by crawlers — the only real loss is the Sitemap pointer.*

#### 9. SVG-only favicon; /favicon.ico 404s and no apple-touch-icon

**⚪ LOW** · `app/layout.tsx:62-64`

```
icons: { icon: "/assets/vigor-logomark.svg" } is the only icon declared; live `curl -sI https://thevigor.co/favicon.ico` -> HTTP/2 404; find confirms no app/icon.* or apple-icon.* files and no .ico/.png favicons in public/; live HTML emits only rel="icon" href="/assets/vigor-logomark.svg".
```

**Fix:** Add app/icon.png (32/180/512 variants or a single 512px PNG) and app/apple-icon.png so Safari, older browsers, Google SERP favicons, and iOS home-screen pins all resolve; keep the SVG as an additional icon entry.

*Verification: Code lines exact; favicon.ico 404 and file absence re-verified; low severity fair.*

#### 10. Industry meta descriptions hard-truncate mid-word at 160 characters

**⚪ LOW** · `app/industries/[slug]/page.tsx:21, 24`

```
description: ind.lede.slice(0, 160) at line 21 (and again in openGraph at line 24) — all six ledes in lib/industries.ts are 237-284 chars so every industry page truncates; live /industries/manufacturing description verified ending "...that survive shift changes and fl" (cut mid-word, no ellipsis).
```

**Fix:** Add a dedicated `metaDescription` field (<=155 chars, hand-written) per industry in lib/industries.ts, or at minimum truncate at the last word boundary and append an ellipsis. SERP snippets that cut mid-word read as broken on a premium site.

*Verification: Lines exact; measured all six lede lengths (237-284 chars) confirming truncation hits every industry page; live mid-word cut re-verified.*

<details><summary>Rejected during verification</summary>

- **www.thevigor.co redirects through an insecure http:// hop on a different host (Hostinger)** — Not reproducible today. Re-ran `curl -sI https://www.thevigor.co` three times (including with Cache-Control: no-cache): it returns HTTP/2 200 served directly by Cloudflare with no Location header and no Hostinger/LiteSpeed involvement; `curl -sI http://www.thevigor.co` returns a clean 308 to https://www.thevigor.co. The claimed HTTPS-to-HTTP downgrade hop does not exist anymore (it does still exist on the apex of the OTHER domain, vigordigital.org -> http://thevigor.co, which is folded into the confirmed SITE_URL finding's recommendation). The drafted evidence and recommendation describe a state that is no longer current, so the finding as written is wrong.

</details>

## Additional findings (completeness critic)

#### 1. Lead APIs have zero anti-abuse protection; /api/book works as an outbound email relay to arbitrary addresses

**🔴 HIGH** · `app/api/book/route.ts:191-207`

```
The booking route emails any address supplied in the POST body: `to: [email]` with attacker-controlled name/company/brief interpolated into the subject (`Confirmed: 30-min Vigor consultation · ${slotHuman}`) and HTML body. There is no rate limiting, CAPTCHA, honeypot, or origin/referer check on either route — `grep -rni "ratelimit|captcha|turnstile|recaptcha|honeypot" app components lib` returns zero matches. /api/contact (lines 65-79) is equally unprotected and can be scripted to flood the two internal RECIPIENTS inboxes, burning the Resend quota and sender reputation.
```

**Fix:** Add per-IP rate limiting (e.g. Upstash Ratelimit or an in-memory token bucket behind Vercel), a hidden honeypot field plus minimum-fill-time check, and ideally Cloudflare Turnstile on both forms. Consider not sending the user-confirmation email until the lead is verified, or send it via a template that does not reflect free-text fields.

#### 2. Booking funnel promises a Google Meet link that no system ever generates — video-call bookers cannot join the meeting

**🔴 HIGH** · `app/api/book/route.ts:117-120, 145`

```
For the default `video` mode the location is the literal string `"Google Meet (link will be shared in calendar invite)"` — but the calendar invite IS the hand-built .ics generated in this same route, whose LOCATION field is that exact string (buildICS line 47). The route's only external calls are two fetches to api.resend.com; there is no Google Calendar/Meet integration anywhere in the repo, so the promised link never exists. The confirmation email (line 161) doubles down: "The .ics file attached to this email opens in Google Calendar..." with no join URL inside.
```

**Fix:** Either integrate Google Calendar API (events.insert with conferenceDataVersion=1) to create a real Meet link and send Google's native invite, or change the copy to "We'll reply within 24h with the Meet link" and add an explicit manual step to the internal notification email.

#### 3. Email sender defaults to Resend's sandbox address onboarding@resend.dev — lead confirmation emails are rejected and the failure is silently swallowed

**🔴 HIGH** · `app/api/book/route.ts:6, 190-207`

```
`const FROM = process.env.CONTACT_FROM || "Vigor Website <onboarding@resend.dev>";` (duplicated in app/api/contact/route.ts line 6). Resend's documented restriction is that onboarding@resend.dev can only deliver to the account owner's own verified address — so with CONTACT_FROM unset, the prospect-facing confirmation (`to: [email]`) is rejected by Resend. The route treats this as best-effort and swallows it: `.catch((e) => console.warn("[book] user confirmation failed", e))` (line 207), while BookingForm.tsx line 107 simultaneously tells the user "Calendar invite (.ics) on its way to your inbox." Even when CONTACT_FROM is set, no code validates it, and a misconfigured env silently reverts to the test sender (also a DMARC-misaligned domain for a business sending booking confirmations).
```

**Fix:** Remove the resend.dev fallback — fail loudly at startup (or return 503) if CONTACT_FROM is unset. Send from a verified thevigor.co address with SPF/DKIM/DMARC configured. Make the user-confirmation send result-checked, and have BookingForm only claim the invite was sent when the API confirms it.

#### 4. Scheduler has no availability source — all 12 slots on all 14 days are always shown bookable; double-bookings and public-holiday bookings are guaranteed

**🟡 MEDIUM** · `components/Scheduler.tsx:22-48, 104`

```
TIME_SLOTS is a static client-side array of 12 times rendered for `nextBusinessDays(14)`; the count badge always reads `{TIME_SLOTS.length} slots` (line 104). Nothing fetches existing bookings, and /api/book accepts any structurally-valid future slot with no conflict check (book/route.ts lines 92-105 validate only format and past-ness). Two prospects can confirm the same 30-minute slot and both receive "Confirmed." `nextBusinessDays` (lines 37-48) excludes only Saturday/Sunday — Malaysian public holidays (Hari Raya, CNY, Merdeka, state holidays) are fully bookable.
```

**Fix:** Back the scheduler with a real availability source — simplest is a Google Calendar free/busy lookup or a KV store of taken slots checked in /api/book (return 409 on conflict) and fetched by the Scheduler. Add a Malaysian public-holiday exclusion list (national + Penang state holidays).

#### 5. No security headers anywhere: no CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, or Permissions-Policy

**🟡 MEDIUM** · `next.config.mjs:1-6`

```
The entire Next config is `{ reactStrictMode: true }` — no `headers()` function, and there is no middleware.ts anywhere in the repo (verified via full file listing). The site renders user-adjacent content with dangerouslySetInnerHTML, loads third-party fonts, and collects PII through two POST endpoints, all with browser-default header protections only.
```

**Fix:** Add an async headers() block in next.config.mjs (or middleware) setting Strict-Transport-Security, X-Content-Type-Options: nosniff, X-Frame-Options: DENY (or frame-ancestors via CSP), Referrer-Policy: strict-origin-when-cross-origin, Permissions-Policy, and a Content-Security-Policy scoped to self + fonts.googleapis.com/fonts.gstatic.com.

#### 6. Hand-rolled ICS has no RFC 5545 escaping or 75-octet line folding; user-controlled name is injectable into ICS properties

**🟡 MEDIUM** · `app/api/book/route.ts:45-49`

```
`SUMMARY:${opts.summary.replace(/\n/g, " ")}` strips only \n (a mid-string \r from the JSON payload survives, since trim() only strips ends), and `ATTENDEE;CN=${opts.attendeeName};RSVP=TRUE:mailto:${opts.attendeeEmail}` interpolates the user's name completely raw — a name containing `;`, `,`, `:` or a carriage return corrupts the component or injects extra ICS parameters/properties. TEXT values are never escaped per RFC 5545 (commas/semicolons must be backslash-escaped), and no content line is folded at 75 octets — the placeholder-encouraged "one paragraph" brief lands in DESCRIPTION as one multi-hundred-octet line that strict parsers (Outlook desktop notably) reject.
```

**Fix:** Use a maintained ICS library (e.g. `ics` npm package) or add a sanitize/escape function (strip CR/LF, escape \\ ; , per RFC 5545) plus 75-octet folding with CRLF+space continuation for every interpolated value.

#### 7. The site's only project-inquiry form cannot be reached by any deliberate user action — its sole trigger is a 2-minute timer on the homepage

**🟡 MEDIUM** · `components/PopupCTA.tsx:12-20`

```
PopupCTA is the only caller of /api/contact in the codebase (grep verified), it is mounted only on the homepage (app/page.tsx line 367 — not on /contact, /products, /about, or the six industry pages), and its only working trigger is `setTimeout(() => { setOpen(true); ... }, 120000)` gated by sessionStorage to once per session. The intended manual trigger queries `[data-pop-cta]`, which exists on zero elements. Net effect: the qualification form (project type, budget, timeline) that feeds /api/contact is unreachable on purpose by any visitor; /contact only offers the meeting scheduler, which demands picking a slot before submitting anything.
```

**Fix:** Give the inquiry form a permanent home — a section or tab on /contact ("Not ready for a call? Send the brief") and wire real buttons to open the popup. Keep or drop the timer separately; the form's existence should not depend on it.

#### 8. Contact-funnel dead end: success state self-dismisses after 2.4 seconds and the lead receives no acknowledgment email or reference

**🟡 MEDIUM** · `components/PopupCTA.tsx:61-65`

```
After a successful POST: `setSubmitted(true); setTimeout(() => { setOpen(false); setSubmitted(false); }, 2400);` — the "Got it. A VIGOR engineer will reach out within 48 hours." message vanishes after 2.4s and the modal closes, leaving the visitor on the unchanged homepage with no record. Server-side, app/api/contact/route.ts sends only the internal notification to RECIPIENTS (lines 71-78); unlike the booking route, no confirmation of any kind is sent to the submitter's email.
```

**Fix:** Keep the success state on screen until the user dismisses it (with next-step links: book a call, WhatsApp), and send a short acknowledgment email to the lead restating what they submitted and the response SLA.

#### 9. Zero client proof site-wide: no testimonials, no client quotes, no published or linkable case studies on a lead-generation services site

**🟡 MEDIUM** · `app/industries/[slug]/page.tsx:117-132`

```
A repo-wide grep for testimonial/case-study/quote patterns returns no testimonial content anywhere. Industry-page "RECENT WORK" cards are unlinked stubs rendering only `{p.tag}`, `{p.title}`, `{p.meta}` (lines 118-124), and the page itself concedes the gap in visible copy: "Detailed case studies (P/A/O/M/Q with named engineer + outcome metric) are published as we secure customer permission." (lines 126-128). Homepage project cards and carousel modals likewise link to no detail pages. For a site whose qualifiers demand RM 500k-1M+ budgets, there is no third-party voice or verifiable outcome anywhere a buyer can cite internally.
```

**Fix:** Ship at least 2-3 real case-study pages (challenge/approach/outcome metric, even anonymized: "Tier-1 Penang EMS manufacturer") and one or two attributed quotes — Penang Adventist and the named agency partners are obvious first asks. Link project cards to them.

#### 10. English-only site with no Bahasa Malaysia version or hreflang while explicitly targeting Malaysian government and PDPA/MyDIGITAL-bound buyers

**🟡 MEDIUM** · `app/layout.tsx:39, 59-61, 69`

```
`<html lang="en">`, openGraph `locale: "en_MY"`, and `alternates: { canonical: SITE_URL }` with no `languages` entry are the only locale signals in the codebase — a full grep for hreflang/Bahasa/locale finds nothing else, and there is no locale routing. Meanwhile the site sells a /industries/government vertical ("VMS, ESG, citizen platforms"), claims SIRIM/MIDA/MIMOS/NCER alignment, and lib/industries.ts line 121 qualifies healthcare leads on "PDPA / MyDIGITAL alignment as a hard constraint". Malaysian public-sector procurement and citizen-platform stakeholders routinely operate in Bahasa Malaysia.
```

**Fix:** Decide i18n posture explicitly: either add a BM locale for at minimum the government/healthcare landing pages, contact page, and privacy policy (Next.js i18n routing + alternates.languages with ms-MY hreflang), or remove the dead language pill and document English-only as a deliberate choice.

#### 11. Contradictory response-SLA promises across the funnel: 24 hours on booking surfaces vs 48 hours in the inquiry popup

**⚪ LOW** · `components/PopupCTA.tsx:116, 122`

```
PopupCTA promises twice "A VIGOR engineer will reach out within 48 hours", while BookingForm.tsx line 189 says "No marketing list. We respond within 24 hours.", app/contact/page.tsx line 88 says "We respond to every booking within 24 hours during the work week.", and the booking confirmation email (app/api/book/route.ts line 164) says "we respond within 24 hours". Same company, same funnel, two different commitments.
```

**Fix:** Pick one SLA (24h business days is already the dominant claim) and use it verbatim in all four locations; extract it to a shared constant so it cannot drift again.

#### 12. .gitignore misses plain .env and .env.production — the RESEND_API_KEY secret is one habit away from being committed

**⚪ LOW** · `.gitignore:5`

```
The only env pattern is `.env*.local`, which does not match `.env` or `.env.production`. Both API routes depend on `process.env.RESEND_API_KEY` (app/api/book/route.ts line 108), so a developer creating a plain `.env` to run the booking flow locally would commit a live email-sending API key. Git history is currently clean (`git log --all --diff-filter=A -- "*.env*"` returns nothing), so this is preventive.
```

**Fix:** Replace the line with the standard Next.js set: `.env*` (optionally re-include `!.env.example`) and add an .env.example documenting RESEND_API_KEY and CONTACT_FROM.

---

*Generated by a 25-agent audit workflow (12 dimension auditors + 12 adversarial verifiers + completeness critic), run 2026-06-12. Subagent budget: ~1.43M tokens, 394 tool calls.*