#!/usr/bin/env node
/*
  Builds the developer handover folder from a finished prototype page.
  Usage: node tools/build-handover.mjs            (default page: prototype/pages/home-v2.html)
         node tools/build-handover.mjs pages/other.html

  The page itself is only READ, never changed. Output goes to handover/, laid out like a Shopify theme:

    handover/
      layout/theme.html             page shell -> layout/theme.liquid
      sections/<name>.html          one per section -> sections/<name>.liquid
      sections/header-group.json    sections above <main> (announcement bar, header)
      templates/index.json          sections inside <main>, in page order
      assets/                       the CSS/JS the page uses (flat, as Shopify requires)
      demo/                         demo images and video (store content, uploaded in the admin, not theme files)

  How sections are found: every section in the page starts with a comment containing
  "SECTION: <name>". A section runs until the next section comment, the
  "End of header group" comment, or </main>. Keep that comment when adding sections.

  Re-run after every prototype change; it deletes and rebuilds handover/ each time.
*/
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, basename } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const proto = join(root, 'prototype');
const pageRel = process.argv[2] || 'pages/home-v2.html';
const pagePath = join(proto, pageRel);
const out = join(root, 'handover');
const html = readFileSync(pagePath, 'utf8');
const source = `prototype/${pageRel}`;

const fail = (msg) => { console.error(`build-handover: ${msg}`); process.exit(1); };

// ---------- 1. Find the sections ----------
const mainOpen = html.indexOf('<main');
const mainClose = html.indexOf('</main>');
const headerGroupEnd = html.indexOf('End of header group');
if (mainOpen < 0 || mainClose < 0) fail('page has no <main>');

const starts = [];
for (const m of html.matchAll(/SECTION:\s*([a-z0-9-]+)/g)) {
  const commentStart = html.lastIndexOf('<!--', m.index);
  // the line containing "<!--", so indentation is kept
  starts.push({ name: m[1], at: html.lastIndexOf('\n', commentStart) + 1 });
}
if (!starts.length) fail('no "SECTION: <name>" comments found');

const stops = [mainClose, headerGroupEnd >= 0 ? html.lastIndexOf('<!--', headerGroupEnd) : -1, ...starts.map((s) => s.at)]
  .filter((n) => n >= 0);

const sections = starts.map((s) => {
  const end = Math.min(...stops.filter((n) => n > s.at));
  const raw = html.slice(s.at, end).replace(/\s+$/, '');
  const lines = raw.split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  const markup = lines.map((l) => l.slice(indent)).join('\n');
  const tag = markup.replace(/<!--[\s\S]*?-->/g, '').match(/<([a-z][a-z0-9-]*)/)?.[1];
  return { name: s.name, group: s.at < mainOpen ? 'header' : 'main', markup, tag };
});

const names = sections.map((s) => s.name);
if (new Set(names).size !== names.length) fail(`duplicate section names: ${names.join(', ')}`);

// ---------- 2. Work out which files each section needs ----------
const assetDir = join(proto, 'assets');
const assetFiles = readdirSync(assetDir);
const pageAssets = [...new Set([...html.matchAll(/\.\.\/assets\/([\w.-]+)/g)].map((m) => m[1]))];
const missing = pageAssets.filter((f) => !assetFiles.includes(f));
const shared = ['tokens.css', 'base.css', 'theme.js'];

for (const s of sections) {
  s.assets = assetFiles.filter((f) => f === `section-${s.name}.css` || f === `section-${s.name}.js`);
  // component-*.css/js used by this section: the component file mentions the section's root tag
  for (const f of assetFiles.filter((f) => f.startsWith('component-') && pageAssets.includes(f))) {
    const text = readFileSync(join(assetDir, f), 'utf8');
    if (s.tag && (text.includes(`'${s.tag}'`) || text.includes(`<${s.tag}>`))) s.assets.push(f);
  }
  s.preloads = [];
}
// LCP preloads in <head> belong to the first section in <main> (the hero)
const head = html.slice(0, html.indexOf('</head>'));
const preloads = [...head.matchAll(/<link rel="preload" as="image"[^>]*>/g)].map((m) => m[0]);
const firstMain = sections.find((s) => s.group === 'main');
if (firstMain) firstMain.preloads = preloads;

const unassigned = pageAssets.filter((f) => !shared.includes(f) && !missing.includes(f) && !sections.some((s) => s.assets.includes(f)));

// ---------- 3. Write handover/ ----------
rmSync(out, { recursive: true, force: true });
for (const d of ['layout', 'sections', 'templates', 'assets', 'demo']) mkdirSync(join(out, d), { recursive: true });

const liquidTag = (f) => f.endsWith('.css')
  ? `{{ '${f}' | asset_url | stylesheet_tag }}`
  : `<script src="{{ '${f}' | asset_url }}" type="module" defer></script>`;

for (const s of sections) {
  const lines = [
    '<!--',
    `  HANDOVER FILE -> sections/${s.name}.liquid`,
    `  Generated from ${source} by tools/build-handover.mjs. Do not edit here: change the prototype and re-run.`,
    '',
    `  Put at the top of sections/${s.name}.liquid:`,
    ...(s.assets.length ? s.assets.map((f) => `    ${liquidTag(f)}`) : ['    (no section-specific CSS/JS)']),
    ...(s.preloads.length ? ['', '  LCP: preload the first slide image from this section (image_tag with preload: true), not in theme.liquid.', ...s.preloads.map((p) => `    prototype: ${p}`)] : []),
    '  Shared files (already in layout/theme.liquid): tokens.css, base.css, theme.js',
    '  Settings, blocks and Liquid notes: see the SECTION comment below. Add the {% schema %} from it.',
    '-->',
    '',
    s.markup,
    '',
  ];
  writeFileSync(join(out, 'sections', `${s.name}.html`), lines.join('\n'));
}

const entry = (s) => [s.name, { type: s.name, settings: {} }];
const headerSections = sections.filter((s) => s.group === 'header');
const mainSections = sections.filter((s) => s.group === 'main');
writeFileSync(join(out, 'sections', 'header-group.json'), JSON.stringify({
  type: 'header',
  name: 'Header group',
  sections: Object.fromEntries(headerSections.map(entry)),
  order: headerSections.map((s) => s.name),
}, null, 2) + '\n');
writeFileSync(join(out, 'templates', 'index.json'), JSON.stringify({
  sections: Object.fromEntries(mainSections.map(entry)),
  order: mainSections.map((s) => s.name),
}, null, 2) + '\n');

// Layout: the page with its sections cut out and section assets removed from <head>
const firstHeader = headerSections.length ? starts.find((s) => s.name === headerSections[0].name).at : -1;
const afterHeader = headerGroupEnd >= 0 ? html.indexOf('\n', headerGroupEnd) + 1 : -1;
let layout = html;
const mainInner = [html.indexOf('>', mainOpen) + 1, mainClose];
layout = layout.slice(0, mainInner[0]) + '\n    {{ content_for_layout }}\n  ' + layout.slice(mainInner[1]);
if (firstHeader >= 0 && afterHeader > firstHeader) {
  layout = layout.slice(0, firstHeader) + "  {% sections 'header-group' %}\n" + layout.slice(afterHeader);
}
layout = layout.replace('</main>', "</main>\n\n  {% sections 'footer-group' %}  <!-- footer: not built yet -->");
layout = layout
  .split('\n')
  .filter((l) => !/\.\.\/assets\/(section|component)-/.test(l))
  .filter((l) => !/rel="preload" as="image"/.test(l) && !/LCP image: preload/.test(l))
  .join('\n');
layout = layout.replace(/\n{3,}/g, '\n\n');
layout = layout.replace(/<title>[^<]*<\/title>/, '<title>{{ page_title }}</title>');
layout = layout.replace('<head>', `<head>\n  <!-- HANDOVER FILE -> layout/theme.liquid. Generated from ${source} by tools/build-handover.mjs. -->`);
writeFileSync(join(out, 'layout', 'theme.html'), layout);

// Copy assets and demo files the page uses
for (const f of pageAssets.filter((f) => !missing.includes(f))) copyFileSync(join(assetDir, f), join(out, 'assets', f));
const demoFiles = [...new Set([...html.matchAll(/\.\.\/demo\/([\w.-]+)/g)].map((m) => m[1]))];
const missingDemo = demoFiles.filter((f) => !existsSync(join(proto, 'demo', f)));
for (const f of demoFiles.filter((f) => !missingDemo.includes(f))) copyFileSync(join(proto, 'demo', f), join(out, 'demo', f));
if (existsSync(join(proto, 'demo', 'CREDITS.md'))) copyFileSync(join(proto, 'demo', 'CREDITS.md'), join(out, 'demo', 'CREDITS.md'));

// README
const row = (s) => `| ${s.name} | sections/${s.name}.html | ${s.assets.join(', ') || '-'} |`;
writeFileSync(join(out, 'README.md'), `# Developer handover (Shopify theme layout)

Generated from \`${source}\` by \`tools/build-handover.mjs\`. **Do not edit files in this folder**:
change the prototype, then run \`node tools/build-handover.mjs\` again.

Folders match a Shopify theme. Rename \`.html\` to \`.liquid\` and replace demo content with Liquid.

| Handover file | Becomes in the theme |
|---|---|
| layout/theme.html | layout/theme.liquid |
| sections/<name>.html | sections/<name>.liquid (add {% schema %} from its SECTION comment) |
| sections/header-group.json | sections/header-group.json |
| templates/index.json | templates/index.json (settings left empty: fill from each section's defaults) |
| assets/ | assets/ (flat, no subfolders) |
| demo/ | Not theme files: demo store images and video, uploaded in the Shopify admin. Licences in demo/CREDITS.md |

## Sections

Header group (above \`<main>\`), in order: ${headerSections.map((s) => s.name).join(', ') || '-'}

Home template (inside \`<main>\`), in order: ${mainSections.map((s) => s.name).join(', ') || '-'}

| Section | File | Section CSS/JS |
|---|---|---|
${sections.map(row).join('\n')}

Shared by every page (loaded in layout/theme.liquid): ${shared.join(', ')}.
${missing.length ? `\nReferenced by the page but not in the prototype yet: ${missing.join(', ')} (add before handover).\n` : ''}
## Conventions (see the "Beauty" Google Doc, section 8)

- Every merchant-editable value is marked with a \`setting:\` / \`block:\` comment in the markup.
- JS hooks use custom elements and \`data-\` attributes; classes are BEM.
- Animations respect \`<html data-animations="off">\` and reduced motion.
- Preview the full page: \`cd prototype && python3 -m http.server 8080\`, then http://localhost:8080/${pageRel}
`);

// ---------- 4. Report ----------
console.log(`Built handover/ from ${source}`);
for (const s of sections) console.log(`  ${s.group === 'header' ? 'header-group' : 'index       '}  ${s.name.padEnd(22)} <${s.tag}>  ${s.assets.join(', ')}`);
if (missing.length) console.log(`  Not in prototype/assets yet (referenced by the page): ${missing.join(', ')}`);
if (missingDemo.length) console.log(`  Missing demo files: ${missingDemo.join(', ')}`);
if (unassigned.length) console.log(`  Assets not matched to a section: ${unassigned.join(', ')}`);
