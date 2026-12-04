# Beauty Theme Preset: Front-End Prototype

Static HTML, CSS and JS prototypes for a Shopify Theme Store theme (beauty, skincare, cosmetics).
The Liquid team converts each prototype component into a Shopify section, block or snippet.

Guidelines this code must follow: the "Beauty" Google Doc (Theme Store requirements, sections 1 to 8).

## Where to work

Everything is built in **`theme/`**, which has the same folders as a Shopify theme. The same files are
previewed locally, previewed online, and handed to the Liquid team. See `theme/README.md` for the file map.

## Run locally

Double-click `tools/Start Preview.command`, or run:

```
node tools/serve.mjs
```

Then open http://localhost:8080 (home page) or http://localhost:8080/styleguide.html (style guide).
Pages are put together from `theme/` on every refresh. Stop with Ctrl+C.

Check color contrast after changing any color scheme:

```
node tools/contrast-check.mjs
```

## Online preview

Every push to `main` builds the site (`node tools/build.mjs` into `dist/`) and uploads the changed files to
https://tdcatalog.com/design/beauty/ (GitHub Actions, `.github/workflows/deploy.yml`).
Home page: https://tdcatalog.com/design/beauty/index.html (style guide: /styleguide.html)

## Folder structure

```
theme/                  THE WORK FOLDER (Shopify theme layout, see theme/README.md)
  layout/theme.html     -> layout/theme.liquid: page shell, shared CSS/JS
  sections/*.html       -> sections/*.liquid: one file per section, + header-group.json
  templates/*.json      -> templates/*.json: which sections each page shows (index.json = home)
                           Preview address: index.json -> /index.html, product.json -> /product.html
  assets/               -> assets/ (flat): tokens.css, base.css, theme.js, section-*.css/js, component-*.css/js
  demo/                 demo store images and video (uploaded in the Shopify admin, not theme files)
styleguide/index.html   Style guide (previewed at /styleguide.html): tokens, type, color schemes, buttons, forms
docs/
  section-inventory.md  Every page and section, with build status
  motion-plan.md        One row per animated element: trigger, timing, tech, reduced-motion fallback
tools/
  serve.mjs             Local preview server (puts pages together from theme/)
  build.mjs             Builds the online preview into dist/ (not committed)
  render.mjs            Shared page assembly used by both
  contrast-check.mjs    Checks every color scheme against WCAG contrast ratios
```

## Handing over to the developer team

Give them the `theme/` folder (or this GitHub repo). Nothing has to be generated first.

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
6. Section file in `theme/sections/`, listed in the right `templates/*.json`, CSS/JS in `theme/assets/`.
