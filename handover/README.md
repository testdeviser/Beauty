# Developer handover (Shopify theme layout)

Generated from `prototype/pages/home-v2.html` by `tools/build-handover.mjs`. **Do not edit files in this folder**:
change the prototype, then run `node tools/build-handover.mjs` again.

Folders match a Shopify theme. Rename `.html` to `.liquid` and replace demo content with Liquid.

| Handover file | Becomes in the theme |
|---|---|
| layout/theme.html | layout/theme.liquid |
| sections/<name>.html | sections/<name>.liquid (add {% schema %} from its SECTION comment) |
| sections/header-group.json | sections/header-group.json |
| templates/index.json | templates/index.json (settings left empty: fill from each section's defaults) |
| assets/ | assets/ (flat, no subfolders) |
| demo/ | Not theme files: demo store images and video, uploaded in the Shopify admin. Licences in demo/CREDITS.md |

## Sections

Header group (above `<main>`), in order: announcement-bar, header

Home template (inside `<main>`), in order: stage-hero, statement, collection-list, featured-collection, ingredient-spotlight, routine-steps

| Section | File | Section CSS/JS |
|---|---|---|
| announcement-bar | sections/announcement-bar.html | section-announcement-bar.css, section-announcement-bar.js |
| header | sections/header.html | section-header.css, section-header.js |
| stage-hero | sections/stage-hero.html | section-stage-hero.css, section-stage-hero.js |
| statement | sections/statement.html | section-statement.css, section-statement.js |
| collection-list | sections/collection-list.html | section-collection-list.css |
| featured-collection | sections/featured-collection.html | section-featured-collection.css, section-featured-collection.js |
| ingredient-spotlight | sections/ingredient-spotlight.html | section-ingredient-spotlight.css, component-tabs.js |
| routine-steps | sections/routine-steps.html | section-routine-steps.css, component-tabs.js |

Shared by every page (loaded in layout/theme.liquid): tokens.css, base.css, theme.js.

Referenced by the page but not in the prototype yet: gsap.min.js, ScrollTrigger.min.js (add before handover).

## Conventions (see the "Beauty" Google Doc, section 8)

- Every merchant-editable value is marked with a `setting:` / `block:` comment in the markup.
- JS hooks use custom elements and `data-` attributes; classes are BEM.
- Animations respect `<html data-animations="off">` and reduced motion.
- Preview the full page: `cd prototype && python3 -m http.server 8080`, then http://localhost:8080/pages/home-v2.html
