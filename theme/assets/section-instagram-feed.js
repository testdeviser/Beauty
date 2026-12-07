/*
  section-instagram-feed.js
  -------------------------
  <insta-feed>: the "Join the ritual" card slider.
    - [data-prev] / [data-next] scroll one card (card width + gap); past the last card it wraps to the first and back.
    - Mouse drag scrolls the row (touch and trackpads use native scrolling + scroll-snap). A drag never opens a link.
    - [data-tilt] cards lean up to 5deg towards the pointer (not with reduced motion / animations off).
    - No autoplay: the pause button was removed at the user's request (7 Dec 2026), and content that moves on its
      own for more than 5 s must have one (WCAG 2.2.2). Bring both back together if autoplay is wanted.
*/

class InstaFeed extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('[data-track]');
    this.querySelector('[data-prev]').addEventListener('click', () => this.step(-1));
    this.querySelector('[data-next]').addEventListener('click', () => this.step(1));
    this.setupDrag();
    this.setupTilt();
  }

  get calm() {
    return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';
  }

  get stepSize() {
    const card = this.track.querySelector('[data-slide]');
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    return card ? card.getBoundingClientRect().width + gap : this.track.clientWidth;
  }

  step(direction) {
    const max = this.track.scrollWidth - this.track.clientWidth;
    const left = this.track.scrollLeft;
    const behavior = this.calm ? 'auto' : 'smooth';
    if (direction > 0 && left >= max - 4) {
      this.track.scrollTo({ left: 0, behavior });
    } else if (direction < 0 && left <= 4) {
      this.track.scrollTo({ left: max, behavior });
    } else {
      this.track.scrollBy({ left: direction * this.stepSize, behavior });
    }
  }

  setupDrag() {
    let startX = 0;
    let startLeft = 0;
    let moved = false;
    this.track.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      startX = event.clientX;
      startLeft = this.track.scrollLeft;
      moved = false;
      this.pointerId = event.pointerId;
    });
    this.track.addEventListener('pointermove', (event) => {
      if (this.pointerId !== event.pointerId) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) {
        moved = true;
        this.dragging = true;
        this.track.setPointerCapture(event.pointerId);
        this.track.classList.add('is-dragging');
      }
      this.track.scrollLeft = startLeft - dx;
    });
    const end = () => {
      if (this.pointerId == null) return;
      this.pointerId = null;
      if (!moved) return;
      this.track.classList.remove('is-dragging'); // snap takes over again and settles on a card
      this.dragging = false;
    };
    this.track.addEventListener('pointerup', end);
    this.track.addEventListener('pointercancel', end);
    // a drag that ends over a link must not open it
    this.track.addEventListener('click', (event) => {
      if (moved) { event.preventDefault(); moved = false; }
    }, true);
  }

  setupTilt() {
    this.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        if (this.calm || event.pointerType !== 'mouse' || this.dragging) return;
        const r = card.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width - 0.5;
        const y = (event.clientY - r.top) / r.height - 0.5;
        card.classList.add('is-tilting');
        card.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }
}

if (!customElements.get('insta-feed')) customElements.define('insta-feed', InstaFeed);
