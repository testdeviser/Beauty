/*
  section-faq.js
  --------------
  <faq-section>: "Questions, answered" accordion.
    - Topic pills (aria-pressed) show only that topic's questions, renumber what is shown and announce the count.
      An open question that gets filtered out is closed.
    - One question open at a time. Opening / closing animates the height (Web Animations); the item keeps
      .is-opening / .is-closing while it runs so the CSS can lift the card and turn the icon.
    - Without JavaScript the <details> work as usual and every topic shows.
    - Reduced motion / animations off: instant open and close.
*/

const calm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';

const TIMING = { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };

class FaqSection extends HTMLElement {
  connectedCallback() {
    this.items = [...this.querySelectorAll('.faq__item')];
    this.filters = [...this.querySelectorAll('.faq__filter')];
    this.status = this.querySelector('[data-status]');

    this.items.forEach((item) => {
      item.querySelector('summary').addEventListener('click', (event) => {
        event.preventDefault();
        if (item.open && !item.classList.contains('is-closing')) this.close(item);
        else this.open(item);
      });
    });

    this.filters.forEach((button) => button.addEventListener('click', () => this.filter(button)));
  }

  open(item) {
    this.items.forEach((other) => {
      if (other !== item && other.open) this.close(other);
    });
    item.animation?.cancel();
    item.classList.remove('is-closing');
    const start = item.offsetHeight;
    item.open = true;
    if (calm()) return;
    const end = item.offsetHeight;
    item.classList.add('is-opening');
    item.style.overflow = 'hidden';
    item.animation = item.animate({ height: [`${start}px`, `${end}px`] }, TIMING);
    item.animation.onfinish = item.animation.oncancel = () => {
      item.classList.remove('is-opening');
      item.style.overflow = '';
      item.animation = null;
    };
  }

  close(item, instant = false) {
    item.animation?.cancel();
    item.classList.remove('is-opening');
    if (instant || calm()) {
      item.open = false;
      return;
    }
    const start = item.offsetHeight;
    const end = item.querySelector('summary').offsetHeight + 2;
    item.classList.add('is-closing');
    item.style.overflow = 'hidden';
    item.animation = item.animate({ height: [`${start}px`, `${end}px`] }, { ...TIMING, duration: 320 });
    item.animation.onfinish = () => {
      item.open = false;
      item.classList.remove('is-closing');
      item.style.overflow = '';
      item.animation = null;
    };
    item.animation.oncancel = () => {
      item.classList.remove('is-closing');
      item.style.overflow = '';
    };
  }

  filter(button) {
    const topic = button.dataset.topic;
    this.filters.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    let shown = 0;
    this.items.forEach((item) => {
      const visible = topic === 'all' || item.dataset.topic === topic;
      if (!visible && item.open) this.close(item, true);
      item.hidden = !visible;
      if (visible) {
        shown += 1;
        item.querySelector('[data-num]').textContent = String(shown).padStart(2, '0');
        if (!calm()) item.animate({ opacity: [0, 1], transform: ['translateY(0.5rem)', 'none'] }, { duration: 360, delay: shown * 40, easing: TIMING.easing, fill: 'backwards' });
      }
    });
    const label = button.firstChild.textContent.trim();
    if (this.status) this.status.textContent = `${shown} questions shown${topic === 'all' ? '' : ` about ${label}`}.`;
  }
}

customElements.define('faq-section', FaqSection);
