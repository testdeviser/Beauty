#!/usr/bin/env node
/*
  Builds the preview website into dist/ (used by the GitHub deploy; dist/ is not committed).
  Usage: node tools/build.mjs

    dist/index.html             style guide
    dist/pages/<name>.html      one page per theme/templates/<name>.json (+ pages/home-v2.html, old link to home)
    dist/assets/, dist/demo/    copied from theme/
*/
import { rmSync, mkdirSync, writeFileSync, cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, THEME, renderPage, templateNames, PAGE_ALIASES } from './render.mjs';

const dist = join(ROOT, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'pages'), { recursive: true });

const pages = [...templateNames(), ...Object.keys(PAGE_ALIASES)];
for (const name of pages) {
  const html = renderPage(name);
  if (!html) continue;
  const left = html.replace(/<!--[\s\S]*?-->/g, "").match(/\{\{[^}]*\}\}|\{%[^%]*%\}/);
  if (left) throw new Error(`pages/${name}.html: placeholder not filled: ${left[0]}`);
  writeFileSync(join(dist, 'pages', `${name}.html`), html);
  console.log(`  pages/${name}.html`);
}
for (const dir of ['assets', 'demo']) {
  if (existsSync(join(THEME, dir))) cpSync(join(THEME, dir), join(dist, dir), { recursive: true, filter: (f) => !f.endsWith('.DS_Store') });
}
cpSync(join(ROOT, 'styleguide', 'index.html'), join(dist, 'index.html'));
console.log('Built dist/');
