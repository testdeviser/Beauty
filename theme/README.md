# theme/: FAIR theme, HTML version for the Liquid team

This folder has the same layout as a Shopify theme. The design team builds every page here in plain
HTML/CSS/JS; the Liquid team converts each file into its `.liquid` counterpart with the same name and place.
The same files run the local preview (http://localhost:8080/) and the online preview (https://tdcatalog.com/design/beauty/index.html).
The preview serves pages from the site root, so it changes `../assets/` to `assets/` in the assembled page only;
the files here keep `../assets/`, which is correct inside this folder.

| Here | Becomes in the theme | Notes |
|---|---|---|
| `layout/theme.html` | `layout/theme.liquid` | Page shell. Keeps `{{ content_for_header }}`, `{% sections 'header-group' %}`, `{{ content_for_layout }}`, `{% sections 'footer-group' %}` exactly where Shopify needs them |
| `sections/<name>.html` | `sections/<name>.liquid` | One section each. The SECTION comment at the top lists its settings, blocks and Liquid notes: turn it into `{% schema %}` |
| `sections/header-group.json` | `sections/header-group.json` | Section group above `<main>` (announcement bar, header) |
| `templates/index.json` | `templates/index.json` | Home page: which sections, in which order (Shopify JSON template format) |
| `assets/` | `assets/` | CSS and JS. Flat: Shopify allows no subfolders |
| `demo/` | not a theme folder | Demo store images and video. Upload them in the Shopify admin. Licences: `demo/CREDITS.md` |

Not here yet (written by the Liquid team): `config/settings_schema.json`, `config/settings_data.json`,
`locales/*.json`, `snippets/`, `blocks/`. The `setting:` / `block:` comments in the HTML say what they need.

## Section files

The first lines of a section file load its own files, the same as a Shopify section does:

```html
<link rel="stylesheet" href="../assets/section-stage-hero.css">          → {{ 'section-stage-hero.css' | asset_url | stylesheet_tag }}
<script type="module" src="../assets/section-stage-hero.js"></script>    → <script src="{{ 'section-stage-hero.js' | asset_url }}" type="module" defer></script>
<link rel="preload" as="image" href="../demo/...">                       → image_tag with preload: true on the first image
```

The preview moves these lines into `<head>` (where `{{ content_for_header }}` is) and loads each file once.
Shared files for every page are in `layout/theme.html`: `tokens.css`, `base.css`, `theme.js`.

## Rules for the design team

- One section = one file in `sections/`, file name = Shopify section name (lowercase, hyphens).
- New page type: add `templates/<type>.json` (e.g. `product.json`, `collection.json`) listing its sections.
  It shows at `/<type>.html` (home: `/index.html`).
- Section CSS/JS: `assets/section-<name>.css/js`. Shared parts: `assets/component-<name>.css/js`.
- Start each section with its SECTION comment (settings, blocks, Liquid notes) and mark editable values
  with `setting:` / `block:` comments.
- Paths stay relative (`../assets/...`, `../demo/...`) so the files work locally and online.
- Liquid placeholders such as `{{ ... }}` only go in `layout/theme.html` (the four above) or inside comments.
