/*
  section-lip-reveal.js
  ---------------------
  <lip-reveal>: turns the scroll position inside the section into five eased progress values (0 to 1) for the CSS:
  --line1 / --line2 (headline lines slide in, staggered), --rise (product comes up), --badge (badge turns in),
  --side (right column slides in).
  Runs only on desktop (990px+) without reduced motion; otherwise the CSS shows the finished layout.
*/

const ease = (t) => 1 - Math.pow(1 - t, 3); // easeOutCubic
const range = (p, from, to) => ease(Math.min(1, Math.max(0, (p - from) / (to - from))));

class LipReveal extends HTMLElement {
  connectedCallback() {
    this.query = matchMedia('(min-width: 990px) and (prefers-reduced-motion: no-preference)');
    this.onScroll = () => {
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => { this.frame = null; this.update(); });
    };
    this.onQuery = () => this.toggle();
    this.query.addEventListener('change', this.onQuery);
    this.toggle();
  }

  disconnectedCallback() {
    this.query?.removeEventListener('change', this.onQuery);
    removeEventListener('scroll', this.onScroll);
    removeEventListener('resize', this.onScroll);
  }

  toggle() {
    const on = this.query.matches && document.documentElement.dataset.animations !== 'off';
    this.classList.toggle('is-animated', on);
    if (on) {
      addEventListener('scroll', this.onScroll, { passive: true });
      addEventListener('resize', this.onScroll);
      this.update();
    } else {
      removeEventListener('scroll', this.onScroll);
      removeEventListener('resize', this.onScroll);
    }
  }

  update() {
    const rect = this.getBoundingClientRect();
    // progress starts while the section scrolls in (top at 75% of the screen), not once it is pinned,
    // so the product has nearly risen by the time the stage fills the screen (no empty stage)
    const start = innerHeight * 0.75;
    const travel = rect.height - innerHeight;
    const p = travel > 0 ? Math.min(1, Math.max(0, (start - rect.top) / (start + travel))) : 1;
    this.style.setProperty('--line1', range(p, 0, 0.3).toFixed(4));
    this.style.setProperty('--line2', range(p, 0.05, 0.38).toFixed(4));
    this.style.setProperty('--rise', range(p, 0, 0.42).toFixed(4));
    this.style.setProperty('--badge', range(p, 0.45, 0.75).toFixed(4));
    this.style.setProperty('--side', range(p, 0.55, 0.85).toFixed(4));
  }
}

if (!customElements.get('lip-reveal')) customElements.define('lip-reveal', LipReveal);
