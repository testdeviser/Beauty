/*
  section-header.js
  -----------------
  <header-component data-sticky="none|always|on-scroll-up" [data-transparent]>

  Everything that opens in the header is a native <details data-popover="..."> element, so the
  menu panels, search and country/language selectors all work without JavaScript.
  This script only adds:
    - one open panel at a time
    - Escape closes the open panel and returns focus to its summary
    - click outside, or tabbing out of a panel, closes it
    - search: focus moves to the input when the panel opens; the close button works
    - transparent mode: data-scrolled once the page scrolls, so the bar turns solid
    - sticky "on scroll up": hides when scrolling down, shows when scrolling up.
      Never hides with reduced motion / animations off, while a panel is open,
      or while keyboard focus is inside the header.
    - --header-bottom on <html>: bottom edge of the header bar in the viewport
    - theme editor: selecting a block inside a panel opens that panel
    - logo reveal (optional, data-logo-reveal): the logo stays hidden while the first section of <main> is
      on screen, then settles into the header (data-logo-visible; letters drop in via CSS). When it first
      arrives the header stays shown briefly, even while scrolling down, so the moment is seen.
    - cart count: listens for document "cart:updated" ({ detail: { itemCount } }), updates the
      bubble and the screen reader label, and makes the bubble pop (CSS, motion on only).
      The cart drawer / AJAX cart code dispatches this event later.

  DESKTOP ONLY for now.
*/

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionAllowed = () =>
  !reducedMotion.matches && document.documentElement.dataset.animations !== 'off';

const POPOVER = 'details[data-popover]';

class HeaderComponent extends HTMLElement {
  connectedCallback() {
    this.abort = new AbortController();
    const { signal } = this.abort;

    this.addEventListener('toggle', this.onToggle, { capture: true, signal }); // toggle does not bubble
    this.addEventListener('keydown', this.onKeydown, { signal });
    this.addEventListener('focusout', this.onFocusout, { signal });
    this.addEventListener('focusin', () => this.show(), { signal });
    this.addEventListener('click', this.onClick, { signal });
    document.addEventListener('click', this.onDocumentClick, { signal });
    document.addEventListener('shopify:block:select', this.onBlockSelect, { signal });
    document.addEventListener('shopify:block:deselect', this.onBlockDeselect, { signal });
    window.addEventListener('scroll', this.onScroll, { passive: true, signal });
    window.addEventListener('resize', this.updateHeaderBottom, { passive: true, signal });
    document.addEventListener('cart:updated', this.onCartUpdated, { signal });

    this.lastScrollY = window.scrollY;
    this.setupLogoReveal();
    this.setSticky(this.dataset.sticky || 'none');
    this.updateScrolled();
    this.updateHeaderBottom();
  }

  disconnectedCallback() {
    this.abort?.abort();
    this.logoObserver?.disconnect();
    document.documentElement.style.removeProperty('--header-bottom');
  }

  /* ---------- Panels ---------- */

  get openPopovers() {
    return [...this.querySelectorAll(`${POPOVER}[open]`)];
  }

  close(details, { focus = false } = {}) {
    details.open = false;
    if (focus) details.querySelector(':scope > summary')?.focus();
  }

  onToggle = (event) => {
    const details = event.target;
    if (!details.matches?.(POPOVER)) return;

    if (details.open) {
      // Close every other panel (except any this one sits inside).
      this.openPopovers.forEach((other) => {
        if (other !== details && !other.contains(details)) this.close(other);
      });
      if (details.dataset.popover === 'search') {
        details.querySelector('input[type="search"]')?.focus();
      }
      this.show();
    }

    this.toggleAttribute('data-panel-open', this.openPopovers.length > 0);
    this.updateHeaderBottom();
  };

  onKeydown = (event) => {
    if (event.key !== 'Escape') return;
    const details = event.target.closest(`${POPOVER}[open]`);
    if (!details) return;
    event.preventDefault();
    this.close(details, { focus: true });
  };

  // Close a panel when keyboard focus moves somewhere outside it.
  // relatedTarget is null when focus leaves the window or lands on nothing: outside clicks handle that.
  onFocusout = (event) => {
    const next = event.relatedTarget;
    if (!next) return;
    this.openPopovers.forEach((details) => {
      if (details.contains(event.target) && !details.contains(next)) this.close(details);
    });
  };

  onClick = (event) => {
    const closeButton = event.target.closest('[data-popover-close]');
    if (!closeButton) return;
    const details = closeButton.closest(POPOVER);
    if (details) this.close(details, { focus: true });
  };

  onDocumentClick = (event) => {
    this.openPopovers.forEach((details) => {
      if (!details.contains(event.target)) this.close(details);
    });
  };

  /* ---------- Cart count ---------- */

  onCartUpdated = (event) => {
    const count = event.detail?.itemCount;
    if (typeof count !== 'number') return;
    const bubble = this.querySelector('[data-cart-count]');
    const label = this.querySelector('[data-cart-label]');
    if (bubble) {
      bubble.textContent = String(count);
      bubble.removeAttribute('data-pop');
      void bubble.offsetWidth; // restart the pop animation
      bubble.setAttribute('data-pop', '');
    }
    // Liquid: use translated strings, e.g. 'sections.header.cart_count' with count
    if (label) label.textContent = `Cart, ${count} ${count === 1 ? 'item' : 'items'}`;
  };

  /* ---------- Theme editor ---------- */

  onBlockSelect = (event) => {
    if (!this.contains(event.target)) return;
    let details = event.target.closest(POPOVER);
    while (details) {
      details.open = true;
      details = details.parentElement?.closest(POPOVER);
    }
  };

  onBlockDeselect = (event) => {
    if (!this.contains(event.target)) return;
    this.openPopovers.forEach((details) => this.close(details));
  };

  /* ---------- Logo reveal (home page) ---------- */

  setupLogoReveal() {
    if (!this.hasAttribute('data-logo-reveal')) return;
    const logo = this.querySelector('[data-header-logo]');
    const firstSection = document.querySelector('main > :not(script, style, template)');
    if (!logo || !firstSection || !('IntersectionObserver' in window)) {
      this.setAttribute('data-logo-visible', '');
      return;
    }
    const barHeight = this.querySelector('.header')?.offsetHeight || 80;
    this.logoObserver = new IntersectionObserver(
      ([entry]) => {
        const visible = !entry.isIntersecting;
        if (visible === this.hasAttribute('data-logo-visible')) return;
        this.toggleAttribute('data-logo-visible', visible);
        logo.inert = !visible;
        if (visible) {
          // Keep the bar on screen for a moment so the logo can be seen arriving
          this.holdShownUntil = performance.now() + 1400;
          this.show();
        }
      },
      { rootMargin: `-${barHeight}px 0px 0px 0px`, threshold: 0 }
    );
    logo.inert = true;
    this.logoObserver.observe(firstSection);
  }

  /* ---------- Sticky and transparent ---------- */

  /** none | always | on-scroll-up. Public so the theme editor preview can switch it. */
  setSticky(mode) {
    this.dataset.sticky = mode;
    this.show();
  }

  show() {
    if (!this.hasAttribute('data-hidden')) return;
    this.removeAttribute('data-hidden');
    this.updateHeaderBottom();
  }

  updateScrolled() {
    if (this.hasAttribute('data-transparent')) {
      this.toggleAttribute('data-scrolled', window.scrollY > 8);
    }
  }

  onScroll = () => {
    if (this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = null;
      const y = window.scrollY;
      const delta = y - this.lastScrollY;
      this.lastScrollY = y;
      this.updateScrolled();
      this.updateHeaderBottom();

      if (this.dataset.sticky !== 'on-scroll-up') return;

      const busy =
        !motionAllowed() || this.hasAttribute('data-panel-open') || this.querySelector(':focus-visible');
      // Never hide near the top of the page, where the header is still in its normal position.
      const holding = this.holdShownUntil && performance.now() < this.holdShownUntil;
      if (busy || holding || y < this.offsetHeight * 2) {
        this.show();
      } else if (delta > 4) {
        this.setAttribute('data-hidden', '');
      } else if (delta < -4) {
        this.show();
      }
    });
  };

  updateHeaderBottom = () => {
    const header = this.querySelector('.header');
    if (!header) return;
    const bottom = Math.max(0, Math.round(header.getBoundingClientRect().bottom));
    document.documentElement.style.setProperty('--header-bottom', `${bottom}px`);
  };
}

if (!customElements.get('header-component')) {
  customElements.define('header-component', HeaderComponent);
}
