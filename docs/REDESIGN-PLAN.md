# Pryon homepage: premium redesign plan (v3)

**Status:** phases 1 to 5 are built (14 Dec 2026), with the larger headline. Phase 6 is partly done (see §10). §1 describes the page before this work.
**Replaces:** the page plan (§3) in `HOMEPAGE-PLAN.md`. Its honesty rules (§2) and accessibility guardrails (§5) still apply.

---

## 1. Why the page reads generic today

Audited in a browser at 1440×900.

| Problem | What you see |
|---|---|
| Placeholder art | Flat shapes stand in for team, product and support photos. This is the biggest single cause. |
| One template, repeated | Eyebrow, heading, paragraph, bordered cards, section after section. |
| Wireframe "product" visuals | The six service scenes are grey bars with no words, so they look unfinished. |
| Too many effects | Gradient text, gradient buttons, grid texture, drifting blurs, pulsing rings, ping dot, button shine, marquee. The brand guide asks for none "without a business purpose". |
| Small, heavy type | Headline is 56px at weight 800; section headings are 36px. |
| Scroll fatigue | The page is about 19.6 screens tall, and about 60% of that is pinned (250 + 620 + 300 vh). |
| Awkward mid-scroll states | In the horizontal work gallery, two projects' text is cut in half while panels slide. |

---

## 2. What the references do

| Reference | Observed | What we take |
|---|---|---|
| [apple.com](https://www.apple.com/) | One product and one message per tile, short headline, two buttons, very little else. | One idea per screen. |
| [apple.com/iphone-18-pro](https://www.apple.com/iphone-18-pro/) | 144px section padding. Small grey label, huge headline, short paragraph with key phrases in bold. Big numbers as design. | Chapter rhythm, grey-with-bold body copy, large stat typography. |
| [linear.app](https://linear.app/) | Real product UI with real words. Hairline dividers in place of cards. Two-tone headings (white, then grey). | Show working UI, not skeletons. |
| [vercel.com](https://vercel.com/) | Huge whitespace, black and white only, one visual per section. | Restraint with colour. |
| [stripe.com](https://stripe.com/) | Light-weight headlines, one signature gradient, expandable proof rows. | One gradient moment, not twenty. |
| [raycast.com](https://www.raycast.com/) | Floating pill navigation, centred hero with lots of air. | Nav and hero spacing. |
| [basement.studio](https://basement.studio/) (agency) | Projects listed with hairline rules; oversized wordmark footer. | Confident work list and footer. |
| [porsche.com](https://www.porsche.com/) | Full-bleed photography with a light headline at bottom left. | Let one image carry a section. |

### Type sizes measured (desktop)

| Site | Headline size / weight / tracking |
|---|---|
| Apple (tile heading) | 56px / 600 / -0.3px |
| Linear | 72px / 510 / -1.4px |
| Stripe | 56px / 300 / -1.4px |
| Vercel | 64px / 400 / -3.8px |
| Raycast | 64px / 600 / -1.3px |
| **Pryon today** | **56px / 800** (section headings 36px / 700) |

### Techniques from [freefrontend.com](https://freefrontend.com/)

Used as references only. We rewrite each one with `motion` and CSS; no pasted pens (licences vary by author).

| Technique (freefrontend entry) | Collection | Used in |
|---|---|---|
| Rounded Inset Clip-Path Image Reveal | [reveal animations](https://freefrontend.com/css-reveal-animations/) | Work chapters, bento images |
| Scroll-Driven Sticky Text Reveal | [reveal animations](https://freefrontend.com/css-reveal-animations/) | Statement |
| Staggered Text Scroll Reveal | [text effects](https://freefrontend.com/javascript-text-effects/) | Hero and chapter headlines (by line, once) |
| Animated Scroll Highlight Annotations | [scroll-driven](https://freefrontend.com/css-scroll-driven/) | One underline on a key phrase |
| CSS Scroll-Animated Vertical Timeline | [reveal animations](https://freefrontend.com/css-reveal-animations/) | Process |
| Apple-Style Smooth Animated Accordion | [accordions](https://freefrontend.com/css-accordions/) | FAQ |
| [Arrow-Swap Button with Expanding Circle](https://freefrontend.com/code/2026-11-19-css-arrow-swap-button-with-expanding-circle-hover/) | [buttons](https://freefrontend.com/css-buttons/) | Primary button (replaces shine sweep) |
| Seamless Infinite Logo Carousel | [marquee](https://freefrontend.com/css-marquee/) | Partner strip on mobile only |

**Deliberately skipped:** liquid glass, neon glow, 3D tilt, custom cursors, WebGL distortion, smooth-scroll hijacking. They date fast and work against "clean and neat".

---

## 3. Direction

**"Show the work. Say less. Move once."**

1. One idea per screen.
2. Every visual is a real product, a real photo or a UI with real words.
3. One motion effect per section, played once.
4. Light page with three navy chapters: statement, work, contact.
5. Gradient appears once per screen at most.

**The signature idea:** one customer's journey, *search → website → store → payment → follow-up → dashboard*. It turns six generic service cards into a story only a one-team company can tell.

---

## 4. Design system changes

| Token | Today | Proposed |
|---|---|---|
| Hero headline | 36–56px, 800 | `clamp(44px, 6.4vw, 88px)`, 700, tracking -0.035em |
| Section headline | 30–36px, 700 | `clamp(34px, 4.4vw, 64px)`, 600, tracking -0.03em |
| Body | 18px slate | 19–21px slate, key phrases navy 600 |
| Eyebrow | Blue, uppercase, tracked | Slate, sentence case, 17px |
| Section padding | 80–112px | 96px mobile, 144px desktop |
| Surfaces | White cards with borders and shadows | Flat `mist` tiles, hairlines, no default shadow |
| Radius | 12–24px mixed | 28px tiles, pill buttons, 12px fields |
| Textures | Grid and blurred blobs | Removed |
| Buttons | Gradient pill, shine sweep | Solid navy or blue pill plus a text link. Gradient on the hero and contact CTAs only |
| Motion | Many durations, loops | 0.7s reveal, 16–24px travel, existing `EASE`, no infinite loops |

> **Brand guide deviation, needs your OK:** the guide sets H1 as Sora ExtraBold 800 at 34–56px. The proposal goes larger and slightly lighter. If the guide is fixed, we keep 800 and only apply the spacing and tracking changes.

---

## 5. New page plan

12 sections become 10. Target height about 11–12 screens, with about 4.5 screens pinned.

**As built:** 13,249px at 1440×900, about 14.7 screens (was 19.6). To shorten after phase 4, work chapters now sit beside their screenshots, section padding is 112px (not 144px), and the pinned heights are 140vh (statement) and 320vh (journey).

| # | Section | Headline | Format and motion |
|---|---|---|---|
| 1 | Nav | n/a | Slim full width; condenses to a floating pill after the hero. |
| 2 | Hero | "Technology that moves business forward." | Centred. One line of support copy, one button, one text link. Below it, a wide product stage (real screenshots) that scales from 0.92 to 1 on scroll. No system map, pills or checklist. |
| 3 | Partner strip | "Platforms we build with" | Single row of monochrome logos. Replaces both the tech marquee and the logo card grid. |
| 4 | Statement | existing sentence | Navy. Word-by-word reveal, 180vh. No background image or pillar chips. |
| 5 | **Journey** (services) | "From first search to repeat sale." | Pinned, about 350vh. Left: step text. Right: one screen that transforms from step to step. |
| 6 | Work | "Products we have built." | Navy. Three stacked full-width chapters with clip-path reveal. Replaces the horizontal gallery. |
| 7 | Why Pryon + performance | "One team. Everything that matters." | Bento of 6 tiles: team photo, speed targets (Core Web Vitals), "You own it", plain language, support, built to be found. |
| 8 | Estimator | "What is repetitive work costing you?" | Three sliders and one very large yearly figure. Bar chart removed. |
| 9 | Process + FAQ | "Four steps. No surprises." / "Questions, answered." | Line that draws as you scroll; then a type-only accordion with no image. |
| 10 | Contact + footer | "Tell us what to build." | Navy, shorter form, large logo file in the footer (never retyped). |

**Removed:** the illustrative 12-month visibility chart. It is modelled data, and premium sites prove points with real things.

### Journey copy

All screens are labelled "Illustrative example". No client names or results.

| Step | Service | Headline | Support line | Screen shows |
|---|---|---|---|---|
| 1 | SEO & AEO | Get found. | Rank on Google and get cited in AI answers. | Search box, result, AI answer citing "your store" |
| 2 | Website Development | Make the first visit count. | Fast, mobile-first pages that explain what you do. | Store home page on laptop and phone |
| 3 | Shopify Development | Sell without friction. | Clean themes, smooth checkout, the right apps. | Product page, add to cart |
| 4 | Integrations & Payments | Get paid, cleanly. | Razorpay, Cashfree, CRM and webhooks, connected. | Checkout and "Payment received" |
| 5 | AI & Automation | Follow up on its own. | WhatsApp updates, CRM entries and reports, automated. | WhatsApp-style order message thread |
| 6 | Custom Software | Run it all from one place. | Dashboards and tools shaped around your business. | Orders dashboard |

Each step keeps its existing description and three points from `lib/site.ts`, so nothing is lost for search engines. As built, the "support line" column is not shown: it repeated the description.

On mobile and with reduced motion, the six steps stack as normal content, each with its own still screen.

---

## 6. Build order

Each phase leaves the site working.

| Phase | Work | Main files |
|---|---|---|
| 1. Foundation | Type, spacing, colour and motion tokens; new buttons; remove textures and loops. | `globals.css`, `ui.tsx`, `Buttons.tsx`, `motion.tsx` |
| 2. First impression | Nav, hero, product stage, partner strip. | `Navbar.tsx`, `Hero.tsx`, `Sections.tsx` |
| 3. Journey | Shorten the statement section; build the new component; retire the stage and mini-scenes. | `Statement.tsx`, new `Journey.tsx`; remove `ServicesStage.tsx`, `ServiceScenes.tsx` |
| 4. Proof | Work chapters, bento, estimator. | new `Work.tsx`, `Bento.tsx`, `Vitals.tsx` (replace `WorkStage.tsx`, `Charts.tsx`), `Estimator.tsx` |
| 5. Close | Process, FAQ, contact, footer. | new `Process.tsx`, `Sections.tsx`, `Contact.tsx`, `Footer.tsx` |
| 6. QA | Desktop, tablet, mobile, reduced motion, keyboard, Lighthouse, enquiry form end to end. | n/a |

Before writing code, read the matching guides in `node_modules/next/dist/docs/` (see `AGENTS.md`). One already noted: Next 16 deprecates `priority` on `next/image` in favour of `preload`, and `Navbar.tsx` still uses `priority`.

## 7. Done means

- LCP under 2.5s, INP under 200ms, CLS under 0.1.
- No new animation or smooth-scroll libraries.
- All service, project and FAQ text is real DOM text.
- No horizontal scroll or clipped text from 360px to 1920px.
- WCAG AA contrast; white on teal or mint only for large text.

---

## 8. Images

| File | State |
|---|---|
| `work-sessionora.jpg` | **Done:** real screenshot of sessionora.com (its "500+ organisations" line is hidden). |
| `work-restaurant.jpg` | **Done:** screenshot of il-mondo-leipzig.de (opening-hours status hidden). |
| `work-ecommify.jpg` | **Done:** screenshot of ecommify.store. |
| `why-team.jpg` | Prompt exists. A real team photo would be far better. |
| `flow-product-1…3.jpg` | **Placeholders** in place for the Journey section. Replace with photos, same file names (prompts in `prompts/images.md`). |
| `why-detail.jpg`, `bento-ownership.jpg` | **Placeholders** in place in the Why Pryon grid. |
| `statement-bg.jpg`, `faq-support.jpg`, `contact-bg.jpg` | Not used by this plan. No need to generate them. |

## 9. Before launch: replace placeholders

1. Phone, address and social links: `CONTACT` in `lib/site.ts`.
2. Team photo: `why-team.jpg`. Example-store product photos: `flow-product-1…3.jpg`. `statement-bg.jpg`, `faq-support.jpg` and `contact-bg.jpg` are no longer used and can be deleted.
3. Confirm `hello@pryon.in` and `pryon.in`.
4. Partner list: the "Google" entry uses the AdSense logo and links to its sign-up page. Reviewed on 14 Dec 2026; decided to keep it as it is.

## 10. QA so far (14 Dec 2026)

Measured on a local production build, so real hosting will differ.

| Check | Result |
|---|---|
| Largest paint, throttled mobile (1.6 Mbps, 4× slower CPU), 3 runs | 1.7–1.8s (target under 2.5s) |
| Layout shift | 0.02 or less (target under 0.1) |
| Horizontal scroll, 320px to 1920px | none |
| Keyboard, desktop | 63 stops, header to footer |
| Reduced motion | checked: journey, work and tile images |
| Enquiry form | payload and success/error messages checked with the endpoint intercepted |

**Still to do:** real email delivery through the PHP endpoint, Safari and Firefox, a real phone, a Lighthouse run on the live domain.
