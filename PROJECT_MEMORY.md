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

## Lip reveal (home, below "Four actives") — 2026-12-07
- sections/lip-reveal.html + assets/section-lip-reveal.{css,js}; in templates/index.json after ingredient-spotlight.
- From a reference video, then re-laid out (7 Dec) as 3 columns: headline left, product centre, eyebrow/tagline/text/buttons right. Scroll-pinned stage (section 220vh, stage sticky 100vh). JS sets --line1/--line2/--rise/--badge/--side (0..1, eased); CSS defaults them to 1 so the finished layout shows without JS. Headline line 2 kept short because the lipstick photo's colour smear reaches left.
- Desktop only by request (990px+, motion allowed). Below 990px / reduced motion / animations off: static final layout (not designed for mobile yet).
- /pages/shade-finder link is a placeholder (no shade finder page exists yet).

## Bundle builder (home, below "Three steps, morning & night") — 2026-12-07
- sections/bundle-builder.html + assets/section-bundle-builder.{css,js}; in templates/index.json after routine-steps. Markup generated by a scratch script (6 product cards, 4 slots).
- From a reference video ("Your skincare" set builder), made richer: 3x2 product grid left + sticky espresso "Your ritual" panel right (4 slots, savings meter, totals, "Add N to bag · ₹X"). Photo flies into its slot (skipped with reduced motion).
- PLACEHOLDER OFFER: tiers 5/10/15% for 2/3/4 items (data-tiers="0,0,5,10,15"). Live store needs a real bundle discount (automatic discount or Shopify Bundles) and /cart/add.js; prototype only bumps the header cart count.
- Desktop only by request; below 990px it just stacks.

## Promo countdown (home, directly below "Three steps, morning & night", above the bundle builder) — 2026-12-07
- sections/promo-countdown.html + assets/section-promo-countdown.{css,js}. Built from the user's reference image (rounded peach card, copy + countdown left, model photo right), desktop only.
- Uses `left_banner_new.png` (no longer used by the hero). Card colour `#fad5c9` sampled from the photo backdrop; the photo's left edge is masked so it blends into the card.
- Extras over the reference: live ticking countdown (digits roll; seconds box dark), "GLOW20" code chip with Copy (clipboard, falls back to selecting the code), turning "20% off" stamp, glass product tag (serum, was / now price), "Offer details" link, fine print, ended state (or hide_when_ended).
- PLACEHOLDER OFFER: 20%, GLOW20 and end date 14 Dec 2026 23:59 IST (`data-end`) are demo values. /collections/skincare-edit and /pages/offer-terms are placeholder links.
- Changed the same day at the user's request: now full width (edge to edge, no outer white space, square corners). The copy and the stamp line up with the page content edges.

## Before / after results (home, directly below "Three steps, morning & night", above the promo countdown) — 2026-12-07
- sections/before-after.html (generated by scratch build-results.mjs) + assets/section-before-after.{css,js}. From the user's reference screenshot (before/after slider + product card + arrows), desktop only.
- Comparison = transparent native range input over the photo (drag, click, arrow keys; aria-valuetext "x% before"). One-time handle nudge hint when 40% in view. 3 slides (serum / cleanser / night cream), dots + 01/03 counter + arrow capsule, no autoplay. Product card: concern, time used, photo, rating, price, "What changed" list, Add to bag (cart:updated), View product.
- DEMO CONTENT: no real before/after photos exist. All slides use left_banner_new.png (same photo as the promo band just below) cropped with --zoom/--focal; the "before" is a CSS filter (.results__img--before). Real launch needs unretouched before/after photos with consent (ASCI/FTC), and the filter removed. Ratings, review counts, concerns and "What changed" lines are placeholders.

## Home section order (decided 2026-12-07, user asked for a standard Shopify flow)
- stage-hero > statement > collection-list > featured-collection > promo-countdown > ingredient-spotlight > lip-reveal > routine-steps > before-after > bundle-builder > customer-stories (footer group has the newsletter).
- Reasoning: hook > brand intro > browse categories > bestsellers > time-limited offer while shopping intent is high > why it works (ingredients) > product spotlight > how to use > proof > build-a-set upsell > reviews just before the footer. Backgrounds alternate (no two same bands touching except lip-reveal off-white next to routine cream); the two pinned scroll sections (statement, lip-reveal) and the two uses of left_banner_new.png (promo, before-after) are kept apart.
- Only change from before: promo-countdown moved up from after before-after to after featured-collection.

## Routine steps redesign ("Three steps, morning & night") — 2026-12-07
- User asked for a more engaging desktop UI with animation. sections/routine-steps.html is now generated by scratch build-routine.mjs; new assets/section-routine-steps.js (rail + "Add all"); CSS rewritten. Backup of the old HTML/CSS in the session scratchpad (routine-steps.backup.html / section-routine-steps.backup.css).
- Layout: sticky left column (heading, Morning/Evening toggle, "sky" card with sun/moon orbit + greeting/time chip, summary with set price and "Add all 3 to bag") + right vertical timeline of step cards (photo, step + time chip, name, text, price, Add; the "How to" tips were removed the same day at the user's request).
- Evening turns the whole section to night via CSS `:has(.routine__toggle[data-selected="1"])` (palette vars swap, sun sets / moon rises, stars twinkle). Scrolling lights the gold rail and dots (.is-lit / .is-current). Morning step 2 is now Radiant Renewal Serum (single variant, real photo) instead of Peptide Glow Serum, so "Add all" works.
- Set prices: morning ₹5,390, evening ₹6,170 (sums, no discount). Step times and "How to" tips are copy suggestions.
- Same day, at the user's request: removed the sky card (sun/moon, "Good morning 7:00 am") and the Evening night/dark theme; Evening now only swaps the steps and summary. Step numbers are now bold body-font numerals; lit dots are espresso with a cream number; steps sit above the rail (z-index) so the line never crosses a number.

## Instagram feed (home, last section, directly above the footer) — 2026-12-07
- sections/instagram-feed.html + assets/section-instagram-feed.css (CSS only, no JS). Desktop only by request.
- Head: "@fair.skin" handle chip, "Join the ritual", text, "48.2k followers" + "Follow on Instagram" (new tab). Mosaic: 4 columns, 2 small | large 2x2 (Reel badge, caption, "Shop the post" chip for Radiant Renewal Serum) | 2 small; small tiles show likes/comments/caption + IG glyph on hover/focus.
- color-scheme-2 (cream) so it separates from the white customer stories above.
- DEMO CONTENT: handle, followers, captions, counts and links (instagram.com) are placeholders. Photos: category-skincare, banner-cream-swirl, hero-serums-peach (large), category-makeup, banner-peach-curves. Shopify has no native IG feed: blocks with uploaded images, or a feed app block.
- Same day, rebuilt as a card slider from the user's reference (tall photo cards with tag chip, round icon, title, caption, white "Learn more"-style pill with dark arrow). sections/instagram-feed.html generated by scratch build-insta.mjs; new assets/section-instagram-feed.js (<insta-feed>: arrows wrap, mouse drag, autoplay 4.5 s with pause button + hover/focus/off-screen pause, reduced motion starts paused, pointer tilt). 7 posts incl. 2 reels and one "Shop the post" chip. Full-bleed track lines up with the page gutter; `.insta .insta__track` needed to beat the base `ul[role="list"]` padding reset. Mosaic backup in the session scratchpad.
- Later the same day, at the user's request: removed the pause button and the intro line ("Real routines, shelfies…"); followers, Follow button and arrows now sit on one line. Autoplay was removed with the pause button (WCAG 2.2.2 needs a pause control for auto-moving content); bring both back together if autoplay is wanted.

## New products from the user (7 Dec 2026)
- Three transparent WebP photos copied to theme/demo: product-glow-set.webp (Daily Glow Essentials gift set), product-perfume-bloom.webp (Bloom Eau de Parfum), product-body-lotion.webp (Velvet Body Lotion). Listed in demo/CREDITS.md (licence to confirm).
- Added as Bestsellers cards 7 - 9 with new filter chips Body care / Fragrance / Gift sets (All = 9). Demo prices: set ₹6,990 (was ₹8,280, "Save 16%"), perfume ₹3,450 ("New"), lotion ₹1,190; ratings/review counts are placeholders.
- Idea not done yet: these photos could replace the category circles that show third-party brand marks (beauty sets, body care).

## 7 Dec 2026: 6 categories x 6 products on the homepage
- Client's catalogue: Skincare, Makeup, Haircare, Body Care, Fragrance, Beauty Sets, 6 products each (names in sections/header.html Shop menu and featured-collection cards).
- Bestsellers (featured-collection): chips are now the 6 categories (no "All"); Skincare pressed on load, other cards `hidden`. 36 cards generated by scratch build-bestsellers.mjs.
  Real photos only for Radiant Renewal Serum, Velvet Matte Lipstick, Nourishing Shampoo, Velvet Body Lotion, Bloom EDP, Daily Glow Essentials; the other 30 use SVG placeholders (alt says "placeholder illustration"). Notes, prices, ratings, badges are placeholders.
  Old cards (Ceramide Night Cream, Cloud Milk Cleanser, Daily Veil SPF 50, Squalane Facial Oil) dropped from Bestsellers; other sections (routine-steps, before-after, hero, instagram) still mention some of them.
- Collection-list chip counts set to "6 products".
- Header Shop mega menu: 6 category columns (links to /collections/<handle>), 6 product links each; inner grid 4fr/1fr, columns minmax(8rem), link padding space-1.
- Bundle builder ("Build your ritual", 7 Dec 2026): the 6 cards are now the 6 products with real photos (Radiant Renewal Serum, Velvet Body Lotion, Nourishing Shampoo, Bloom EDP, Velvet Matte Lipstick ₹850, Daily Glow Essentials). Step tags: Treat / Body / Hair / Scent / Finish / Gift set. Wide photos use `data-fit="contain"` on the card (CSS fits the whole photo; JS copies it to the slot thumb). Shampoo shift -17.5%. Generated by scratch build-bundle.mjs.
- Routine steps (7 Dec 2026): real photos. Morning = Pure Balance Cleanser / Radiant Renewal Serum / Daily Defence SPF (₹5,390); Evening = Pure Balance Cleanser / Radiant Renewal Serum (Treat) / Daily Glow Moisturizer (Moisturise) (₹5,630). New cut-outs product-cleanser-fair.webp, product-moisturizer-fair.webp, product-spf-fair.webp (cut from the glow-set photo; the tube says "Gentle Cleanser"). Jars use img[data-shape="jar"] (smaller) in routine-steps and featured-collection CSS. Same 3 photos now used in Bestsellers.
- Header v3 (7 Dec 2026): announcement-bar pause button removed and autoplay set to 0 (WCAG 2.2.2: no autoplay without pause). Header: menu links grouped as pills (hover / open / current fill), search = frosted field-style pill (≥1440px; icon-only round button below), account = round outlined button, cart = espresso round button with rose count badge (rose on hover, bag wiggle). All in the "Header v3" block at the end of assets/section-header.css. Checked 1000-1920px: right column never touches the logo (1440 has ~27px to spare). Backup of the old CSS in the scratchpad.
- Header follow-up (7 Dec 2026): announcement bar arrows removed; new "announcement-bar--inline" layout shows all 3 messages in one row with gold diamond separators (3rd hidden below 1280px). Link message changed from Ceramide Night Cream to "New: Bloom Eau de Parfum". Logo moved to the far left (before the main menu, gold vertical divider), always visible (data-logo-reveal removed from <header-component>). Search pill: icon without circle, padding 0 1.35rem 0 1.1rem; field style from 1280px, round icon button below. Fits 1000-1920px.
- Top bar (7 Dec 2026): only the shipping message is left ("New: Bloom" and "Cruelty-free" removed by request).
- Bestsellers grid (7 Dec 2026): slider, arrows and progress removed. Heading left + category tabs right (segmented capsule, sliding dark pill via JS moveIndicator; counts removed). 4-column grid: first cell = tall "spotlight" tile per category (category-*.jpg photo, "6 bestsellers", name, line, "Shop <category>"), then the 6 cards (2 rows). Below 1200px: tabs under the heading, 3 columns, spotlight becomes a wide banner (left shade). Bottom: dark "Shop all bestsellers" pill + hint link to #BundleBuilder ("save up to 15%", placeholder tiers). Staggered fade on tab change (--stagger). Status: "Showing 6 Skincare products". Backups (*.before-grid.*) in the scratchpad. Generator: bestsellers-grid.mjs.
- Bestsellers spotlight (7 Dec 2026): changed from a tall 1x2 tile (user: too long) to 2 columns wide x 1 card tall; row 1 = spotlight + 2 cards, row 2 = 4 cards; shade now runs left to right.
- Promo countdown (7 Dec 2026): middle was empty on wide screens. Now 3 columns on desktop: copy | "In the edit" glass panel (4 offer products: serum, moisturiser, cleanser, SPF; was/now prices "with GLOW20" = 20% off; Add = shared [data-quick-add]) | photo (focal 64%). Glass product tag on the photo removed. Backups *.before-edit.* in scratchpad.

## 2026-12-07 — Ingredient spotlight ("Four actives, nothing to hide") redesign, desktop
- sections/ingredient-spotlight.html rebuilt as an "ingredient lab": head row (heading | intro + "Our full ingredient list" pill), body = vertical tabs (number, name, line, strength pill) | stage (arch with soft-blurred texture photo, real product cut-out floating, rising bubbles, slowly turning text ring, dark strength badge that counts up) | glass card (kicker, title, text, tag chips, 3 facts, light "Found in" row with thumbnail, price and data-quick-add Add button).
- Actives now: Vitamin C 10% (Radiant Renewal Serum), Hyaluronic acid 2% (Daily Glow Moisturizer), Ceramides 3% (Pure Balance Cleanser), Niacinamide 5% (Daily Defence SPF). Strengths are DEMO placeholders.
- New assets/section-ingredient-spotlight.js: .is-entering on tab change (CSS entrance), count-up of [data-count], first count on scroll-in. CSS fully rewritten; reduced motion / animations off disable all motion. Below 1200px tabs go to a 4-across row; below 990px simple stack (not designed).
- Old CSS backup: scratchpad section-ingredient-spotlight.before-lab.css.

## 2026-12-07 — One section-title style across the homepage
- Reference: Bestsellers "Loved by every skin tone". Shared block at the end of assets/base.css (":root :is(...)" so section files can't override): headings = --heading-2, heading weight, em = plain italic in the heading colour (no rose); eyebrows = .eyebrow caps, muted colour, 2rem gold line before, no pill.
- Covers collection-list, featured-collection, promo, ingredients, lip-reveal, routine, results, bundle, stories, insta. New section headings/eyebrows must be added to that list.
- Stories chip replaced by a standard eyebrow ("Customer stories"); Instagram gets eyebrow "On Instagram" and the @fair.skin handle moved to the right side next to followers. Promo pulse dot hidden.
- Not changed: footer newsletter line (small body text, not a section title); hero H1 is visually hidden.

## 2026-12-07 — Lip reveal: no empty stage on entry
- assets/section-lip-reveal.js: scroll progress now starts when the section's top reaches 75% of the screen (was: only once pinned), and the product rise starts at p=0 (range 0–0.42; lines 0–0.3 / 0.05–0.38). The lipstick rises into view while the section scrolls in, so there is no blank band above "Velvet colour."
- Lip reveal stage columns changed 1.15fr | auto | 0.85fr -> 1fr | auto | 1fr so the lipstick sits on the page centre (checked 1180 and 1892px; badge clears the right column).

## 2026-12-07 — New section: Featured product (sections/featured-product.html)
- Placed after before-after ("Results") in templates/index.json. Generator: scratchpad build-featured-product.mjs.
- Layout: standard title (eyebrow "Featured product", "Meet your new favourite"; added to the shared title lists in base.css), stage with a soft tone circle, centre product photo (float), round prev/next thumbnails with dashed lines, "01 / 05" counter; details left (line, name, rating, price + compare-at + Save %, size pills, stock dot), right (2x2 benefits panel, qty stepper, Add to bag pill, shipping note).
- Products (JSON in the section): Radiant Renewal Serum, Daily Glow Moisturizer, Daily Defence SPF, Pure Balance Cleanser, Nourishing Shampoo. Sizes, prices, compare-at, stock, ratings are DEMO. Moisturizer 100 ml is sold out and Serum 50 ml is low stock (to show the states).
- JS (section-featured-product.js): thumbs / arrow keys switch product (slide in from that side, circle tone fades), sizes update price/stock, sold-out disables Add, Add bumps header cart by qty via cart:updated, polite status announcements. Own add handler (not data-quick-add) so qty counts.

## 2026-12-07 — Header + hero rail tweaks
- Header: gold line under the text logo removed, logo text 2rem; "Our story" moved into the main menu after Journal (Secondary nav removed from header.html); search is a round icon-only glass button at every width (label visually hidden). CSS block at end of section-header.css.
- Hero "Shop by category" rail: dots 3rem, gap --space-5, the whole product shows in each dot (img height 82%, bottom 9%) instead of a cropped close-up. Block at end of section-stage-hero.css.
- Search panel input: focus ring removed by request (end of section-header.css); focus shows by caret + darker border.
- Stage hero slide 2 (Makeup): product photo now demo/product-lipstick-solo.png (user, 7 Dec; 585x1024 transparent, lipstick + cap, no swatch), --product-shift -26%, rail dot --thumb-x 62%. The orange citrus deco (x 69% y 64%) removed from that slide. Old product-lipstick-fair.webp still used by lip-reveal, bundle, etc.

## 2026-12-07 — One button style across the homepage
- Reference: footer "Join the FAIR list" (square icon tile + label tile, 0.75rem corners, 0.2rem gap). Shared block at the end of assets/base.css, generated by scratchpad buttons.mjs (backup base.before-buttons.css).
- Icon tile = the button's ::before (sparkle; bag on add-to-bag buttons; check on rose when added), so scripts that rewrite labels keep working. Old inline svg / *-icon / *-dot children are hidden. Espresso by default; blush (#f1d9d4) for buttons on dark/photo backgrounds and secondary ones (ingredients__all, lip-reveal ghost, insta-card__cta, spotlight__cta, story__cta). Compact 2.5rem size for in-card Adds.
- Covers: .button, product-card__quick, featured-collection__all, promo__pick-add, ingredients__all/found-add, lip-reveal__button, routine__add-all/add, results__add, fproduct__add, bundle-card__add, bundle__cta, stories__pill, insta__button, insta-card__cta, spotlight__cta, story__cta. New CTAs must be added to the list.
- Not changed (chips / icon controls, not CTAs): promo Copy, insta handle, carousel arrows, header icons, text links like "Shop the serum".
- Featured product (7 Dec, later): Add to bag is compact (auto width, 3.25rem tiles) beside a 9.5rem qty pill; benefits are now 4 white mini-cards (blush icon disc, bold title, short muted line) in a 2x2 grid; shipping note left-aligned.
- Statement film (7 Dec): now demo/texture-film-cream.mp4 (user's 7019510-hd_1920_1080_25fps.mp4, 20 s, 7.7 MB; hands + three amber dropper bottles, not cream) with poster texture-film-cream-poster.jpg (frame at 2 s). aria-label updated. Old texture-film.mp4/poster kept (poster still used by an Instagram card). Label still "The texture film".
- Footer (7 Dec): the "F" tile replaced by the FAIR wordmark (.site-footer__logo, spaced capitals in blush, like the header logo; hover lightens + widens tracking). Live clock ("17:54 Mumbai (IST)") and its star separator removed from the bottom bar, its JS and the show_clock settings doc removed.
- Client product photos (8 Dec): `Products images/` converted to theme/demo/products/<handle>.webp (cut-out) + <handle>-hover.webp (lifestyle), 900px WebP, 4.8 MB total. Bestsellers: Beauty Sets chip + 6 set cards removed (no photos), 30 cards use the new photos with hover swap. Dummy products replaced: hero featured (Peptide Glow Serum -> Radiant Renewal Serum, Rose Lip Balm -> Velvet Matte Lipstick ₹850, Silk Shampoo -> Nourishing Shampoo ₹990); Results/customer stories/Instagram (Cloud Milk Cleanser -> Pure Balance Cleanser ₹1,290, Ceramide Night Cream -> Daily Glow Moisturizer ₹1,890); bundle Daily Glow Essentials -> Daily Glow Moisturizer, all bundle cards on new photos (data-fit contain); story 7 now Bloom Eau de Parfum. Beauty Sets removed from mega menu and footer; the "Beauty Sets" tile in collection-list kept. Promo picks, routine, ingredient spotlight, featured product, lip reveal and hero still use the older FAIR renders (same products).
- Product photos refresh (8 Dec, later): the client replaced the main (cut-out) PNGs in Makeup, Haircare, Body care and Fragrance (15:12-16:17); re-converted those 24 to theme/demo/products/<handle>.webp (900px, q0.85). Skincare and all hover photos unchanged. New cut-outs are clean product-only shots (no props).
- Bestsellers hover photo fix (8 Dec): the data-card="rounded" rule (.featured-collection[data-card="rounded"] .product-card__media img { bottom:10%; height:70% }) was shrinking the hover photo into a square at the top. Hover rule is now `.featured-collection .product-card__media img.product-card__img-hover` (same weight, later), so it fills the tile (cover).
- Skincare photos refresh (8 Dec, 16:35-16:42): the client replaced all 6 Skincare main PNGs (two renamed from hyphens to spaces, same handles); re-converted to theme/demo/products (900px, q0.85). Hover photos unchanged. The new moisturizer jar sits right of centre in its photo, so its Bestsellers card has style="--img-shift: -9%".
- Hero rail ring (8 Dec): the autoplay progress ring (.stage-hero__swatch::before, conic-gradient + radial mask) had hard 1.5px mask stops and looked jagged/distorted on the scaled selected dot. Override at the end of section-stage-hero.css feathers the mask edges (0.75px) and the arc end.
- FAQ section (8 Dec): new sections/faq.html + assets/section-faq.css + section-faq.js (<faq-section>), last on the home page (templates/index.json). Left sticky intro (shared title: .faq__heading/.faq__eyebrow added to the base.css lists), 3 promise chips, "Still curious?" contact card (daily-glow-moisturizer-hover.webp, .button "Chat with us", placeholder care@fair.example). Right: topic pills (All/Products & skin/Orders & delivery/Returns, aria-pressed, renumbering, status line), 9 questions as <details> with one-open-at-a-time height animation, "See all questions" -> /pages/faq. FAQPage JSON-LD included. Answers (delivery times, COD, email) are DEMO copy to confirm.
- Journal section (8 Dec): new sections/journal.html + assets/section-journal.css (CSS only, no JS), on the home page between instagram-feed and faq. White background; title row (shared title: .journal__heading/.journal__eyebrow added to base.css lists) with intro + "Read the journal"; feature article (vitamin-c-serum-hover.webp, topic chip, italic "No. 24", meta, excerpt, FAIR monogram author, "Read the story") + .journal__side (3 article rows on product hover photos, whole row clickable via stretched title link, arrow turns on hover; then "Browse by topic" pills). Articles, dates, excerpts are DEMO copy.
- Section order (8 Dec): FAQ and Instagram feed swapped at the user's request; the page now ends customer-stories, faq, journal, instagram-feed.
- Customer stories redesign (8 Dec): section rewritten (html generated by scratchpad gen/stories.mjs; old files backed up in scratchpad/backup). Head = title + intro + "Find your routine" pill (left) and a white rating card with 4.8, stars and a 5-to-1 bar breakdown that fills on reveal (right). Stage = arch-topped photo with a gold arch outline and a floating "Name uses" product pill (cut-out, name, price) + review panel (stars pop, serif quote with word-by-word fade-up via .story__word --w, blush highlight paints in, initials avatar, verified, usage, .story__cta "Shop the ..."), big gold quote mark that swings on change, controls (prev, 01 / 07, next, pause). Picker = 7 role=tab buttons (product cut-out on tone circle, name, product) with the autoplay progress line (8s, animationend -> next; held on hover/focus/off-screen/hidden; pause also stops the marquee). Marquee of 10 review snippets (60s loop). Reduced motion: no animation, marquee still. Rating breakdown and extra snippets are DEMO data. Story 6 now Velvet Body Lotion (₹1,190).
- Featured product photos (8 Dec): all 5 products now use the client cut-outs demo/products/<handle>.webp (900x900; JSON w/h 900, alt "FAIR <name>"). New shapes in section-featured-product.css: data-shape="square" (hero height 100%, bottom -2rem; thumb height 100%, bottom -5%) and "square-wide" for the moisturizer jar + lid (hero 112%, bottom -6rem, shift -9%; thumb 150%, bottom -22%). Fixes the empty space above the old small jar photo.
- Featured product (8 Dec, later): Daily Glow Moisturizer removed from the section by request; 4 products now (serum, SPF, cleanser, shampoo), counter "/ 04", first "next" thumb = Daily Defence SPF. square-wide CSS removed.
- Featured product spacing (8 Dec): gap between the intro line and the product top cut from ~98px to ~40px on all 4 slides: .fproduct__stage { padding-top: 0 } and .fproduct__hero { margin-top: -3.5rem } at the end of section-featured-product.css.
- Customer stories (8 Dec, later): picker tabs row and review marquee removed by request; section background #fff. Autoplay progress now fills the counter line between the numbers ([data-progress] in .stories__counter-line; animationend -> next). Left / Right arrows work while focus is in the stage. Intro line now "Real routines from real people, in their own words."
- Lip reveal timing (8 Dec): section length 220vh -> 150vh and progress ranges retimed (line1 0-.28, line2 .04-.34, rise 0-.4, badge .25-.5, side .3-.58) so the right-hand text is fully in by the time the section reaches the top of the screen (before: it needed almost another screen of scrolling while pinned).
- Statement hover peeks (8 Dec): 7 phrases in the statement get data-peek (skincare, every skin tone, ceramides, clinically proven actives, cold-pressed plant oils, texture, ritual; the texture pill too). New assets/section-statement-peek.js (separate module; the scroll word-reveal + film JS untouched) opens a matching .statement__peek card (15rem white card, 4:5 photo, kicker + caption) above the word (or below if no room), growing out with clip-path + scale, following the pointer with speed tilt; closes on leave or scroll; fine pointers only; nothing while the film covers the text. Phrases: gold hairline -> blush highlight on hover. Texture pill = banner-cream-swirl.jpg, grows (scale 1.2, no reflow). Icons are blush discs that bob. Hint chip "Hover the highlighted words to look closer" lives inside the <p> as CSS content (aria-hidden, no text node for the word reveal). statement.html is CRLF. Old files backed up in scratchpad/backup.

- 8 Dec 2026: Lip reveal no longer pinned (no extra scroll). Section is one screen tall; reveal progress runs while it scrolls in (top 75% of screen to top) and is complete just before it reaches the top. Removed --length and sticky.
- 8 Dec 2026: Lip reveal background changed from #f8f4f1 to #ffffff (by request).
