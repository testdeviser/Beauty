/*
  section-customer-stories.js
  ---------------------------
  <customer-stories>: customer story spotlight (redesigned 8 Dec 2026).
    - Previous / next buttons (and Left / Right arrow keys inside the stage) switch the story. The new story gets .is-entering (CSS: photo wipe, product card rise, word-by-word quote,
      highlight paint, star pop); the old one gets .is-leaving for a short fade. Inactive stories are inert.
    - Quote words are wrapped once in <span class="story__word" style="--w: n"> (text inside <mark> too), and the
      mark's paint waits for its first word (--mark-delay).
    - Autoplay: the line between the counter numbers ([data-progress]) fills over data-interval seconds; its
      animationend moves on. It holds on hover / focus inside, when off screen or the tab is hidden; the pause
      button stops it (WCAG 2.2.2). (Picker tabs and the marquee were removed on 8 Dec by request.) Reduced motion / animations off: starts paused, no entrance animation.
    - Manual changes are announced in the status line.
*/

const calm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';

const pad = (n) => String(n).padStart(2, '0');

function wrapWords(el) {
  let n = 0;
  let markDelay = null;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.append(part);
            return;
          }
          const span = document.createElement('span');
          span.className = 'story__word';
          span.style.setProperty('--w', n);
          span.textContent = part;
          if (markDelay === null && child.parentElement.closest('mark')) markDelay = n;
          n += 1;
          frag.append(span);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(el);
  if (markDelay !== null) el.style.setProperty('--mark-delay', `${(markDelay * 0.035).toFixed(2)}s`);
}

class CustomerStories extends HTMLElement {
  connectedCallback() {
    this.stories = [...this.querySelectorAll('[data-story]')];
    this.progress = this.querySelector('[data-progress]');
    if (!this.stories.length) return;

    this.index = Math.max(0, this.stories.findIndex((s) => s.classList.contains('is-active')));
    this.current = this.querySelector('[data-current]');
    this.status = this.querySelector('[data-status]');
    this.mark = this.querySelector('.stories__mark');
    this.toggleButton = this.querySelector('[data-toggle]');
    this.style.setProperty('--interval', `${Number(this.dataset.interval) || 8}s`);

    this.querySelectorAll('[data-words]').forEach(wrapWords);

    this.progress?.addEventListener('animationend', () => {
      if (this.hasAttribute('data-playing')) this.go(this.index + 1);
    });
    this.querySelector('[data-stage]')?.addEventListener('keydown', (event) => this.onKey(event));
    this.querySelector('[data-prev]')?.addEventListener('click', () => this.go(this.index - 1, true));
    this.querySelector('[data-next]')?.addEventListener('click', () => this.go(this.index + 1, true));

    // Autoplay
    if (this.toggleButton) {
      this.toggleButton.hidden = false;
      this.toggleButton.addEventListener('click', () => this.setPaused(!this.hasAttribute('data-paused')));
    }
    this.setAttribute('data-playing', '');
    if (calm()) this.setPaused(true);

    const hold = () => this.updateHold();
    this.addEventListener('pointerenter', () => { this.hovering = true; hold(); });
    this.addEventListener('pointerleave', () => { this.hovering = false; hold(); });
    this.addEventListener('focusin', () => { this.focused = true; hold(); });
    this.addEventListener('focusout', (event) => {
      if (!this.contains(event.relatedTarget)) { this.focused = false; hold(); }
    });
    document.addEventListener('visibilitychange', hold);
    this.inView = false;
    this.observer = new IntersectionObserver((entries) => {
      this.inView = entries.some((entry) => entry.isIntersecting);
      hold();
    }, { threshold: 0.3 });
    this.observer.observe(this);
    hold();
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  updateHold() {
    const held = this.hovering || this.focused || !this.inView || document.hidden;
    this.toggleAttribute('data-held', Boolean(held));
  }

  setPaused(paused) {
    this.toggleAttribute('data-paused', paused);
    this.toggleButton?.setAttribute('aria-label', paused ? 'Play stories' : 'Pause stories');
  }

  onKey(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step || event.target.closest('input, textarea')) return;
    event.preventDefault();
    this.go(this.index + step, true);
  }

  go(target, manual = false) {
    const count = this.stories.length;
    const next = (target + count) % count;
    if (next === this.index) return;
    const prev = this.stories[this.index];
    const story = this.stories[next];
    const animate = !calm();

    prev.classList.remove('is-active', 'is-entering');
    prev.inert = true;
    if (animate) {
      prev.classList.add('is-leaving');
      setTimeout(() => prev.classList.remove('is-leaving'), 450);
    }

    story.classList.remove('is-leaving');
    story.inert = false;
    story.classList.add('is-active');
    if (animate) {
      story.classList.remove('is-entering');
      void story.offsetWidth;
      story.classList.add('is-entering');
      this.mark?.classList.remove('is-swinging');
      void this.mark?.offsetWidth;
      this.mark?.classList.add('is-swinging');
    }

    // restart the progress line
    const bar = this.progress;
    if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }

    this.index = next;
    if (this.current) this.current.textContent = pad(next + 1);
    if (manual && this.status) {
      const name = story.querySelector('.story__name')?.textContent.trim();
      this.status.textContent = `Story ${next + 1} of ${count}${name ? `: ${name}` : ''}`;
    }
  }
}

customElements.define('customer-stories', CustomerStories);
