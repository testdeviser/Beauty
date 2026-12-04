/*
  section-featured-collection.js
  ------------------------------
  <featured-collection>: native scroll-snap carousel.
    - Prev / next scroll by one card; disabled at the start / end.
    - Gold progress line follows the scroll position (thumb width = visible share of the track).
    - No autoplay. Works without JavaScript (the track scrolls by itself, arrows do nothing).

  Quick add (any [data-quick-add] button on the page, also in routine-steps):
    PROTOTYPE ONLY: there is no cart here, so it just bumps the header count.
    Liquid team: post the variant id to /cart/add.js (Ajax API), then dispatch
    document "cart:updated" with { detail: { itemCount } } from the real cart response and
    announce the result in the polite status region. Sold-out products render a disabled button.
*/

class FeaturedCollection extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('[data-track]');
    this.prev = this.querySelector('[data-prev]');
    this.next = this.querySelector('[data-next]');
    this.bar = this.querySelector('[data-progress]');
    if (!this.track) return;

    this.prev?.addEventListener('click', () => this.scrollByCard(-1));
    this.next?.addEventListener('click', () => this.scrollByCard(1));
    this.onScroll = () => {
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.update();
      });
    };
    this.track.addEventListener('scroll', this.onScroll, { passive: true });
    this.resizeObserver = new ResizeObserver(() => this.update());
    this.resizeObserver.observe(this.track);
    this.update();
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
  }

  scrollByCard(direction) {
    const card = this.track.querySelector('li');
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    const step = card ? card.getBoundingClientRect().width + gap : this.track.clientWidth;
    this.track.scrollBy({ left: direction * step });
  }

  update() {
    const { scrollLeft, scrollWidth, clientWidth } = this.track;
    const max = Math.max(0, scrollWidth - clientWidth);
    if (this.prev) this.prev.disabled = scrollLeft <= 2;
    if (this.next) this.next.disabled = scrollLeft >= max - 2;
    if (this.bar) {
      const share = scrollWidth ? clientWidth / scrollWidth : 1;
      const progress = max ? scrollLeft / max : 0;
      const railWidth = this.bar.parentElement.clientWidth;
      this.bar.style.setProperty('--thumb', `${share * 100}%`);
      this.bar.style.transform = `translateX(${progress * railWidth * (1 - share)}px)`;
    }
  }
}

if (!customElements.get('featured-collection')) customElements.define('featured-collection', FeaturedCollection);

/* ---------- Quick add (prototype stand-in for the Ajax cart) ---------- */

let statusRegion;

function announce(message) {
  if (!statusRegion) {
    statusRegion = document.createElement('p');
    statusRegion.className = 'visually-hidden';
    statusRegion.setAttribute('role', 'status');
    document.body.append(statusRegion);
  }
  statusRegion.textContent = '';
  requestAnimationFrame(() => {
    statusRegion.textContent = message;
  });
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-quick-add]');
  if (!button || button.dataset.state === 'added') return;

  const bubble = document.querySelector('[data-cart-count]');
  const itemCount = (parseInt(bubble?.textContent, 10) || 0) + 1;
  document.dispatchEvent(new CustomEvent('cart:updated', { detail: { itemCount } }));

  const label = button.innerHTML;
  const name = (button.getAttribute('aria-label') || '').replace(/^Add to bag:\s*/, '');
  button.dataset.state = 'added';
  button.textContent = 'Added';
  announce(`${name} added to your bag. ${itemCount} items in bag.`);
  setTimeout(() => {
    button.innerHTML = label;
    delete button.dataset.state;
  }, 2000);
});
