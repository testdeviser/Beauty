# PROJECT_MEMORY.md: Beauty Shopify Theme Preset

Handoff file. Read this first, then the "Beauty" Google Doc, then README.md and docs/.
Last updated: 2 December 2026, evening (header group and split-screen hero polished; brand name in flux, see "Brand direction").

---

## 1. Project overview

- **Goal:** a premium Shopify theme preset for the beauty, skincare and cosmetics industry, built to pass Shopify Theme Store review.
- **Split of work:**
  - **User (front-end):** HTML, CSS, JavaScript, animations, responsive design, images and visual assets.
  - **User's development team:** Liquid, dynamic functionality and Shopify integrations. They turn the front-end prototypes into sections, blocks and snippets.
- **Approach:** code-first. No Figma step. Prototypes are built as static HTML/CSS/JS in this folder:
  `/Users/td-mac2/Documents/Sahil-Files/Beauty-ShopifyTheme`
- **Rule for all work:** every design, animation and front-end decision must follow the Shopify Theme Store requirements, to minimize the risk of rejection.

## 2. Key references

- **Guidelines document (Google Doc "Beauty"):** https://docs.google.com/document/d/1Zer8chkwNW2jeeaUMsSsHIUHQuMaJbazct-NJX9rK6A/edit?tab=t.0
  Written in this project. 8 sections, each rule tagged Mandatory / Recommended / Optional:
  1. Approval criteria that affect the whole project
  2. Animation and motion (including GSAP)
  3. Images and visual assets
  4. HTML, CSS, JavaScript and third-party libraries
  5. Performance and accessibility standards
  6. Recommended front-end technology stack
  7. Technologies and practices to avoid
  8. Front-end code structure for developer handover
  Ends with a list of official documentation links.
- **Official Shopify docs (re-check before submission; last big update 15 May 2025):**
  - Theme Store requirements: https://shopify.dev/docs/storefronts/themes/store/requirements
  - Performance best practices: https://shopify.dev/docs/storefronts/themes/best-practices/performance
  - Accessibility best practices: https://shopify.dev/docs/storefronts/themes/best-practices/accessibility
  - Testing before submission: https://shopify.dev/docs/storefronts/themes/store/test-theme
  - Listing page and screenshot rules: https://shopify.dev/docs/storefronts/themes/store/review-process/listings
  - image_url filter: https://shopify.dev/docs/api/liquid/filters/image_url
  - Skeleton Theme: https://github.com/Shopify/skeleton-theme
  - GSAP Standard License: https://gsap.com/community/standard-license/

## 3. Critical requirements (summary; full detail in the Google Doc)

Mandatory, from Shopify's requirements:
- **Codebase:** Shopify Skeleton Theme or fully original code only. Anything built on or derived from Dawn or Horizon is not eligible.
- **Uniqueness:** must be fundamentally different from existing themes. Color, font, spacing or animation tweaks alone don't count. Uniqueness has to come from layout and beauty-specific sections.
- **Lighthouse:** average performance at least 60 and accessibility at least 90, across home, product and collection pages, desktop and mobile.
- **Accessibility:** contrast 4.5:1 for body text and 3:1 for large text and non-text UI; touch targets at least 24 x 24 px (we use 44 x 44); full keyboard access; visible focus; focus order matches DOM order; distinct h1 to h6; valid HTML; unique input IDs with labels.
- **Code:** no Sass; no minified first-party CSS/JS (ES6 and third-party libraries exempt); scripts hosted on Shopify except approved third-party libraries (Shopify publishes no list); no JS that interferes with the theme editor or admin; protocol-relative asset links; rel="nofollow" on Shopify-domain links.
- **Fonts:** font_picker settings only; no custom fonts; bold, italic and bold-italic via font_modify.
- **Colors:** at least 4 colors; every background has a matching foreground.
- **Images:** responsive and loaded only when needed; alt text; logo works in landscape and portrait; grids survive mixed aspect ratios; focal points supported; licensed images only (real brands need permission); no text or buttons baked into demo images; no animated GIFs that look like functionality.
- **Banned:** fake urgency (countdown timers, stock counters, viewer counts); app-dependent features (wishlists, booking, Instagram feeds, cart discount fields); designer credits or affiliate links; Lorem Ipsum in the demo store; selling the theme on other marketplaces.
- **Preset name:** 1 to 2 words, under 30 characters, unique, no industry words such as "Beauty", no Shopify product names or SEO terms.
- **Browsers:** Safari (latest 2), Chrome and Firefox (latest 3), Edge (latest 2), Mobile Safari (latest 2), Chrome Mobile (latest 3), Samsung Internet (latest 2), plus the Instagram, Facebook and Pinterest in-app browsers.
- **Listing screenshots:** desktop 1000 x 1248 or 2000 x 2496 px, mobile 750 x 1334 px; static listing images 1600 x 1200 px.

## 4. Decisions made

| Decision | Detail |
|---|---|
| Workflow | Code-first prototypes in this folder; no Figma |
| Order of work | Foundations, then header and footer, then home page sections, then product page, then collection, then cart drawer, then remaining required pages |
| Scored pages first | Home, product and collection are designed and built first |
| Motion model | 3 levels: (1) CSS micro-interactions, (2) scroll reveal via `data-reveal` + IntersectionObserver, (3) GSAP + ScrollTrigger for at most 2 signature moments |
| GSAP | Allowed but treated as a managed risk. Bundle the files locally in `assets/` with license headers intact, never from a CDN. Load on demand. Never offer a no-code animation builder in settings (GSAP license); only presets such as Subtle / Expressive / Off. Recommended: confirm in writing with Shopify Partner support |
| Hero / LCP | Hero image is never animated or lazy-loaded (`fetchpriority="high"`). Hero heading may slide up but stays opaque |
| Animations off | `<html data-animations="off">` theme setting plus the OS reduced-motion setting; every effect falls back to its end state |
| Stack | Plain CSS with custom properties, vanilla ES modules and Web Components; no Sass, Tailwind, jQuery or frameworks; native scroll-snap carousels; inline SVG icons |
| Naming | BEM classes; JS hooks via `data-` attributes or custom elements; `section-[name].css`, `component-[name].css/js`; `assets/` stays flat |
| Handover | Mark every merchant-editable value with `<!-- setting: ... -->` / `<!-- block: ... -->` comments; give a settings list, states, and interaction notes per component |
| Image masters (our standard, not Shopify's) | Hero 3200 x 1800 desktop, 1500 x 2000 mobile; product 2048 x 2048 or 2048 x 2560 (pick one ratio); tiles 1600 x 2000; upload JPG/PNG and let the Shopify CDN serve WebP/AVIF |
| Brand direction | **A. Warm Editorial** (chosen 2 Dec 2026). **Demo brand is FAIR** (confirmed by the user, 2 Dec 2026; earlier names Rosewater Studio, Rosemere, Elora, Roseme are retired and renamed everywhere, including the demo logo SVGs). The user's serum photo still reads "ELORA": needs a FAIR-labelled version. Content and branding are our own |
| Color palette | "Clean Cream" (2 Dec 2026; user rejected Nude Luxe as not clean): White #ffffff default page (cream #f7f1ea cards), Warm cream #f7f1ea alternate bands (white cards), Sand (spare), Espresso (one dark band + footer), Rose clay. Colour comes from the hero slides and product photos only. Paper grain exists (`--paper-grain-image`) but is OFF by default (setting `background_texture`, on = `html[data-texture="on"]`). Arch top edge `.section-arch` (section setting "Top edge", default straight) used once, on the espresso ingredients band. Home v2 rhythm: hero, white statement, cream collections, white bestsellers, espresso ingredients (arch), cream routine, espresso footer later; plus `--color-foreground-faint` per scheme (3:1, large text only). All pass `tools/contrast-check.mjs` |
| Design references (patterns only, never copy branding/content) | Header + hero (current, from the user's screen recording of the AOI site, 2 Dec 2026): main menu spread left, centered logo, secondary menu + utilities right, small uppercase tracked links, full-width menu panel; split-screen two-image slideshow with a tall stacked wordmark on the seam, corner collection links, bottom-center controls pill. Replaced the earlier latentelight.com version (Menu button + overlay). Statement section: vonder.ai second section (large centered statement, inline images/icons, words light up on scroll, small corner card) |
| Scope right now | **Desktop only** (990px+). Mobile comes later (header will need a drawer; hero halves stack or show one image) |
| Header group look (2 Dec 2026) | Announcement bar: Blush scheme, rolling messages (autoplay 5s, pausable) between short gold hairlines, gold hairline under the bar. Header: no logo on the home page (`hide_logo_on_home`, default true; the hero wordmark is the brand; other pages show the logo), menu spread left, Our story + Search / INR / EN / account / cart right; transparent over the hero, then frosted cream glass (88% + blur) with a gold hairline and a gold reading-progress line (CSS scroll-driven); curtain menu panel with staggered columns, arch-top image card and page dim; popular-search chips; cart bubble pops on `cart:updated`. Shared decorative gold: `--color-line-accent` (#b8875a) in tokens.css, never used for text |
| Hero look | Light and warm (user found the dark version too dark). **Layout:** split-screen slideshow, 2 slides, autoplay 6s with pause, prev/next, counter + progress pill. First image covers 0 - 60% of the width, second 45 - 100%; per-image `--zoom` (1 - 1.5) and `--focal` (use Shopify's image focal point); the user tunes these in DevTools and asks to copy the values over. **Seam:** curved S-shaped clip that bends toward the mouse / a focused corner link; gold core line (gradient, mix-blend-mode multiply) + blurred champagne halo (screen) so it reads as light in the photo, not a stripe on top; both ends fade out (clear of header links and controls); 3 resting sparkles at 30/52/72% (screen blend); glint sweep + sparkle flare on load, slide change and mouse enter (finite, never looped: WCAG 2.2.2); pointer-following light. The torn-paper seam was tried and rejected. **Wordmark:** stacked word drawn inside each half (aria-hidden copies; the h1 is visually hidden text), split along the seam, each side in its own color (`--mark-color`) with mix-blend-mode multiply; size adapts via `--letters`; the user set the letter line-height to 1.3. **Caption:** bottom-left frosted-glass card (backdrop blur, tinted, white edge, shadow) with italic title, gold rule, short description; per-slide settings. Corner collection links bottom left/right |
| Images | Hero slide 1: the user's own images `left_banner_new.png` (1184 x 1328) and `banner_right.png` (1198 x 1313), replaced several times on 2 Dec 2026; they look AI-generated and now carry a "FAIR" product label. Before submission: confirm source/licence, that AI images and a product label are acceptable for Theme Store demo content, export as JPG (each PNG is 1.6 - 2.2 MB) and ideally at least 2400 px on the long side (they are soft on Retina). Slide 2: `hero-serums-peach.jpg` (focal 18% so the dark leaf stays out from behind the letters) and `banner-peach-curves.jpg` (also the Shop menu card). Unsplash `banner-pump-bottle.jpg` / `banner-cream-swirl.jpg` are no longer used. Credits in `prototype/demo/CREDITS.md`. Statement images are still SVG placeholders. Real images must be licensed (no visible real brands; no text baked in) |
| Fonts | Heading: Cormorant (`cormorant_n5`; library has weights 300-700 + italics). Body: Jost (`jost_n4`; weights 100-900 + italics, bold via font_modify = `jost_n6`/`n7`). Both confirmed in the Shopify font library on 2 Dec 2026. "Cormorant Garamond" is NOT in the library |

## 5. User preferences and working style

- Wants rules clearly separated into Mandatory / Recommended / Optional.
- Wants official Shopify documentation links included.
- Wants guidelines kept in the "Beauty" Google Doc, which can be extended with new guidelines when needed.
- Works code-first in this local folder.
- Timezone: Asia/Calcutta (UTC+05:30).
- Iterates visually: sends screenshots (often with red boxes) and DevTools values; wants changes kept small and exactly as asked ("just do this only"), tested in the browser, plus suggestions at the end.
- Edits prototype files directly between requests (images, wordmark text, colors, spacing). Always re-read files and check image sizes before changing them, and keep the user's edits.

## 6. Current status (2 December 2026, evening)

Done:
- **4 Dec 2026 (later): ONE work folder `theme/`** in Shopify layout, at the user's request ("work in the same folders we hand over"). `prototype/` and `handover/` are gone. home-v2 was split into `theme/layout/theme.html` + `theme/sections/*.html` + `sections/header-group.json` + `templates/index.json`; assets and demo moved to `theme/assets`, `theme/demo`; style guide to `styleguide/index.html`. Preview: `node tools/serve.mjs` (or tools/Start Preview.command) assembles pages on each request. Pages sit at the site root: `/index.html` home, `/<type>.html` other templates, `/styleguide.html`; old `/pages/index.html` and `/pages/home-v2.html` forward to `/index.html`. Theme files keep `../assets/` paths; only the assembled page uses `assets/`. Deploy builds `dist/` with tools/build.mjs and uploads changed files by fingerprint (`.deploy-manifest` on the server). The assembled page was checked identical to the old home-v2.html. Older notes below that mention prototype/ or home-v2.html are history.
- **4 Dec 2026:** `pages/home.html` (split-screen hero) removed at the user's request, with `section-hero.css/js`, `demo/banner_right.png`, `demo/story-thumb.svg`. `pages/home-v2.html` is now THE home page; mentions of home.html below are history. Developer handover: `node tools/build-handover.mjs` splits home-v2 into `handover/` (Shopify layout: layout/, sections/ + header-group.json, templates/index.json, assets/, demo/) using the `SECTION: <name>` comments; never edits the page. GitHub: testdeviser/Beauty; every push to main deploys `prototype/` by FTP to https://tdcatalog.com/design/beauty/.
- Research of Theme Store requirements, written into the "Beauty" Google Doc.
- Phase 1, foundations: `README.md`, `docs/section-inventory.md`, `docs/motion-plan.md`, `prototype/assets/tokens.css` (5 schemes + `--color-line-accent`), `base.css`, `theme.js`, `tools/contrast-check.mjs`, `prototype/index.html` style guide.
- Desktop home page (`prototype/pages/home.html`): announcement bar, header, split-screen hero, scroll-reveal statement. Files: `section-announcement-bar.css/js`, `section-header.css/js`, `section-hero.css/js`, `section-statement.css/js`. Last tested 2 Dec 2026 on the user's local server at 1440 x 900 (hero also at 1000 x 640, 1280 x 720, 1920 x 1080): menu panel, Escape + focus return, search + chips, glass/hide-on-scroll header, progress line, rolling announcements, slide wipe, prev/next, pause/play, autoplay, seam bend/shine/fade, blended wordmark, caption card, animations-off fallback.

- Home v2 clone (`prototype/pages/home-v2.html`, 2 Dec 2026): same page with a new **stage hero** replacing the split slideshow. Center Stage + Shade Switcher: giant "FAIR" word, product in front of a gold glass arch, ingredient shapes, copy left, Rose / Peach / Nude swatch tablist right; circle wipe from the swatch, product rise + 3 finite floats, pointer tilt, CSS scroll-driven parallax, autoplay 6s with pause button + progress line (holds on copy/swatch hover, focus, hidden tab, off screen). Files: `section-stage-hero.css/js`; placeholder bottles `demo/product-serum-{rose,peach,nude}.svg` (our own artwork; swap for real transparent product photos). `home.html` is unchanged. Tested at 1440 x 900: switching by click/keys, fast double switch, pointer tilt, animations off, no console errors.

- Home v2, later on 2 Dec 2026: stage hero got a tone-on-tone arch-lattice pattern (`data-pattern` arches | dots | none). Header shows the FAIR logo only after the hero scrolls away (`data-logo-reveal`, opt-in, so home.html is unchanged). New sections after the statement: **Bestsellers** featured collection (arch-top product cards, scroll-snap carousel, quick add that fires `cart:updated`), **Ingredient spotlight** (Espresso band, tablist + arch photo + info card), **Routine steps** (Morning/Evening tablist, numbered steps on a gold line). Files: `section-featured-collection.css/js`, `section-ingredient-spotlight.css`, `section-routine-steps.css`, `component-tabs.js` (shared tablist). Extra placeholder products: `demo/product-{cream-jar,cleanser-tube,spf-pump,lip-stick}.svg`. Browser cache: after editing JS, the pane may keep the old module; fetch it with `cache: 'reload'` then reload.

- Stage hero slide 1 (Rose) now uses the user's serum photo `demo/product-serum-photo.png` (from Downloads "image 51.png", 635 x 1024 transparent PNG; per-block `--product-ratio`, `--product-shift: -14%`, `--shadow-bottom: 6%`). Peach / Nude still use the drawn SVG bottles. The user also sent a serum + cream jar duo ("image 44.png", 1341 x 1024), not used yet. **Both photos are labelled "ELORA" and "Radiant Revival Serum", which clash with FAIR and "Peptide Glow Serum" in the copy: confirm the brand.**

- Home v2 order now: stage hero, statement, **collection list** (Warm cream, "Shop by category": compact single row of 5 round photos with offset gold rings like the hero halo, about 480 px tall; the user asked for compact; `section-collection-list.css`), bestsellers, ingredient spotlight, routine steps.

- Stage hero frame changed to **halo + podium** (user chose it from 5 options: halo + podium, vanity mirror oval, organic pebble, double arch, scalloped petal): glowing disc, offset gold ring with sparkle, cream podium tinted per shade the product stands on. `data-frame="halo" | "arch"` (setting frame_shape; arch kept as an option). Per-block `--product-base` (empty space under the bottle, % of image height; photo 8.7, SVG default 3.5) puts the bottle exactly on the podium face. Podium gradient ids are numbered per shade (Liquid: block.id).

- Stage hero has a 4th slide **Ritual Duo** (`demo/product-duo-photo.png`, 1341 x 1024, user-supplied, "ELORA" label) in the same switcher, rail title now "Shades & sets", split swatch. Per-block `--product-height` (46%), `--podium-w` (80cqw), `--halo-scale` (1.22) fit wide photos; the podium top formula works for any width. The giant word now has z-index 1 so it shows in front of the halo disc (the user reported FAIR missing), still behind the product.

- Statement section (home v2) has a **film**: after the words light up, `demo/texture-film.mp4` (demo made with ffmpeg from our Unsplash photos) rises from the bottom as an arch-topped card and grows to full screen width (`data-film` + `--statement-track: 460vh`; logic in `section-statement.js`, styles in `section-statement.css`; opt-in, so home.html is unchanged). Muted, plays only while visible, pause button. Liquid: Shopify-hosted `video` setting with `video_tag`.

Open issues (check these first next session):
- **Serum photo label:** `product-serum-photo.png` reads "ELORA / Radiant Revival Serum"; the page says FAIR / Peptide Glow Serum. Get a FAIR-labelled photo (2000 px+).
- **Slide 1 wordmark contrast:** the user set the left-half color to `#fcd7c6` (very light peach), multiplied onto a light peach photo. Those letters likely fall below 3:1 large-text contrast. Use a deeper tone or confirm the intent with the user.
- **Image size attributes:** `left_banner_new.png` is 1184 x 1328 but the markup says 1231 x 1382; `banner_right.png` is 1198 x 1313 but the markup says 1258 x 1382. Update width/height to the real sizes.
- Mobile layouts for header, announcement bar, hero and statement.
- Real licensed photography for the statement placeholders.
- GSAP files not added; no written GSAP confirmation from Shopify Partner support.
- Theme preset name not chosen.

## 7. Next steps

1. Resolve the open issues above (brand name, wordmark contrast, `--letters`, image attributes).
2. Build the footer (menus, newsletter, social icons, country/language, payment icons) in the same warm, gold-hairline style.
3. Home page sections: featured collection, then the beauty-specific sections (ingredient spotlight, routine steps, before/after, shade grid, press logos, testimonials).
4. Mobile pass for everything built so far (header drawer; hero halves stack or show one image).
5. Product page, collection page, cart drawer, remaining required pages (see `docs/section-inventory.md`).
6. After each page: Lighthouse (mobile) and an axe check; aim for about 80+ performance in the prototype.
7. Keep `docs/section-inventory.md` and `docs/motion-plan.md` up to date.

## 8. Workflows and tools

- **Local preview:** `node tools/serve.mjs`, then open http://localhost:8080/. Opening files directly will not run the ES modules.
- **Claude's browser pane:** can't start a server itself (macOS blocks its access to Documents), but it can open the user's own server at http://localhost:8080/pages/home.html when it is running (check with `curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/`). Fallback when it isn't running: build a temporary self-contained copy (CSS/JS/images inlined) in `.preview/`, open it, delete it afterwards.
- **Python server hiccup:** `python3 -m http.server` sometimes drops a request (ERR_CONNECTION_RESET) and a script fails to load (e.g. announcement bar without arrows, hero too tall). A reload fixes it; it is not a code bug.
- **Contrast check:** `node tools/contrast-check.mjs` after any color change (exits 1 on failure).
- **Before building any animation:** add a row to `docs/motion-plan.md`.
- **Handover per component:** follow the checklist in `README.md`.
- **Google Doc edits:** done with the Google Docs connector; the doc is titled "Beauty".
- **Custom skills:** none created for this project.
- Home v2 hero (3 Dec 2026): user tried the "Cream studio" look (white bg + tinted arch panel) and asked to REVERT it; hero is back to tinted background, halo + podium, arch pattern, circle wipe, colour swatches, 6s autoplay. Studio look stays only as optional settings (data-style="studio", data-frame="panel", data-transition="fade", data-rail="thumbnails"). Hero slides are now CATEGORIES (option 2): Skincare (Peptide Glow Serum), Makeup (Rose Lip Balm), Sun care (Daily Veil SPF 50; no body lotion art yet), Gift sets (Ritual Duo); each with eyebrow "Category · N products", title, text, 3 chips, a "Featured" product line with price, "Shop <category>" button and "Shop the <product>" link. Rail title "Shop by category". The collection row below is now "Shop by concern" (Dryness, Dullness, Sensitivity, Uneven tone, Fine lines) so it does not repeat the hero. [Superseded 3 Dec 2026: hero is now six categories and the collection row is "Shop by category" too; see the 2026-12-03 section below.]
- Hero rail made interactive (3 Dec 2026, user asked "more interactive"): swatches 2.5rem joined by a gold line; hover/focus/selected = swatch grows + pales + product thumbnail peeks inside; count line ("24 products", from collection.products_count) opens under the label; autoplay ring fills round the selected swatch. Only on rail_style swatches (default).
- Announcement bar (3 Dec 2026): blush gradient tried, then the user removed it; home v2 bar now uses scheme-1 White (flat). Gradient support (--gradient-background from the scheme background_gradient) stays in the CSS, unused.
- Hero background photo (3 Dec 2026): user-supplied `demo/banner-stage-rose.webp` (pink arch wall + light rays + glowing floor) on every slide via block setting background_image (<img class="stage-hero__bg-image">, slide 1 eager + fetchpriority high + preloaded, others lazy). Tinted per slide with a "color" blend of --stage-bg at 55% (setting background_tint). CSS pattern set to none (the photo has arches). Only 1672px wide: ask for 2400px+ and confirm licence.
- FAIR wordmark on the photo background (3 Dec 2026, third try): rose-gold fill was "too much", frosted light fill "did not look good" on slide 1. Now tone-on-tone: the slide word colour with mix-blend-mode multiply at 0.6 opacity (photo rays and the halo show through; reads a shade deeper than the wall). No glow behind the copy. Muted copy on photo slides is #4a3833, about 5:1 over the darkest letter area (estimated from the photo pixels).
- Hero copy position (3 Dec 2026): left block anchored to the bottom (data-content="bottom", setting content_position middle | bottom, default bottom; bottom: 3rem), buttons level with the counter / pause on the right. User removed the eyebrow + chips on slide 1 and the eyebrow on slide 2 by hand; keep that. Featured divider sits under the featured row, above the buttons.
- Statement word reveal sped up (3 Dec 2026): track 460vh -> 350vh; words light over progress 0-0.25 (about 0.7 screens, was 1.7), film over 0.30-0.89 (same ~162vh pace as before). Constants in section-statement.js update().
- Bestsellers redesign (3 Dec 2026, user: no arch shape, 100% width): data-layout="full" (heading row on top, view-all + arrows right; product row edge to edge from the page margin, 4.35 cards visible, bleed computed with cqw so the scrollbar does not offset it) and data-card="rounded" (1.25rem rounded rectangle tiles, badge top left, details left-aligned). Old split layout / arch cards remain as settings.

### 2026-12-03: Hero categories set to six (home-v2)
- (Later trimmed to three, see the last bullet.) Hero slides and the "Shop by category" rail covered: Skincare, Makeup, Haircare, Body Care, Fragrance, Beauty Sets (Sun care dropped; Gift sets renamed Beauty Sets, button now /collections/beauty-sets).
- New placeholder art (original SVGs, same style as the others): demo/product-shampoo-pump.svg, product-perfume.svg (product-body-butter.svg removed 4 Dec 2026, unused). Replace with real FAIR photos.
- Rail with 6 tabs fits at 1440×900 (343–679px, clear of the counter). Counter reads 06.
- FAIR hero word moved to top: 40% (was 46%).
- Collection list (home-v2) switched from "Shop by concern" to "Shop by category": same six categories, 6 columns, heading "Everything your ritual needs", "All categories" → /collections. New block setting image_fit (cover|contain): contain shows cut-out product shots whole on a soft tint (used for Fragrance + Beauty Sets).
- Hero trimmed to THREE categories (user, 3 Dec 2026): Skincare, Makeup, Haircare (slides + rail tabs; counter 03). Body Care, Fragrance and Beauty Sets now appear only in the "Shop by category" row below. To bring the other three back, copy the Haircare slide block + rail tab and change name, colours, image and copy (art is in demo/).
- Bestsellers carousel engagement pass (4 Dec 2026): filter chips by product type (with counts, polite status), rank numerals 01-06 in the tiles, wishlist heart (localStorage "fair:wishlist"), star ratings + review counts (reviews.rating metafields; demo numbers are placeholders), clickable shade swatches (tint the tile, name the shade, set ?variant= on "Choose shade"), quick add shows bag icon + price, sale price shows "Save 14%", hover lift + glow + light sweep, mouse drag-to-scroll, "04 / 06" counter by the progress line. The tile has z-index 2 + pointer-events none (its controls re-enable) because the hover transform would otherwise bury the heart/quick add under the stretched title link.
- Footer (4 Dec 2026, user's reference: two dark cards joined by a dropping notch + scrolling CTA band): sections/footer.html via new sections/footer-group.json, assets/section-footer.css/.js. Blush band (#f1d9d4) with marquee "Ready for your glow? / Kind to every skin tone" + split pill links (pauses on hover/focus, pause button, still with reduced motion). Left card: F monogram + newsletter (first name, email, required consent; prototype validates and thanks). Right card: Shop / FAIR / Help menus + customer care hours (no invented phone/email/address). Row above the bottom bar (4 Dec 2026): round social icons (Facebook, X, Instagram, Pinterest, YouTube) left, "We accept" payment marks (Visa, Mastercard, Amex, RuPay, UPI, PayPal; prototype SVGs, Liquid uses payment_type_svg_tag) right; the rose/peach/nude social tiles were removed. Bottom bar: © year, live Mumbai IST clock, policies, Powered by Shopify, back to top. Notch = bridge pseudo-element with a radial-gradient half-circle; stacks below 990px. Social URLs are placeholders (instagram.com etc.).

## Customer stories (home, above footer) — 2026-12-04
- sections/customer-stories.html + assets/section-customer-stories.{css,js}; listed last in templates/index.json.
- 2026-12-04 redesign (from a reference video): strip of square photo tiles; the active one opens into a white quote panel + taller photo, centred by CSS from --index. Prev/next wrap, tile click, swipe; autoplay (data-interval, progress line = CSS animation timer) pauses on hover/focus/off-screen/hidden tab + pause button; starts paused with reduced motion. Phones: card stands upright.
- Closed panels are `inert`; `.is-active` draws the <mark> highlight.
- ALL reviews, names, ratings and the "4.8 / 2,400+ reviews" figure are DEMO placeholders: replace with real reviews (e.g. a review app) before launch. Avatars are initials, not stock faces.
