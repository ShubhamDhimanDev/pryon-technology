# Pryon homepage — research & plan (v2)

## 1. What we researched

Sources: [Blend B2B – 10 best B2B homepages 2026](https://www.blendb2b.com/blog/the-10-best-b2b-homepage-examples),
[DesignRevision – B2B SaaS landing page patterns](https://designrevision.com/blog/b2b-saas-landing-pages.md),
[Veza – best SaaS homepages 2026](https://vezadigital.com/post/best-saas-homepage-design-examples),
[Webolutions – homepage structure that converts](https://webolutionsmarketingagency.com/blog/online-marketing/how-to-structure-a-homepage-that-converts-the-complete-webolutions-framework/),
[Conversion Rate Experts – sticky CTA](https://conversion-rate-experts.com/sticky-cta-win-report/),
[OpenDesigner – Stripe / Linear / Vercel design systems](https://opendesigner.io/tr/blog/recreating-stripe-linear-vercel-design-systems-with-design-md),
[Plus Addons – web design trends 2026](https://theplusaddons.com/blog/web-design-trends-2026/),
[Speckyboy – long scrolling](https://speckyboy.com/long-scrolling-web-design-trend.md).

### Findings that matter for us
| Finding | What we do |
|---|---|
| Hero = outcome headline + one clear CTA + a *visual of the product*, answered in ~5 seconds. | Keep the hero; the animated system map is the product visual. |
| Section order that converts: Hero → proof bar → problem/solution → features as benefits → case studies → CTA path → repeated closing CTA. | Same order, adapted (see §3). |
| Show, don't describe: demos, live previews, before/after, workflow animations beat paragraphs. | Each service gets an animated mini-scene instead of a text card. |
| Bento / visual blocks beat plain text grids; 6–9 tiles is the sweet spot. | 6 services, 3 case studies. |
| Scrollytelling works with 3 mechanics: reveals, pinned sections, scroll-linked progress. Avoid stacking 6–7 pinned sections; need reduced-motion and mobile fallbacks. | 3 pinned sections only (statement, services, work). All fall back to normal stacked layout on mobile and for reduced-motion. |
| Stripe/Linear/Vercel: the motion does the work; keep colour minimal, transitions purposeful, never decorative. | Brand guide already says "no decorative effects without a business purpose". |
| Named proof with numbers wins — but anonymous/fake proof hurts. | No invented stats. Charts use *public thresholds*, *illustrative models (labelled)*, or *the visitor's own inputs*. |
| Performance: each extra second costs ~7% conversions; LCP < 2.5 s. | No chart/animation libraries beyond `motion`; charts are hand-written SVG; images via `next/image`, lazy, AVIF/WebP. |
| Sticky / repeated CTA lifts conversion. | Sticky nav CTA + CTA in each pinned stage + closing form. |

## 2. Honesty rules for visuals
- No invented client numbers, logos or testimonials.
- Charts must be one of: (a) Google's published Core Web Vitals thresholds, (b) a clearly-labelled *illustrative model*, (c) a calculator driven by the visitor's inputs with the assumption shown and editable.
- AI images contain **no readable text, logos or UI copy** (see `docs/prompts/images.md`).

## 3. Page plan

| # | Section | Format | Notes |
|---|---|---|---|
| 1 | Hero | Full-screen, staggered intro, tilt panel | `min-h` = viewport minus nav |
| 2 | Stack strip | Marquee | unchanged |
| 3 | **Statement** | **Pinned full-screen**, words light up with scroll over a parallax image | Brand line + four pillars |
| 4 | **Solutions** | **Pinned full-screen scrollytelling**: left copy cross-fades, right animated scene per service, clickable progress rail | Replaces the card grid on desktop; stacked cards on mobile |
| 5 | **Work** | **Pinned horizontal gallery**, one full-screen panel per product with image | Stacked on mobile |
| 6 | **Performance** | Charts: Core Web Vitals gauges + illustrative visibility curve | "Built to be found and fast" |
| 7 | **Automation estimator** | Interactive bar chart / calculator | Visitor inputs → hours & ₹ saved |
| 8 | Partners | Logo grid | unchanged |
| 9 | Why Pryon | Split layout with team image | |
| 10 | Process | 4 steps | unchanged |
| 11 | FAQ | With image column | schema-backed |
| 12 | Contact | Full-width image background + form | closing CTA |

Only sections 3–5 pin. Everything else uses one-shot reveals.

## 4. Images
7 AI-generated images (prompts in `docs/prompts/images.md`). Placeholders with the same filenames ship in `public/images/` so the site works today — **replace the files with the same name and ratio**, nothing else to change.

| File | Ratio / px | Used in |
|---|---|---|
| `statement-bg.jpg` | 16:9 · 1920×1080 | Pinned statement background |
| `work-sessionora.jpg` | 4:3 · 1600×1200 | Work panel 1 |
| `work-ecommify.jpg` | 4:3 · 1600×1200 | Work panel 2 |
| `work-restaurant.jpg` | 4:3 · 1600×1200 | Work panel 3 |
| `why-team.jpg` | 4:5 · 1200×1500 | Why Pryon |
| `faq-support.jpg` | 1:1 · 1200×1200 | FAQ |
| `contact-bg.jpg` | 16:9 · 1920×1080 | Contact background |

## 5. Accessibility & performance guardrails
- `prefers-reduced-motion`: no pinning, no scroll-linked transforms, all content visible.
- Under 1024 px: no pinning; sections become ordinary stacked content.
- All pinned content is real DOM text (crawlable); no content exists only inside an animation.
- Charts have text equivalents (values printed, `role="img"` + `aria-label`).
- Images: explicit `sizes`, lazy except above the fold.
