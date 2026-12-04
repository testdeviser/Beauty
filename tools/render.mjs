/*
  render.mjs: puts a page together from the theme/ folder, the way Shopify does.
  Used by tools/serve.mjs (local preview) and tools/build.mjs (site upload).

    templates/<name>.json        which sections a page shows, in order (Shopify JSON template format)
    layout/theme.html            the page shell. Placeholders it understands:
      {{ content_for_header }}     section CSS/JS/preload tags collected from the top of each section file
      {% sections 'header-group' %} sections listed in sections/header-group.json (missing file = nothing)
      {{ content_for_layout }}     the template's sections
      {{ page_title }}
    sections/<type>.html         one section. Lines at the very top that are only <link ...> or
                                 <script src=...></script> tags are moved into <head> (deduplicated).

  Nothing here changes files. It only reads them.
*/
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const THEME = join(ROOT, 'theme');

/** URL of a preview page -> template name. pages/home-v2.html is kept as an old link to the home page. */
export const PAGE_ALIASES = { 'home-v2': 'index' };

const read = (...p) => readFileSync(join(THEME, ...p), 'utf8');
const readJson = (...p) => {
  try { return JSON.parse(read(...p)); } catch (e) { throw new Error(`${p.join('/')}: ${e.message}`); }
};
const indent = (text, pad) => text.split('\n').map((l) => (l.trim() ? pad + l : '')).join('\n');
const HEAD_TAG = /^\s*(<link\b[^>]*>|<script\b[^>]*\bsrc=[^>]*><\/script>)\s*$/;

export function templateNames() {
  return readdirSync(join(THEME, 'templates')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
}

function renderSection(type, headTags) {
  const file = join('sections', `${type}.html`);
  if (!existsSync(join(THEME, file))) throw new Error(`${file} not found (used as a section type)`);
  const lines = read(file).replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  for (; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    if (!HEAD_TAG.test(lines[i])) break;
    headTags.push(lines[i].trim());
  }
  return lines.slice(i).join('\n').replace(/\s+$/, '');
}

function renderGroup(data, headTags, label) {
  if (!data.sections || !Array.isArray(data.order)) throw new Error(`${label}: needs "sections" and "order"`);
  return data.order
    .map((id) => {
      const entry = data.sections[id];
      if (!entry) throw new Error(`${label}: "${id}" is in order but not in sections`);
      return entry.disabled ? null : renderSection(entry.type, headTags);
    })
    .filter(Boolean)
    .join('\n\n');
}

export function renderPage(name) {
  const template = PAGE_ALIASES[name] || name;
  if (!existsSync(join(THEME, 'templates', `${template}.json`))) return null;
  const headTags = [];
  let html = read('layout', 'theme.html');

  html = html.replace(/^([ \t]*)\{%\s*sections\s+'([\w-]+)'\s*%\}[ \t]*$/gm, (_, pad, group) =>
    existsSync(join(THEME, 'sections', `${group}.json`))
      ? indent(renderGroup(readJson('sections', `${group}.json`), headTags, `sections/${group}.json`), pad)
      : `${pad}<!-- ${group}: not built yet -->`);

  html = html.replace(/^([ \t]*)\{\{\s*content_for_layout\s*\}\}[ \t]*$/m, (_, pad) =>
    indent(renderGroup(readJson('templates', `${template}.json`), headTags, `templates/${template}.json`), pad));

  // Head: preloads first, then stylesheets, then scripts; each tag once
  const unique = [...new Set(headTags)];
  const order = (t) => (/rel="preload"/.test(t) ? 0 : t.startsWith('<link') ? 1 : 2);
  unique.sort((a, b) => order(a) - order(b));
  html = html.replace(/^([ \t]*)\{\{\s*content_for_header\s*\}\}[ \t]*$/m, (_, pad) => unique.map((t) => pad + t).join('\n'));

  const title = template === 'index' ? 'Home' : template.replace(/[-.]/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  return html.replace(/\{\{\s*page_title\s*\}\}/g, `${title}: FAIR (prototype)`);
}
