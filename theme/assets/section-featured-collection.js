/*
  section-featured-collection.js
  ------------------------------
  <featured-collection>: since 7 Dec 2026 a grid (no slider, no arrows: by request). The carousel code below
  (prev / next, progress, counter, drag) stays for the old layout and does nothing when the markup has no
  arrows and the track does not scroll.
    - Category tabs: a sliding pill ([.featured-collection__indicator]) follows the pressed tab; cards and the
      category spotlight tile swap with a short staggered fade.
  Old carousel notes:
    - Prev / next scroll by one card; disabled at the start / end.
    - Gold progress line follows the scroll position (thumb width = visible share of the track).
    - No autoplay. Works without JavaScript (the track scrolls by itself, arrows do nothing).
    - Counter "04 / 06" = last card fully in view / cards shown (filters change the total).
    - Filter chips ([data-filter]) hide cards whose data-category does not match, announce the count,
      and scroll back to the start.
    - Mouse drag scrolls the track (touch and trackpads already scroll natively); a drag never opens a card.
    - Shade swatches tint the tile, name the shade and point "Choose shade" at that variant.
    - Wishlist hearts toggle and persist in localStorage ("fair:wishlist").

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
    this.counter = this.querySelector("[data-counter-current]");
    this.counterTotal = this.querySelector("[data-counter-total]");
    this.status = this.querySelector("[data-filter-status]");
    this.querySelectorAll("[data-filter]").forEach((chip) => chip.addEventListener("click", () => this.filter(chip)));
    this.indicator = this.querySelector(".featured-collection__indicator");
    this.moveIndicator(false);
    document.fonts?.ready.then(() => this.moveIndicator(false));
    this.setUpDrag();
    this.setUpSwatches();
    this.setUpWishlist();
    this.resizeObserver = new ResizeObserver(() => { this.update(); this.moveIndicator(false); });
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

  get cards() {
    return [...this.track.querySelectorAll(":scope > li:not([hidden])")];
  }

  filter(chip) {
    const value = chip.dataset.filter;
    this.querySelectorAll("[data-filter]").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    let shown = 0;
    let order = 0;
    this.track.querySelectorAll(":scope > li").forEach((card) => {
      const match = value === "all" || card.dataset.category === value;
      card.hidden = !match;
      card.classList.remove("is-filtering-in");
      if (match) {
        if (card.classList.contains("product-card")) shown += 1;
        card.style.setProperty("--stagger", order++);
        card.classList.add("is-revealed");
        void card.offsetWidth; // restart the fade-in
        card.classList.add("is-filtering-in");
      }
    });
    this.track.scrollTo({ left: 0, behavior: "auto" });
    if (this.status) this.status.textContent = `Showing ${shown} ${chip.textContent.trim()} ${shown === 1 ? "product" : "products"}`;
    this.moveIndicator(true);
    requestAnimationFrame(() => this.update()); // once the shown cards have laid out
    this.update();
  }

  /** Slides the pill behind the pressed tab. animate=false places it without a transition (load, resize). */
  moveIndicator(animate) {
    const pressed = this.querySelector('[data-filter][aria-pressed="true"]');
    if (!this.indicator || !pressed) return;
    this.indicator.classList.toggle("is-instant", !animate);
    this.indicator.style.setProperty("--x", `${pressed.offsetLeft}px`);
    this.indicator.style.setProperty("--w", `${pressed.offsetWidth}px`);
    this.indicator.parentElement.classList.add("has-indicator");
  }

  setUpDrag() {
    let startX = 0;
    let startScroll = 0;
    let moved = false;
    let pointerId = null;
    this.track.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      if (event.target.closest("button, input, select")) return;
      if (this.track.scrollWidth <= this.track.clientWidth + 2) return; // grid layout: nothing to drag
      pointerId = event.pointerId;
      startX = event.clientX;
      startScroll = this.track.scrollLeft;
      moved = false;
    });
    this.track.addEventListener("pointermove", (event) => {
      if (event.pointerId !== pointerId) return;
      const delta = event.clientX - startX;
      if (!moved && Math.abs(delta) < 6) return;
      if (!moved) {
        moved = true;
        this.track.classList.add("is-dragging");
        this.track.setPointerCapture(pointerId);
      }
      this.track.scrollLeft = startScroll - delta;
    });
    const end = () => {
      if (pointerId === null) return;
      pointerId = null;
      if (!moved) return;
      // let snap settle on the nearest card once the drag ends
      const left = this.track.scrollLeft;
      this.track.classList.remove("is-dragging");
      this.track.scrollLeft = left;
      this.scrollToNearest();
    };
    this.track.addEventListener("pointerup", end);
    this.track.addEventListener("pointercancel", end);
    // a drag must not count as a click on the card link
    this.track.addEventListener("click", (event) => {
      if (moved) {
        event.preventDefault();
        event.stopPropagation();
        moved = false;
      }
    }, true);
    this.track.addEventListener("dragstart", (event) => event.preventDefault());
  }

  scrollToNearest() {
    const start = this.track.getBoundingClientRect().left + (parseFloat(getComputedStyle(this.track).scrollPaddingInlineStart) || 0);
    let best = null;
    for (const card of this.cards) {
      const offset = card.getBoundingClientRect().left - start;
      if (!best || Math.abs(offset) < Math.abs(best)) best = offset;
    }
    if (best) this.track.scrollBy({ left: best });
  }

  setUpSwatches() {
    this.querySelectorAll(".product-card__swatch").forEach((swatch) => {
      swatch.addEventListener("click", () => {
        const card = swatch.closest(".product-card");
        card.querySelectorAll(".product-card__swatch").forEach((s) => s.setAttribute("aria-pressed", String(s === swatch)));
        if (swatch.dataset.tone) card.style.setProperty("--card-tone", swatch.dataset.tone);
        const name = card.querySelector("[data-shade-name]");
        if (name) name.textContent = swatch.getAttribute("aria-label");
        const link = card.querySelector("[data-variant-link]");
        if (link && swatch.dataset.variant) {
          const url = new URL(link.getAttribute("href"), location.origin);
          url.searchParams.set("variant", swatch.dataset.variant);
          link.setAttribute("href", url.pathname + url.search);
        }
      });
    });
  }

  setUpWishlist() {
    const key = "fair:wishlist";
    const read = () => {
      try { return new Set(JSON.parse(localStorage.getItem(key) || "[]")); } catch { return new Set(); }
    };
    const saved = read();
    this.querySelectorAll("[data-wishlist]").forEach((heart) => {
      const handle = heart.dataset.wishlist;
      const name = heart.getAttribute("aria-label").replace(/^Save | to your wishlist$/g, "");
      const render = (on) => {
        heart.setAttribute("aria-pressed", String(on));
        heart.setAttribute("aria-label", on ? `Remove ${name} from your wishlist` : `Save ${name} to your wishlist`);
      };
      render(saved.has(handle));
      heart.addEventListener("click", () => {
        const list = read();
        const on = !list.has(handle);
        if (on) list.add(handle); else list.delete(handle);
        try { localStorage.setItem(key, JSON.stringify([...list])); } catch { /* private mode: keep it in the page only */ }
        render(on);
        heart.classList.remove("is-popping");
        void heart.offsetWidth;
        if (on) heart.classList.add("is-popping");
        announce(on ? `${name} saved to your wishlist.` : `${name} removed from your wishlist.`);
      });
    });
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
    if (this.counter) {
      // last card fully in view (so it reads 04 / 06 → 05 / 06 → 06 / 06); the last card once the end is reached
      const cards = this.cards;
      const end = this.track.getBoundingClientRect().right + 4;
      let index = -1;
      cards.forEach((card, i) => {
        if (card.getBoundingClientRect().right <= end) index = i;
      });
      if (scrollLeft >= max - 2) index = cards.length - 1;
      const pad = (n) => String(n).padStart(2, '0');
      this.counter.textContent = pad(Math.max(1, index + 1));
      if (this.counterTotal) this.counterTotal.textContent = pad(cards.length);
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
  button.textContent = 'Added to bag ✓';
  announce(`${name} added to your bag. ${itemCount} items in bag.`);
  setTimeout(() => {
    button.innerHTML = label;
    delete button.dataset.state;
  }, 2000);
});
