/*
  section-customer-stories.js
  ---------------------------
  <customer-stories>: a strip of tiles; the active one (.is-active) opens into a quote card. The track is centred
  on it by CSS from --index, so this script only sets the index and the states around it.
    - Prev / next wrap around; clicking a tile opens it. Swipe left / right on touch.
    - Autoplay: the progress line in the open card is a CSS animation; when it ends, the next story opens.
      It runs only while the section is on screen, the tab is visible, and nothing is hovered or focused inside.
      The pause button stops it for good (WCAG 2.2.2). Reduced motion / animations off: starts paused.
    - A polite status line announces stories the user opens (not autoplay).
*/

class CustomerStories extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('[data-track]');
    if (!this.track) return;
    this.items = [...this.querySelectorAll('[data-story]')];
    this.current = this.querySelector('[data-current]');
    this.status = this.querySelector('[data-status]');
    this.toggle = this.querySelector('[data-toggle]');
    this.index = Math.max(0, this.items.findIndex((item) => item.classList.contains('is-active')));

    const seconds = Number(this.dataset.interval) || 0;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      || document.documentElement.dataset.animations === 'off';
    this.autoplay = seconds > 0;
    this.userPaused = calm; // reduced motion: autoplay is offered, but off until the user presses play
    this.inView = false;
    this.hovered = false;
    this.focused = false;
    if (this.autoplay) {
      this.style.setProperty('--interval', `${seconds}s`);
      this.classList.add('is-autoplay');
    }

    this.querySelector('[data-prev]')?.addEventListener('click', () => this.go(this.index - 1, true));
    this.querySelector('[data-next]')?.addEventListener('click', () => this.go(this.index + 1, true));
    this.track.addEventListener('click', (event) => {
      const open = event.target.closest('[data-go]');
      if (open) this.go(Number(open.dataset.go), true);
    });
    this.toggle?.addEventListener('click', () => {
      this.userPaused = !this.userPaused;
      this.update();
    });

    // Autoplay: the progress animation is the timer
    this.track.addEventListener('animationend', (event) => {
      if (event.target.matches?.('[data-progress]') && this.playing) this.go(this.index + 1);
    });

    const viewport = this.querySelector('[data-viewport]');
    viewport.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { this.hovered = true; this.update(); } });
    viewport.addEventListener('pointerleave', () => { this.hovered = false; this.update(); });
    this.addEventListener('focusin', (e) => { this.focused = !e.target.closest('[data-toggle]'); this.update(); });
    this.addEventListener('focusout', (e) => { if (!this.contains(e.relatedTarget)) { this.focused = false; this.update(); } });
    document.addEventListener('visibilitychange', () => this.update());

    // Swipe on touch screens
    viewport.addEventListener('pointerdown', (e) => { this.startX = e.clientX; this.startY = e.clientY; });
    viewport.addEventListener('pointerup', (e) => {
      if (this.startX == null) return;
      const dx = e.clientX - this.startX;
      const dy = e.clientY - this.startY;
      this.startX = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) this.go(this.index + (dx < 0 ? 1 : -1), true);
    });

    this.observer = new IntersectionObserver((entries) => {
      this.inView = entries.some((entry) => entry.isIntersecting);
      this.update();
    }, { threshold: 0.35 });
    this.observer.observe(this.track);

    this.go(this.index);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  get playing() {
    return this.autoplay && !this.userPaused && this.inView && !this.hovered && !this.focused && !document.hidden;
  }

  go(index, announce = false) {
    const count = this.items.length;
    this.index = ((index % count) + count) % count;
    this.track.style.setProperty('--index', this.index);
    this.items.forEach((item, i) => {
      const active = i === this.index;
      item.classList.toggle('is-active', active);
      item.querySelector('.story__panel')?.toggleAttribute('inert', !active);
      const open = item.querySelector('[data-go]');
      if (open) open.tabIndex = active ? -1 : 0;
    });
    if (this.current) this.current.textContent = String(this.index + 1).padStart(2, '0');
    if (announce && this.status) {
      const name = this.items[this.index].querySelector('.story__name')?.textContent.trim();
      this.status.textContent = `Story ${this.index + 1} of ${count}${name ? `: ${name}` : ''}`;
    }
    this.update();
  }

  update() {
    this.classList.toggle('is-playing', this.playing);
    this.classList.toggle('is-paused-by-user', this.userPaused);
    if (this.toggle) this.toggle.setAttribute('aria-label', this.userPaused ? 'Play stories' : 'Pause stories');
  }
}

if (!customElements.get('customer-stories')) customElements.define('customer-stories', CustomerStories);
