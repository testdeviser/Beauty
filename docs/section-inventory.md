# Section and page inventory

Status: `todo` / `wip` / `review` / `handed over`

## Required templates (Theme Store)

| Page | Prototype file | Lighthouse-scored | Status |
|---|---|---|---|
| Home | pages/home.html | Yes | wip (header group, hero, statement; desktop only) |
| Home v2 (alternative) | pages/home-v2.html | Yes | wip: stage hero, statement, collection list, bestsellers, ingredient spotlight, routine steps; desktop only |
| Product | pages/product.html | Yes | todo |
| Collection | pages/collection.html | Yes | todo |
| Cart page + cart drawer | pages/cart.html | No | todo |
| Search (+ predictive search dropdown) | pages/search.html | No | todo |
| Blog | pages/blog.html | No | todo |
| Article (paginated comments) | pages/article.html | No | todo |
| Page | pages/page.html | No | todo |
| Contact (alternate page template with form) | pages/contact.html | No | todo |
| List collections | pages/list-collections.html | No | todo |
| 404 | pages/404.html | No | todo |
| Password | pages/password.html | No | todo |
| Gift card (QR min 120 x 120 px, Apple Wallet) | pages/gift-card.html | No | todo |

## Global sections (section groups)

| Section | File | Status | Notes |
|---|---|---|---|
| Announcement bar | pages/home.html (header group) | wip: desktop done | No countdowns or fake urgency. Up to 3 messages, arrows, pausable autoplay (default on, 5s), White scheme on home v2 (optional scheme gradient supported), uppercase text between gold hairlines, optional link with arrow |
| Header | pages/home.html (header group) | wip: desktop done, mobile todo | Editorial split: main menu spread on the left, centered logo, secondary menu + Search / currency / language / account / cart on the right. Small uppercase tracked links. Items with children open a full-width menu panel (columns + optional image card block). Search panel with popular-search chips (menu setting), country/language selectors, spaced-capitals text logo with gold rule (left out on the home page: hide_logo_on_home), frosted-glass bar once scrolled, gold reading-progress line, cart count bubble (listens for `cart:updated`), `<shopify-account>` placeholder, transparent mode, sticky modes |
| Footer | sections/footer.html | todo | Menus, newsletter, social icons, country/language selectors, payment icons |

## Standard content sections

| Section | File | Status |
|---|---|---|
| Hero (split-screen slideshow) | pages/home.html | wip: desktop done, mobile todo | 1 - 4 slides, two images each; curved seam with a thin gold line that bends toward the pointer (setting: seam_style straight | curve, seam_color); stacked wordmark on the seam, drawn in each half and blended into the photos (h1 is visually hidden text); corner collection links; controls pill (prev, counter + progress, next, pause); wipe between slides; optional autoplay |
| Statement (scroll-reveal, Vonder-style) | pages/home.html | wip: desktop done, mobile todo |
| Stage hero (center stage product + shade switcher) | pages/home-v2.html | wip: desktop done, mobile todo |
| Featured collection carousel ("Bestsellers") | pages/home-v2.html | wip: desktop done, mobile todo | Layout full_width (heading row + edge-to-edge row) or split; card shape rounded or arch; native scroll-snap, arrows, gold progress line, quick add |
| Slideshow (pausable, prev/next) | sections/slideshow.html | todo |
| Featured collection (bestsellers carousel + product card) | pages/home-v2.html | wip: desktop done, mobile todo |
| Featured product (app blocks, rich media) | sections/featured-product.html | todo |
| Collection list ("Shop by category", compact row of round photos with offset gold rings) | pages/home-v2.html | wip: desktop done, mobile todo |
| Image with text | sections/image-with-text.html | todo |
| Rich text | sections/rich-text.html | todo |
| Multicolumn | sections/multicolumn.html | todo |
| Video (muted if autoplay, captions) | sections/video.html | todo |
| Collapsible content / FAQ | sections/faq.html | todo |
| Newsletter | sections/newsletter.html | todo |
| Custom Liquid (required on every template) | n/a (Liquid team) | todo |

## Beauty-specific sections (uniqueness)

| Section | File | Status | Idea |
|---|---|---|---|
| Ingredient spotlight | pages/home-v2.html | wip: desktop done | Key actives with imagery, benefit and source |
| Routine steps | pages/home-v2.html | wip: desktop done | Numbered AM/PM routine linking products |
| Before / after | sections/before-after.html | todo | Accessible comparison slider (keyboard + range input) |
| Shade finder grid | sections/shade-grid.html | todo | Swatches with text labels, links to variants |
| Press logos | sections/press-logos.html | todo | Static logo list |
| Testimonials (text only, no app) | sections/testimonials.html | todo | Merchant-entered quotes |

## Product page parts (main product section, each a block)

Title (not truncated), price, compare-at, unit price, taxes note, variant pickers (separate selectors, swatches), quantity, Add to cart, accelerated checkout buttons, Shop Pay Installments banner, pickup availability, description, collapsible tabs (ingredients, how to use), share, app blocks, Custom Liquid block, media gallery (images, video, 3D), related and complementary products.
