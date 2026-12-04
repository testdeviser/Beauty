/*
  section-statement.js
  --------------------
  <scroll-statement class="statement">
  Wraps each word of the statement in a span, then lights words up in reading order as the
  pinned section scrolls. Inline images and icons ([data-statement-inline]) light up in turn.

  - Motion level 2 (no GSAP): one passive scroll listener, work batched with requestAnimationFrame.
  - Does nothing with reduced motion or "Animations: off": the text stays full color.
  - Screen readers read the same text: the spans add no roles or labels.
  - Theme editor: re-runs when the section is re-rendered (custom element reconnects).

  Optional film ([data-statement-film], section has data-film):
  - Words light up over the first half of the pinned scroll. Then the film rises from the bottom as an
    arch-topped card below the text and grows to cover the whole screen (clip-path inset + translate,
    driven by scroll). The text drifts up and fades as the film takes over.
  - The video is muted, plays only while the film is on screen and not paused by the user, and has a
    pause button that always sits inside the visible part of the film (WCAG 2.2.2).
  - Reduced motion / "Animations: off": no scroll effect, no autoplay; the film sits below the text
    and the button plays it.
*/

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value) => Math.min(1, Math.max(0, value));
const lerp = (from, to, t) => from + (to - from) * t;
const ease = (t) => 1 - Math.pow(1 - t, 3); // ease-out cubic
const motionAllowed = () =>
  !reducedMotion.matches && document.documentElement.dataset.animations !== 'off';

class ScrollStatement extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('.statement__track');
    this.text = this.querySelector('.statement__text');
    if (!this.track || !this.text) return;

    this.abort = new AbortController();
    const { signal } = this.abort;
    reducedMotion.addEventListener('change', () => this.sync(), { signal });
    window.addEventListener('scroll', this.onScroll, { passive: true, signal });
    window.addEventListener('resize', this.onScroll, { passive: true, signal });

    this.setupFilm(signal);
    this.sync();
  }

  disconnectedCallback() {
    this.abort?.abort();
  }

  /** Turn the effect on or off to match the current motion preference. */
  sync() {
    if (!motionAllowed()) {
      this.removeAttribute('data-ready');
      this.resetFilm();
      return;
    }
    if (!this.units) {
      this.wrapWords();
      this.units = [...this.text.querySelectorAll('.statement__word, [data-statement-inline]')];
    }
    this.setAttribute('data-ready', '');
    this.update();
  }

  wrapWords() {
    const walker = document.createTreeWalker(this.text, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => (node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      const fragment = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          fragment.append(part);
        } else {
          const span = document.createElement('span');
          span.className = 'statement__word';
          span.textContent = part;
          fragment.append(span);
        }
      });
      node.replaceWith(fragment);
    });
  }

  onScroll = () => {
    if (this.frame || !this.hasAttribute('data-ready')) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      this.update();
    });
  };

  update() {
    if (!this.units?.length) return;
    const rect = this.track.getBoundingClientRect();
    const viewport = window.innerHeight;
    // 0 when the section top reaches 40% down the screen, 1 a little before the stage unpins.
    const start = viewport * 0.4;
    const distance = Math.max(1, rect.height - viewport * 0.75);
    const progress = Math.min(1, Math.max(0, (start - rect.top) / distance));
    // With a film, the words light up quickly over the first quarter of the scroll (about 0.7 screens on a
    // 350vh track), then the film rises over the rest at its own, unchanged pace.
    const wordProgress = this.film ? clamp(progress / 0.25) : progress;
    const lit = Math.round(wordProgress * this.units.length);

    this.units.forEach((unit, index) => unit.classList.toggle('is-lit', index < lit));
    if (this.film) this.updateFilm(clamp((progress - 0.3) / 0.59));
  }

  /* ---------- Film ---------- */

  setupFilm(signal) {
    this.film = this.querySelector('[data-statement-film]');
    if (!this.film) return;
    this.video = this.film.querySelector('video');
    this.toggle = this.film.querySelector('[data-film-toggle]');
    this.stageContent = [...this.querySelectorAll('.statement__text, .statement__card')];
    this.userPaused = !motionAllowed(); // without motion the film waits for the user to press play
    this.syncToggle();

    this.toggle?.addEventListener(
      'click',
      () => {
        this.userPaused = !this.userPaused;
        this.syncToggle();
        this.syncPlayback();
      },
      { signal }
    );

    // Only play while the section is actually on screen
    this.filmObserver = new IntersectionObserver(([entry]) => {
      this.filmOnScreen = entry.isIntersecting;
      this.syncPlayback();
    });
    this.filmObserver.observe(this.film);
    signal.addEventListener('abort', () => this.filmObserver.disconnect());
  }

  /** p: 0 = film hidden below the screen, 1 = film covers the whole screen. */
  updateFilm(p) {
    const rise = ease(clamp(p / 0.35));
    const grow = ease(clamp((p - 0.3) / 0.7));
    // Card: 32% wide, lower part of the screen; ends at full screen (insets in %)
    const side = lerp(34, 0, grow);
    const top = lerp(60, 0, grow);
    const bottom = lerp(10, 0, grow);
    const radiusTop = lerp(999, 0, grow); // arch top, like the rest of the theme
    const radiusBottom = lerp(24, 0, grow);
    const lift = (1 - rise) * 70; // vh below its resting place

    const style = this.film.style;
    style.setProperty('--film-side', `${side}%`);
    style.setProperty('--film-top', `${top}%`);
    style.setProperty('--film-bottom', `${bottom}%`);
    style.clipPath = `inset(${top}% ${side}% ${bottom}% ${side}% round ${radiusTop}px ${radiusTop}px ${radiusBottom}px ${radiusBottom}px)`;
    style.transform = `translateY(${lift}vh)`;
    this.video.style.transform = `scale(${lerp(1.18, 1, grow)})`;
    this.film.toggleAttribute('data-full', grow > 0.97);

    // Text drifts up and fades as the film takes over
    const fade = clamp(grow * 1.6);
    this.stageContent.forEach((el) => {
      el.style.opacity = String(1 - fade);
      el.style.transform = `translateY(${-rise * 14 - grow * 8}vh)`;
    });

    this.filmVisible = rise > 0.01;
    this.syncPlayback();
  }

  resetFilm() {
    if (!this.film) return;
    ['clipPath', 'transform'].forEach((prop) => (this.film.style[prop] = ''));
    this.video.style.transform = '';
    this.stageContent?.forEach((el) => {
      el.style.opacity = '';
      el.style.transform = '';
    });
    this.filmVisible = true;
    this.syncPlayback();
  }

  syncToggle() {
    if (!this.toggle) return;
    this.toggle.setAttribute('aria-pressed', String(this.userPaused));
    this.toggle.setAttribute('aria-label', this.userPaused ? 'Play video' : 'Pause video');
  }

  syncPlayback() {
    if (!this.video) return;
    const shouldPlay = this.filmOnScreen && this.filmVisible && !this.userPaused;
    if (shouldPlay && this.video.paused) {
      this.video.play().catch(() => {
        this.userPaused = true;
        this.syncToggle();
      });
    } else if (!shouldPlay && !this.video.paused) {
      this.video.pause();
    }
  }
}

if (!customElements.get('scroll-statement')) {
  customElements.define('scroll-statement', ScrollStatement);
}
