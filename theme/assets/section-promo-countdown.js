/*
  section-promo-countdown.js
  --------------------------
  <promo-countdown data-end="ISO date with offset">
    - Ticks days / hours / minutes / seconds every second; the digits of a number that changes get .is-rolling (CSS roll-in; the box stays put).
    - The visible numbers are aria-hidden; screen readers read one fixed sentence (the end date) instead.
    - At zero: hides the timer and shows [data-ended], or hides the whole section with data-hide-when-ended.
    - Stops ticking while the tab is hidden; catches up when it comes back.
    - [data-copy] copies the discount code and confirms in the button and a polite status line.
*/

const pad = (n) => String(n).padStart(2, '0');

class PromoCountdown extends HTMLElement {
  connectedCallback() {
    this.end = Date.parse(this.dataset.end);
    this.nums = Object.fromEntries([...this.querySelectorAll('[data-unit]')].map((el) => [el.dataset.unit, el]));
    this.querySelector('[data-copy]')?.addEventListener('click', () => this.copy());
    this.onVisibility = () => (document.hidden ? this.stop() : this.start());
    document.addEventListener('visibilitychange', this.onVisibility);
    if (Number.isNaN(this.end)) return;
    this.tick(true);
    this.start();
  }

  disconnectedCallback() {
    this.stop();
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  start() {
    if (this.timer || Number.isNaN(this.end)) return;
    this.tick(true);
    // line up with the start of the next second so the seconds change evenly
    this.timer = setTimeout(() => {
      this.tick();
      this.timer = setInterval(() => this.tick(), 1000);
    }, 1000 - (Date.now() % 1000));
  }

  stop() {
    clearTimeout(this.timer);
    clearInterval(this.timer);
    this.timer = null;
  }

  tick(silent = false) {
    const left = Math.max(0, this.end - Date.now());
    const s = Math.floor(left / 1000);
    const values = {
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    };
    Object.entries(values).forEach(([unit, value]) => {
      const el = this.nums[unit];
      if (!el) return;
      const text = pad(value);
      if (el.textContent === text) return;
      el.textContent = text;
      if (silent) return;
      el.classList.remove('is-rolling');
      void el.offsetWidth; // restart the roll
      el.classList.add('is-rolling');
    });
    if (left === 0) this.finish();
  }

  finish() {
    this.stop();
    if (this.hasAttribute('data-hide-when-ended')) {
      this.hidden = true;
      return;
    }
    this.querySelector('[data-timer]').hidden = true;
    this.querySelector('[data-ended]').hidden = false;
    this.classList.add('is-ended');
  }

  async copy() {
    const button = this.querySelector('[data-copy]');
    const label = this.querySelector('[data-copy-label]');
    const code = this.querySelector('[data-code]').textContent.trim();
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // clipboard blocked (http, old browser): select the code so it can be copied by hand
      const range = document.createRange();
      range.selectNodeContents(this.querySelector('[data-code]'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      label.textContent = 'Selected';
      this.say(`Code ${code} selected, ready to copy.`);
      this.resetCopy(label);
      return;
    }
    button.dataset.state = 'copied';
    label.textContent = 'Copied';
    this.say(`Code ${code} copied.`);
    this.resetCopy(label);
  }

  resetCopy(label) {
    const button = this.querySelector('[data-copy]');
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => {
      delete button.dataset.state;
      label.textContent = 'Copy';
    }, 2000);
  }

  say(message) {
    const status = this.querySelector('[data-status]');
    status.textContent = '';
    requestAnimationFrame(() => { status.textContent = message; });
  }
}

if (!customElements.get('promo-countdown')) customElements.define('promo-countdown', PromoCountdown);
