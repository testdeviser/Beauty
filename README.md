# Beauty Theme Preset: Front-End Prototype

Static HTML, CSS and JS prototypes for a Shopify Theme Store theme (beauty, skincare, cosmetics).
The Liquid team converts each prototype component into a Shopify section, block or snippet.

Guidelines this code must follow: the "Beauty" Google Doc (Theme Store requirements, sections 1 to 8).

## Run locally

ES modules need a local server (opening the file directly will not load `theme.js`):

```
cd prototype
python3 -m http.server 8080
```

Then open http://localhost:8080 (style guide) or http://localhost:8080/pages/home.html.

Check color contrast after changing any color scheme:

```
node tools/contrast-check.mjs
```

## Folder structure

```
prototype/
  index.html            Style guide: tokens, type, color schemes, buttons, forms, motion demo
  assets/               Mirrors the Shopify assets/ folder. Flat: no subfolders allowed in Shopify.
    tokens.css          Design tokens. Becomes a Liquid snippet driven by theme settings.
    base.css            Reset, typography, layout, buttons, forms, accessibility, reveal states
    theme.js            Motion preference, reveal on scroll, on-demand GSAP loader
    section-*.css/js    One file per section (added as sections are built)
    component-*.css/js  Shared components (cards, drawer, swatches...)
  sections/             One HTML file per section prototype, named as the future Shopify section
  pages/                Full page assemblies (home, product, collection...)
docs/
  section-inventory.md  Every page and section, with build status
  motion-plan.md        One row per animated element: trigger, timing, tech, reduced-motion fallback
tools/
  contrast-check.mjs    Checks every color scheme against WCAG contrast ratios
```

## Rules (summary of the guidelines doc)

- Plain CSS and vanilla ES modules only. No Sass, no frameworks, no jQuery, no minified first-party files.
- No external CDNs. Third-party libraries (GSAP) are copied into `assets/` with their license header intact.
- Every page must work with JavaScript disabled and with reduced motion turned on.
- Never animate or lazy-load the hero (LCP) image. Animate only `transform` and `opacity`.
- Fonts come from the Shopify font library via `font_picker`. Fonts loaded in prototypes are for preview only.
- No hard-coded merchant text in the final theme: mark every editable value with a `<!-- setting: ... -->` comment.
- BEM class names, JS hooks through `data-` attributes or custom elements, never through styling classes.
- Touch targets at least 44 x 44 px. Visible focus on everything interactive.

## Handover checklist (per component)

1. HTML with every merchant-editable value marked: `<!-- setting: heading (text, default "...") -->`, `<!-- block: feature (max 4) -->`.
2. Settings list: type, default, range or options, in American English.
3. States: empty, no image, long text, short text; mobile, tablet, desktop.
4. Interaction notes: keyboard, focus, ARIA, custom events, reduced-motion behavior (link the motion-plan row).
5. Lighthouse (mobile) and axe check passed on the page using it.
# Beauty
