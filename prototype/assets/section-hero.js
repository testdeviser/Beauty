/*
  section-hero.js
  ---------------
  <split-hero data-autoplay="0|seconds">  Split-screen slideshow.

  - Without JavaScript: the first slide shows, the controls stay hidden.
  - Previous / next buttons; slides change with a CSS wipe (section-hero.css).
  - Autoplay (theme setting): pause button (WCAG 2.2.2), pauses while hovered, while focus is
    inside, and while the browser tab is hidden. Never autoplays with reduced motion or
    "Animations: off"; slides then change instantly.
  - Screen readers: manual changes are announced (aria-live="polite"); autoplay changes are silent.
    Inactive slides are hidden, so their links can't be reached.
  - Images of later slides start loading after the page has loaded, so the first slide (LCP) goes first.
  - Theme editor: selecting a slide block shows that slide and pauses.
  - Curved seam: bends toward the mouse (more of the half you point at is revealed) and toward a
    focused corner link. Eased with requestAnimationFrame, runs only while it is moving.
    Off with reduced motion, "Animations: off" and touch-only devices; the seam then stays still.
*/

// Seam curve in 0 - 1 units: start (top), two control points, end (bottom).
const SEAM = [[0.58, 0], [0.5, 0.38], [0.54, 0.62], [0.47, 1]];
const MAX_LEAN = 0.035; // the left image ends at 60%, the right starts at 45%: the curve stays between
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionAllowed = () =>
  !reducedMotion.matches && document.documentElement.dataset.animations !== 'off';

class SplitHero extends HTMLElement {
  connectedCallback() {
    this.slides = [...this.querySelectorAll('[data-slide]')];
    if (this.slides.length < 2) return;

    this.region = this.querySelector('[data-slides]');
    this.pauseButton = this.querySelector('[data-pause]');
    this.currentLabel = this.querySelector('[data-current]');
    this.index = Math.max(0, this.slides.findIndex((slide) => !slide.hidden));
    this.userPaused = false;
    this.holdCount = 0; // hover, focus and hidden tab each "hold" the autoplay

    this.abort = new AbortController();
    const { signal } = this.abort;

    this.querySelector('[data-prev]')?.addEventListener('click', () => this.step(-1), { signal });
    this.querySelector('[data-next]')?.addEventListener('click', () => this.step(1), { signal });
    this.pauseButton?.addEventListener('click', () => this.togglePause(), { signal });

    this.addEventListener('mouseenter', () => this.hold(true), { signal });
    this.addEventListener('mouseleave', () => this.hold(false), { signal });
    this.addEventListener('focusin', (event) => {
      if (!this.contains(event.relatedTarget)) this.hold(true);
    }, { signal });
    this.addEventListener('focusout', (event) => {
      if (!this.contains(event.relatedTarget)) this.hold(false);
    }, { signal });
    document.addEventListener('visibilitychange', () => this.hold(document.hidden), { signal });
    reducedMotion.addEventListener('change', () => this.setAutoplay(this.seconds), { signal });

    document.addEventListener('shopify:block:select', (event) => {
      const index = this.slides.findIndex((slide) => slide.contains(event.target));
      if (index < 0) return;
      this.userPaused = true;
      this.updatePlaying();
      this.show(index, { animate: false });
    }, { signal });

    // Start loading later slides once the first one (LCP) is done.
    const warm = () => this.querySelectorAll('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
    if (document.readyState === 'complete') warm();
    else window.addEventListener('load', warm, { once: true, signal });

    this.setupSeam(signal);
    this.setAttribute('data-ready', '');
    this.updateCounter();
    this.setAutoplay(Number(this.dataset.autoplay) || 0);
  }

  disconnectedCallback() {
    this.abort?.abort();
    window.clearTimeout(this.timer);
    cancelAnimationFrame(this.seamFrame);
  }

  /* ---------- Curved seam ---------- */

  setupSeam(signal) {
    this.seamClip = this.querySelector('[data-seam-clip]');
    this.seamLines = this.querySelectorAll('[data-seam-line]');
    this.seamSvg = this.querySelector('.split-hero__seam');
    this.seamLayers = this.querySelectorAll('.split-hero__seam, .split-hero__seam-halo');
    this.seamStars = [...this.querySelectorAll('[data-seam-star]')];
    if (!this.seamClip) return;
    this.seam = { lean: 0, y: 0.5, targetLean: 0, targetY: 0.5 };
    this.drawSeam();

    // Shine (glint + sparkles) once the line has drawn in, and again when the mouse comes in.
    window.setTimeout(() => this.shine(), 900);
    this.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || !finePointer.matches || !motionAllowed()) return;
      this.setAttribute('data-seam-hover', '');
      if (performance.now() - (this.lastShine || 0) > 5000) this.shine();
    }, { signal });

    this.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !finePointer.matches) return;
      const box = this.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      this.aimSeam((0.5 - x) * 0.08, y); // pointing left moves the seam right
    }, { signal });
    this.addEventListener('pointerleave', () => {
      this.removeAttribute('data-seam-hover');
      this.aimSeam(0, 0.5);
    }, { signal });

    // Keyboard: a focused corner link gets more room too.
    this.addEventListener('focusin', (event) => {
      const link = event.target.closest('.split-hero__link');
      if (link) this.aimSeam(link.matches('.split-hero__link--start') ? 0.05 : -0.05, 0.9);
    }, { signal });
    this.addEventListener('focusout', (event) => {
      if (event.target.closest('.split-hero__link')) this.aimSeam(0, 0.5);
    }, { signal });
  }

  aimSeam(lean, y) {
    if (!this.seam || !motionAllowed()) return;
    this.seam.targetLean = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, lean));
    this.seam.targetY = y;
    this.seamFrame ??= requestAnimationFrame(this.tickSeam);
  }

  tickSeam = () => {
    const s = this.seam;
    s.lean += (s.targetLean - s.lean) * 0.08;
    s.y += (s.targetY - s.y) * 0.08;
    this.drawSeam();
    const settled = Math.abs(s.targetLean - s.lean) < 0.0005 && Math.abs(s.targetY - s.y) < 0.002;
    this.seamFrame = settled ? null : requestAnimationFrame(this.tickSeam);
  };

  drawSeam() {
    const { lean, y } = this.seam;
    // Ends move half as far; the control point nearer the pointer moves most, so the curve bends there.
    const shift = [lean * 0.5, lean * (1.4 - y), lean * (0.4 + y), lean * 0.5];
    const points = SEAM.map(([px, py], i) => [px + shift[i], py]);
    const curve = (scale) => {
      const [a, b, c, d] = points.map(([px, py]) => `${+(px * scale).toFixed(4)} ${py * scale}`);
      return `M${a} C${b} ${c} ${d}`;
    };
    this.seamClip.setAttribute('d', `${curve(1)} L1 1 L1 0 Z`);
    this.seamLines.forEach((line) => line.setAttribute('d', curve(100)));

    // Sparkles sit on the curve; the pointer light sits on it at the pointer's height.
    const at = (t) => {
      const u = 1 - t;
      const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      return points.reduce(([x, yy], [px, py], i) => [x + w[i] * px, yy + w[i] * py], [0, 0]);
    };
    this.seamStars?.forEach((star) => {
      const [x, yy] = at(Number(star.dataset.seamStar));
      star.style.setProperty('--x', x.toFixed(4));
      star.style.setProperty('--y', yy.toFixed(4));
    });
    const [sx, sy] = at(Math.min(1, Math.max(0, y))); // y(t) is close to t for this curve
    this.style.setProperty('--spark-x', sx.toFixed(4));
    this.style.setProperty('--spark-y', sy.toFixed(4));
  }

  /** Glint down the line + sparkles. Finite (under 5 s), never loops. */
  shine() {
    if (!motionAllowed() || !this.seamSvg) return;
    this.lastShine = performance.now();
    this.removeAttribute('data-shine');
    void this.offsetWidth; // restart the CSS animations
    this.setAttribute('data-shine', '');
  }

  /** Redraws the seam line from the top (after a slide change). */
  replaySeam() {
    if (!this.seamLayers?.length) return;
    this.seamLayers.forEach((layer) => (layer.style.animation = 'none'));
    void this.offsetWidth; // restart the CSS animation
    this.seamLayers.forEach((layer) => layer.style.removeProperty('animation'));
  }

  /* ---------- Autoplay ---------- */

  /** Called by the theme editor preview or demo controls. 0 turns autoplay off. */
  setAutoplay(seconds) {
    this.seconds = seconds;
    this.autoplay = seconds > 0 && motionAllowed();
    this.style.setProperty('--slide-duration', `${seconds}s`);
    if (this.pauseButton) this.pauseButton.hidden = !this.autoplay;
    this.region.setAttribute('aria-live', this.autoplay ? 'off' : 'polite');
    this.updatePlaying();
  }

  hold(on) {
    this.holdCount = Math.max(0, this.holdCount + (on ? 1 : -1));
    this.updatePlaying();
  }

  togglePause() {
    this.userPaused = !this.userPaused;
    this.pauseButton.setAttribute('aria-pressed', String(this.userPaused));
    this.pauseButton.setAttribute('aria-label', this.userPaused ? 'Play slideshow' : 'Pause slideshow');
    if (!this.userPaused) this.restartProgress(); // resume with a full slide, in step with the bar
    this.updatePlaying();
  }

  /** Runs or stops the timer. The progress bar follows data-playing / data-paused. */
  updatePlaying() {
    const running = this.autoplay && !this.userPaused && this.holdCount === 0;
    this.toggleAttribute('data-playing', this.autoplay && !this.userPaused);
    this.toggleAttribute('data-paused', this.autoplay && this.userPaused === false && this.holdCount > 0);

    window.clearTimeout(this.timer);
    if (!running) {
      this.pausedAt ??= performance.now();
      return;
    }
    // Resume with whatever time was left on this slide.
    if (this.pausedAt && this.slideStart) this.slideStart += performance.now() - this.pausedAt;
    this.pausedAt = null;
    this.slideStart ??= performance.now();
    const remaining = Math.max(0, this.seconds * 1000 - (performance.now() - this.slideStart));
    this.timer = window.setTimeout(() => this.show(this.index + 1), remaining);
  }

  restartProgress() {
    this.slideStart = performance.now();
    this.pausedAt = this.holdCount > 0 || this.userPaused ? performance.now() : null;
    const bar = this.querySelector('.split-hero__progress > span');
    if (bar) {
      bar.style.animation = 'none';
      void bar.offsetWidth; // restart the CSS animation
      bar.style.removeProperty('animation');
    }
  }

  /* ---------- Slides ---------- */

  step(direction) {
    this.show(this.index + direction);
  }

  show(index, { animate = motionAllowed() } = {}) {
    const count = this.slides.length;
    const nextIndex = ((index % count) + count) % count;
    if (nextIndex === this.index) return;

    this.finishTransition();
    const previous = this.slides[this.index];
    const next = this.slides[nextIndex];
    this.index = nextIndex;

    next.hidden = false;
    if (animate) {
      next.setAttribute('data-entering', '');
      this.pending = { previous, next };
      const done = (event) => {
        if (event.target !== next) return; // ignore the image and link animations inside
        next.removeEventListener('animationend', done);
        this.finishTransition();
      };
      next.addEventListener('animationend', done);
      this.replaySeam();
      window.setTimeout(() => this.shine(), 700);
      this.fallback = window.setTimeout(() => this.finishTransition(), 1600); // in case animationend never fires
    } else {
      previous.hidden = true;
    }

    this.updateCounter();
    this.restartProgress();
    this.updatePlaying();
  }

  finishTransition() {
    window.clearTimeout(this.fallback);
    if (!this.pending) return;
    const { previous, next } = this.pending;
    this.pending = null;
    previous.hidden = true;
    next.removeAttribute('data-entering');
  }

  updateCounter() {
    if (this.currentLabel) this.currentLabel.textContent = String(this.index + 1).padStart(2, '0');
    this.slides.forEach((slide, i) => slide.setAttribute('aria-label', `${i + 1} of ${this.slides.length}`));
  }
}

if (!customElements.get('split-hero')) {
  customElements.define('split-hero', SplitHero);
}
