/*
  section-announcement-bar.js
  ---------------------------
  <announcement-bar data-autoplay="0|seconds">
  - Previous / next buttons show one message at a time.
  - Optional autoplay (theme setting, off by default). When on, a pause button is shown
    (WCAG 2.2.2), it pauses while hovered or focused, and it never runs with reduced motion
    or the "Animations: off" theme setting.
  - Screen readers hear manual changes (aria-live="polite"); autoplay changes are silent.
  - Without JavaScript the first message shows and the buttons stay hidden.
  - With motion on, messages roll (CSS in section-announcement-bar.css): this script sets --roll
    (1 next, -1 previous) and places the incoming message below / above before it slides in.
*/

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionAllowed = () =>
  !reducedMotion.matches && document.documentElement.dataset.animations !== 'off';

class AnnouncementBar extends HTMLElement {
  connectedCallback() {
    // Publish the bar height so a full-screen hero can subtract it (--announcement-bar-height).
    this.resizeObserver = new ResizeObserver(([entry]) => {
      const height = Math.round(entry.borderBoxSize?.[0]?.blockSize ?? this.offsetHeight);
      document.documentElement.style.setProperty('--announcement-bar-height', `${height}px`);
    });
    this.resizeObserver.observe(this);

    this.messages = [...this.querySelectorAll('[data-announcement]')];
    if (this.messages.length < 2) return;

    this.region = this.querySelector('[data-announcement-messages]');
    this.pauseButton = this.querySelector('[data-announcement-pause]');
    this.index = Math.max(0, this.messages.findIndex((message) => !message.hidden));
    this.userPaused = false;
    this.hoverPaused = false;

    this.abort = new AbortController();
    const { signal } = this.abort;

    this.querySelector('[data-announcement-prev]')?.addEventListener('click', () => this.step(-1), { signal });
    this.querySelector('[data-announcement-next]')?.addEventListener('click', () => this.step(1), { signal });
    this.pauseButton?.addEventListener('click', () => this.togglePause(), { signal });

    const pauseForHover = () => { this.hoverPaused = true; this.stop(); };
    const resumeAfterHover = (event) => {
      if (event.type === 'focusout' && this.contains(event.relatedTarget)) return;
      this.hoverPaused = false;
      this.start();
    };
    this.addEventListener('mouseenter', pauseForHover, { signal });
    this.addEventListener('focusin', pauseForHover, { signal });
    this.addEventListener('mouseleave', resumeAfterHover, { signal });
    this.addEventListener('focusout', resumeAfterHover, { signal });
    reducedMotion.addEventListener('change', () => this.setAutoplay(this.seconds), { signal });

    this.setAttribute('data-ready', '');
    this.setAutoplay(Number(this.dataset.autoplay) || 0);
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    document.documentElement.style.removeProperty('--announcement-bar-height');
    this.abort?.abort();
    this.stop();
  }

  /** Called by the theme editor preview or the prototype demo controls. 0 turns autoplay off. */
  setAutoplay(seconds) {
    this.seconds = seconds;
    this.dataset.autoplay = String(seconds);
    const enabled = seconds > 0 && motionAllowed();
    if (this.pauseButton) this.pauseButton.hidden = !enabled;
    this.region.setAttribute('aria-live', enabled ? 'off' : 'polite');
    this.stop();
    if (enabled) this.start();
  }

  start() {
    this.stop();
    if (!(this.seconds > 0) || !motionAllowed() || this.userPaused || this.hoverPaused) return;
    this.timer = window.setInterval(() => this.show(this.index + 1, 1), this.seconds * 1000);
  }

  stop() {
    window.clearInterval(this.timer);
    this.timer = undefined;
  }

  togglePause() {
    this.userPaused = !this.userPaused;
    this.pauseButton.setAttribute('aria-pressed', String(this.userPaused));
    this.pauseButton.setAttribute('aria-label', this.userPaused ? 'Play announcements' : 'Pause announcements');
    if (this.userPaused) this.stop();
    else this.start();
  }

  step(direction) {
    this.show(this.index + direction, direction);
    this.start(); // restart the timer so a manual change gets a full interval
  }

  show(index, direction = 1) {
    const count = this.messages.length;
    const nextIndex = ((index % count) + count) % count;
    if (nextIndex === this.index) return;
    this.index = nextIndex;
    this.style.setProperty('--roll', String(direction));

    const next = this.messages[nextIndex];
    if (motionAllowed()) {
      // Start the incoming message just below (or above, for "previous"), with no transition.
      next.style.transition = 'none';
      next.style.transform = `translateY(${direction * 70}%)`;
      void next.offsetWidth;
      next.style.removeProperty('transition');
      next.style.removeProperty('transform');
    }
    this.messages.forEach((message, i) => {
      message.hidden = i !== nextIndex;
    });
  }
}

if (!customElements.get('announcement-bar')) {
  customElements.define('announcement-bar', AnnouncementBar);
}
