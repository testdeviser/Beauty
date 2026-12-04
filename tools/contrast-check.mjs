#!/usr/bin/env node
/*
  Contrast checker for the color schemes in prototype/assets/tokens.css.
  Usage: node tools/contrast-check.mjs
  Exits with code 1 if any pair fails, so it can run in CI.

  Thresholds (WCAG 2.x, as used in the Theme Store requirements):
    4.5:1  body text, muted text, button labels
    3:1    accent (large text, icons, links styled as large), input borders, non-text UI
*/
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, '..', 'prototype', 'assets', 'tokens.css'), 'utf8');

const schemes = [];
const blockPattern = /\.color-scheme-(\d+)\s*\{([^}]*)\}/g;
let match;
while ((match = blockPattern.exec(css))) {
  const vars = {};
  for (const [, name, value] of match[2].matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    vars[name] = value.trim();
  }
  schemes.push({ id: match[1], vars });
}

function toRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}

function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const checks = [
  ['foreground', 'background', 4.5, 'Body text'],
  ['foreground-muted', 'background', 4.5, 'Muted text'],
  ['foreground', 'surface', 4.5, 'Text on surface'],
  ['foreground-faint', 'background', 3, 'Faint text (large text only)'],
  ['accent', 'background', 3, 'Accent (large text, icons)'],
  ['button-text', 'button', 4.5, 'Primary button label'],
  ['button', 'background', 3, 'Primary button vs page'],
  ['secondary-button-text', 'background', 4.5, 'Secondary button label'],
  ['border', 'background', 3, 'Input border'],
];

let failures = 0;
for (const { id, vars } of schemes) {
  console.log(`\nColor scheme ${id}`);
  for (const [fg, bg, min, label] of checks) {
    const a = vars[`color-${fg}`];
    const b = vars[`color-${bg}`];
    if (!a || !b || !a.startsWith('#') || !b.startsWith('#')) continue;
    const value = ratio(a, b);
    const pass = value >= min;
    if (!pass) failures += 1;
    console.log(`  ${pass ? 'PASS' : 'FAIL'}  ${value.toFixed(2).padStart(5)}:1  (min ${min})  ${label}  ${a} on ${b}`);
  }
}

console.log(failures ? `\n${failures} contrast failure(s).` : '\nAll color schemes pass.');
process.exit(failures ? 1 : 0);
