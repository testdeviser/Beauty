#!/usr/bin/env node
/*
  Builds the preview website into dist/ (used by the GitHub deploy; dist/ is not committed).
  Usage: node tools/build.mjs

    dist/index.html             home page (theme/templates/index.json)
    dist/<name>.html            one page per other theme/templates/<name>.json (product.html, ...)
    dist/styleguide.html        style guide
    dist/pages/*.html           old addresses, forwarding to the pages above
    dist/assets/, dist/demo/    copied from theme/
*/
import { rmSync, mkdirSync, writeFileSync, cpSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { ROOT, THEME, renderPage, redirectPage, templateNames, OLD_PAGES } from './render.mjs';

const dist = join(ROOT, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const name of templateNames()) {
  const html = renderPage(name);
  const left = html.replace(/<!--[\s\S]*?-->/g, '').match(/\{\{[^}]*\}\}|\{%[^%]*%\}/);
  if (left) throw new Error(`${name}.html: placeholder not filled: ${left[0]}`);
  writeFileSync(join(dist, `${name}.html`), html);
  console.log(`  ${name}.html`);
}
for (const [from, to] of Object.entries(OLD_PAGES)) {
  mkdirSync(dirname(join(dist, from)), { recursive: true });
  writeFileSync(join(dist, from), redirectPage(to));
  console.log(`  ${from} -> ${to}`);
}
for (const dir of ['assets', 'demo']) {
  if (existsSync(join(THEME, dir))) cpSync(join(THEME, dir), join(dist, dir), { recursive: true, filter: (f) => !f.endsWith('.DS_Store') });
}
cpSync(join(ROOT, 'styleguide', 'index.html'), join(dist, 'styleguide.html'));
console.log('  styleguide.html\nBuilt dist/');
