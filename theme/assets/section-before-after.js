/*
  section-before-after.js
  -----------------------
  <before-after>: before / after comparisons in a small carousel.
    - Each [data-compare] holds a transparent range input; its value sets --pos (the split), so drag, click and
      arrow keys work natively. aria-valuetext reads "x% before, y% after". A label fades when the line covers it.
    - The first time the section is 40% in view, the active split nudges left and right once as a hint
      (skipped with reduced motion / animations off, or once the shopper has touched the slider).
    - Prev / next / dots show one slide at a time (others hidden), reset the split to 50% and announce the slide.
    - [data-add]: prototype "Add to bag", bumps the header cart count via document "cart:updated".
*/

class BeforeAfter extends HTMLElement {
  connectedCallback() {
    this.slides = [...this.querySelectorAll('[data-slide]')];
    this.dots = [...this.querySelectorAll('[data-dot]')];
    this.index = 0;

    this.querySelectorAll('[data-compare]').forEach((compare) => {
      const range = compare.querySelector('[data-range]');
      range.addEventListener('input', () => {
        this.touched = true;
        this.set(compare, range.value);
      });
      range.addEventListener('pointerdown', () => compare.classList.add('is-dragging'));
      range.addEventListener('pointerup', () => compare.classList.remove('is-dragging'));
      range.addEventListener('pointercancel', () => compare.classList.remove('is-dragging'));
      this.set(compare, range.value);
    });

    this.querySelector('[data-prev]').addEventListener('click', () => this.go(this.index - 1));
    this.querySelector('[data-next]').addEventListener('click', () => this.go(this.index + 1));
    this.dots.forEach((dot) => dot.addEventListener('click', () => this.go(Number(dot.dataset.dot))));
    this.querySelectorAll('[data-add]').forEach((button) => button.addEventListener('click', () => this.add(button)));

    if (!this.calm) {
      this.observer = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        this.observer.disconnect();
        this.hint();
      }, { threshold: 0.4 });
      this.observer.observe(this.querySelector('[data-compare]'));
    }
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    cancelAnimationFrame(this.frame);
  }

  get calm() {
    return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';
  }

  set(compare, value) {
    const v = Math.round(Number(value));
    compare.style.setProperty('--pos', `${value}%`);
    compare.querySelector('[data-range]').setAttribute('aria-valuetext', `${v}% before, ${100 - v}% after`);
    compare.classList.toggle('hide-before', v < 18);
    compare.classList.toggle('hide-after', v > 82);
  }

  // 50 -> 32 -> 68 -> 50 over ~1.6 s, eased; stops if the shopper grabs the slider
  hint() {
    const compare = this.slides[this.index].querySelector('[data-compare]');
    const range = compare.querySelector('[data-range]');
    const keys = [50, 32, 68, 50];
    const leg = 520;
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    const start = performance.now();
    const step = (now) => {
      if (this.touched) return;
      const t = (now - start) / leg;
      const i = Math.min(Math.floor(t), keys.length - 2);
      const local = Math.min(1, t - i);
      const value = keys[i] + (keys[i + 1] - keys[i]) * ease(local);
      range.value = value;
      this.set(compare, value);
      if (t < keys.length - 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  go(index) {
    const count = this.slides.length;
    const next = (index + count) % count;
    if (next === this.index) return;
    cancelAnimationFrame(this.frame);
    const old = this.slides[this.index];
    old.hidden = true;
    old.classList.remove('is-active', 'is-entering');

    const slide = this.slides[next];
    const compare = slide.querySelector('[data-compare]');
    const range = compare.querySelector('[data-range]');
    range.value = 50;
    this.set(compare, 50);
    slide.hidden = false;
    slide.classList.add('is-active');
    slide.classList.remove('is-entering');
    void slide.offsetWidth; // restart the entrance
    slide.classList.add('is-entering');

    this.index = next;
    this.dots.forEach((dot, i) => (i === next ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
    this.querySelector('[data-current]').textContent = String(next + 1).padStart(2, '0');
    this.say(slide.getAttribute('aria-label'));
  }

  add(button) {
    const bubble = document.querySelector('[data-cart-count]');
    const itemCount = (parseInt(bubble?.textContent, 10) || 0) + 1;
    document.dispatchEvent(new CustomEvent('cart:updated', { detail: { itemCount } }));
    const label = button.querySelector('[data-add-label]');
    const original = label.textContent;
    button.dataset.state = 'added';
    label.textContent = 'Added to bag ✓';
    this.say(`${button.dataset.name} added to your bag. ${itemCount} items in bag.`);
    setTimeout(() => {
      delete button.dataset.state;
      label.textContent = original;
    }, 2000);
  }

  say(message) {
    const status = this.querySelector('[data-status]');
    status.textContent = '';
    requestAnimationFrame(() => { status.textContent = message; });
  }
}

if (!customElements.get('before-after')) customElements.define('before-after', BeforeAfter);
