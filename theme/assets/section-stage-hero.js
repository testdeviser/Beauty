/*
  section-stage-hero.js
  ---------------------
  <stage-hero> custom element: center stage product + shade switcher.

  - Shade switcher is an ARIA tablist (automatic activation): click, arrow keys, Home, End.
  - Shade change: the new shade wipes in as a circle from the picked swatch (CSS animation
    "stage-wipe", centre passed in --wipe-x / --wipe-y), or crossfades with data-transition="fade"
    ("stage-fade"); the old one is hidden when it ends.
  - Pointer: sets --px / --py (-1 to 1) on the section with eased rAF updates; CSS tilts the
    product and drifts the word and shapes. Fine pointers only, and only when motion is allowed.
  - Autoplay (data-autoplay="seconds", 0 = off): the gold progress line fills over one shade; when its
    CSS animation ends, the next shade wipes in. Pause button (WCAG 2.2.2). The line, and so the timer,
    pauses while the copy or swatches are hovered, while focus is inside, while the browser tab is
    hidden and while the hero is off screen. Autoplay never moves focus.
  - Reduced motion / "Animations: off": instant change, no pointer effect, no autoplay.
  - Theme editor: shopify:block:select switches to the selected shade and pauses autoplay.
*/

import { motionAllowed } from './theme.js';

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

class StageHero extends HTMLElement {
  connectedCallback() {
    this.tabs = [...this.querySelectorAll('[role="tab"]')];
    this.slides = [...this.querySelectorAll('[data-slide]')];
    this.current = Math.max(0, this.tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
    this.counter = this.querySelector('[data-current]');
    const total = this.querySelector('[data-total]');
    if (total) total.textContent = String(this.slides.length).padStart(2, '0');

    this.onTabClick = (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) this.select(this.tabs.indexOf(tab));
    };
    this.onTabKey = (event) => this.handleKey(event);
    const tablist = this.querySelector('[role="tablist"]');
    tablist?.addEventListener('click', this.onTabClick);
    tablist?.addEventListener('keydown', this.onTabKey);

    this.setupPointer();
    this.setupAutoplay();

    this.onBlockSelect = (event) => {
      const index = this.slides.findIndex((slide) => slide.contains(event.target));
      if (index < 0) return;
      this.select(index, { focus: false });
      this.setPaused(true);
    };
    document.addEventListener('shopify:block:select', this.onBlockSelect);
  }

  disconnectedCallback() {
    document.removeEventListener('shopify:block:select', this.onBlockSelect);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.viewObserver?.disconnect();
    this.removeEventListener('pointermove', this.onPointerMove);
    this.removeEventListener('pointerleave', this.onPointerLeave);
    cancelAnimationFrame(this.frame);
  }

  handleKey(event) {
    const last = this.tabs.length - 1;
    const keys = {
      ArrowDown: this.current + 1,
      ArrowRight: this.current + 1,
      ArrowUp: this.current - 1,
      ArrowLeft: this.current - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    let index = keys[event.key];
    if (index > last) index = 0;
    if (index < 0) index = last;
    this.select(index);
  }

  select(index, { focus = true } = {}) {
    if (index === this.current || !this.slides[index]) return;
    this.finishTransition();

    const from = this.slides[this.current];
    const to = this.slides[index];
    const tab = this.tabs[index];

    this.tabs.forEach((item, i) => {
      const selected = i === index;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    if (focus) tab.focus();
    if (this.counter) this.counter.textContent = String(index + 1).padStart(2, '0');
    this.current = index;
    this.restartProgress();

    if (!motionAllowed()) {
      from.hidden = true;
      to.hidden = false;
      return;
    }

    // Circle grows from the centre of the picked swatch
    const box = this.getBoundingClientRect();
    const swatch = (tab.querySelector('.stage-hero__swatch') || tab).getBoundingClientRect();
    to.style.setProperty('--wipe-x', `${swatch.left + swatch.width / 2 - box.left}px`);
    to.style.setProperty('--wipe-y', `${swatch.top + swatch.height / 2 - box.top}px`);

    from.setAttribute('data-leaving', '');
    to.setAttribute('data-entering', '');
    to.hidden = false;
    this.transition = { from, to };

    this.onWipeEnd = (event) => {
      if (event.target === to && ['stage-wipe', 'stage-fade'].includes(event.animationName)) this.finishTransition();
    };
    to.addEventListener('animationend', this.onWipeEnd);
  }

  /** Ends a running shade change at once (also used when a new shade is picked mid-wipe). */
  finishTransition() {
    if (!this.transition) return;
    const { from, to } = this.transition;
    to.removeEventListener('animationend', this.onWipeEnd);
    from.hidden = true;
    from.removeAttribute('data-leaving');
    to.removeAttribute('data-entering');
    this.transition = null;
  }

  /* ---------- Autoplay ---------- */

  setupAutoplay() {
    this.pauseButton = this.querySelector('[data-pause]');
    this.progress = this.querySelector('[data-progress]');
    this.holds = new Set(); // reasons the timer is held: 'hover', 'focus', 'hidden', 'offscreen'
    this.userPaused = false;
    const seconds = Number(this.dataset.autoplay) || 0;
    this.autoplay = seconds > 0 && motionAllowed() && this.slides.length > 1;
    if (!this.autoplay) return;

    this.style.setProperty('--autoplay-duration', `${seconds}s`);
    this.pauseButton.hidden = false;
    this.pauseButton.addEventListener('click', () => this.setPaused(!this.userPaused));

    // The progress line's animation is the timer: when it ends, show the next shade.
    this.progress.addEventListener('animationend', (event) => {
      if (event.animationName !== 'stage-progress') return;
      this.select((this.current + 1) % this.slides.length, { focus: false });
    });

    // Hold while the interactive parts are hovered (not the whole hero: it fills the screen).
    this.querySelectorAll('.stage-hero__rail, .stage-hero__controls').forEach((area) => {
      area.addEventListener('pointerenter', () => this.hold('hover', true));
      area.addEventListener('pointerleave', () => this.hold('hover', false));
    });
    // The copy lives inside each slide, so listen on the hero and check the target.
    this.addEventListener('pointerover', (event) => {
      if (event.target.closest('.stage-hero__content')) this.hold('hover', true);
    });
    this.addEventListener('pointerout', (event) => {
      const from = event.target.closest('.stage-hero__content');
      if (from && !from.contains(event.relatedTarget)) this.hold('hover', false);
    });

    this.addEventListener('focusin', () => this.hold('focus', true));
    this.addEventListener('focusout', (event) => {
      if (!this.contains(event.relatedTarget)) this.hold('focus', false);
    });

    this.onVisibility = () => this.hold('hidden', document.hidden);
    document.addEventListener('visibilitychange', this.onVisibility);

    this.viewObserver = new IntersectionObserver(([entry]) => this.hold('offscreen', !entry.isIntersecting), {
      threshold: 0.25,
    });
    this.viewObserver.observe(this);

    this.toggleAttribute('data-playing', true);
  }

  hold(reason, on) {
    if (!this.autoplay) return;
    if (on) this.holds.add(reason);
    else this.holds.delete(reason);
    this.toggleAttribute('data-held', this.holds.size > 0);
  }

  setPaused(paused) {
    if (!this.autoplay) return;
    this.userPaused = paused;
    this.pauseButton.setAttribute('aria-pressed', String(paused));
    this.pauseButton.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    this.toggleAttribute('data-playing', !paused);
    if (!paused) this.restartProgress();
  }

  /** Starts the progress line (and so the timer) again from zero. */
  restartProgress() {
    if (!this.autoplay || this.userPaused) return;
    this.removeAttribute('data-playing');
    void this.progress.offsetWidth; // reflow so the animation restarts
    this.setAttribute('data-playing', '');
  }

  /* ---------- Pointer tilt / parallax ---------- */

  setupPointer() {
    this.target = { x: 0, y: 0 };
    this.value = { x: 0, y: 0 };

    this.onPointerMove = (event) => {
      if (!finePointer.matches || !motionAllowed()) return;
      const box = this.getBoundingClientRect();
      this.target.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      this.target.y = ((event.clientY - box.top) / box.height) * 2 - 1;
      this.startLoop();
    };
    this.onPointerLeave = () => {
      this.target.x = 0;
      this.target.y = 0;
      this.startLoop();
    };

    this.addEventListener('pointermove', this.onPointerMove);
    this.addEventListener('pointerleave', this.onPointerLeave);
  }

  startLoop() {
    if (this.frame) return;
    const step = () => {
      this.value.x += (this.target.x - this.value.x) * 0.08;
      this.value.y += (this.target.y - this.value.y) * 0.08;
      this.style.setProperty('--px', this.value.x.toFixed(4));
      this.style.setProperty('--py', this.value.y.toFixed(4));
      const settled =
        Math.abs(this.target.x - this.value.x) < 0.001 && Math.abs(this.target.y - this.value.y) < 0.001;
      this.frame = settled ? 0 : requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
}

if (!customElements.get('stage-hero')) customElements.define('stage-hero', StageHero);
