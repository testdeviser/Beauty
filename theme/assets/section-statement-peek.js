/*
  section-statement-peek.js
  -------------------------
  Hover peeks for the statement section (desktop, 8 Dec 2026).
  - Each [data-peek="key"] phrase (or the texture pill) opens the matching [data-peek-card="key"] when the
    pointer enters it, or when a link inside the statement gets keyboard focus.
  - The card is placed over the word (above it, or below when there is no room) and then follows the pointer
    along the line; its tilt follows the pointer speed and eases back to 0.
  - Nothing opens while the film covers the text (the text's inline opacity drops below 0.6); scrolling closes
    an open card (the text moves under it).
  - Fine pointers only (mouse / trackpad); touch screens keep the plain highlighted words.
  - Reduced motion / animations off: the card opens in place with a fade (CSS), no follow or tilt.
*/

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const calm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';

function setup(section) {
  const stage = section.querySelector('.statement__stage');
  const text = section.querySelector('.statement__text');
  const cards = new Map([...section.querySelectorAll('[data-peek-card]')].map((c) => [c.dataset.peekCard, c]));
  if (!stage || !text || !cards.size) return;

  let active = null; // { trigger, card }
  let lastX = 0;
  let tilt = 0;
  let frame = null;
  let closeTimer = null;

  const textVisible = () => {
    const o = parseFloat(text.style.opacity);
    return Number.isNaN(o) || o > 0.6;
  };

  const place = (card, x, wordRect) => {
    const s = stage.getBoundingClientRect();
    const cardH = card.offsetHeight || 320;
    const roomAbove = wordRect.top - Math.max(s.top, 0);
    const below = roomAbove < cardH + 24;
    card.classList.toggle('is-below', below);
    const half = (card.offsetWidth || 240) / 2 + 16;
    const px = Math.min(Math.max(x - s.left, half), s.width - half);
    const py = below ? wordRect.bottom - s.top + 14 : wordRect.top - s.top - 14;
    card.style.setProperty('--peek-x', `${px}px`);
    card.style.setProperty('--peek-y', `${py}px`);
  };

  const open = (trigger, x) => {
    const card = cards.get(trigger.dataset.peek);
    if (!card || !textVisible()) return;
    clearTimeout(closeTimer);
    if (active && active.card !== card) close(true);
    active = { trigger, card };
    trigger.classList.add('is-peeking');
    const rects = [...trigger.getClientRects()];
    const rect = rects.find((r) => x >= r.left && x <= r.right) || rects[0] || trigger.getBoundingClientRect();
    card.classList.remove('is-following');
    place(card, x ?? rect.left + rect.width / 2, rect);
    lastX = x ?? 0;
    tilt = 0;
    card.style.setProperty('--peek-tilt', '0deg');
    requestAnimationFrame(() => card.classList.add('is-open'));
  };

  const close = (now = false) => {
    if (!active) return;
    const { trigger, card } = active;
    const finish = () => {
      card.classList.remove('is-open', 'is-following');
      trigger.classList.remove('is-peeking');
      if (active && active.card === card) active = null;
    };
    if (now) finish();
    else closeTimer = setTimeout(finish, 60);
  };

  const follow = (event) => {
    if (!active || calm()) return;
    const { trigger, card } = active;
    const rects = [...trigger.getClientRects()];
    const rect = rects.find((r) => event.clientY >= r.top - 4 && event.clientY <= r.bottom + 4) || rects[0];
    if (!rect) return;
    const dx = event.clientX - lastX;
    lastX = event.clientX;
    tilt = Math.max(-8, Math.min(8, tilt * 0.6 + dx * 0.45));
    card.classList.add('is-following');
    place(card, event.clientX, rect);
    card.style.setProperty('--peek-tilt', `${tilt.toFixed(2)}deg`);
    cancelAnimationFrame(frame);
    // ease the tilt back to upright when the pointer rests
    const settle = () => {
      tilt *= 0.82;
      card.style.setProperty('--peek-tilt', `${tilt.toFixed(2)}deg`);
      if (Math.abs(tilt) > 0.05) frame = requestAnimationFrame(settle);
    };
    frame = requestAnimationFrame(settle);
  };

  section.querySelectorAll('[data-peek]').forEach((trigger) => {
    trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' || finePointer.matches) open(trigger, event.clientX);
    });
    trigger.addEventListener('pointermove', follow);
    trigger.addEventListener('pointerleave', () => close());
    if (trigger.matches('a')) {
      trigger.addEventListener('focus', () => { if (trigger.matches(':focus-visible')) open(trigger); });
      trigger.addEventListener('blur', () => close(true));
    }
  });

  // the statement drifts and fades while the page scrolls: close the card rather than leave it behind
  addEventListener('scroll', () => { if (active) close(true); }, { passive: true });
}

document.querySelectorAll('scroll-statement, .statement').forEach((section) => {
  if (!section.dataset.peekReady) {
    section.dataset.peekReady = '';
    setup(section);
  }
});
