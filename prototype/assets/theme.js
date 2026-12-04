/*
  theme.js
  --------
  Global script, loaded with type="module" (deferred by default).
  Responsibilities:
    1. Decide whether motion is allowed (OS reduced-motion setting + theme setting).
    2. Level 2 motion: reveal [data-reveal] elements as they scroll into view.
    3. Level 3 motion: load GSAP from the theme's assets only when a section asks for it.

  Theme setting hook: <html data-animations="off"> disables all motion.
  GSAP files: <html data-gsap-src="assets/gsap.min.js" data-scrolltrigger-src="assets/ScrollTrigger.min.js">
  (in Liquid these become {{ 'gsap.min.js' | asset_url }}).
*/

const root = document.documentElement;
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/** True when animations are allowed right now. */
export function motionAllowed() {
  return !reducedMotionQuery.matches && root.dataset.animations !== 'off';
}

function syncMotionClass() {
  root.classList.toggle('js-motion', motionAllowed());
}

/* ---------- Level 2: scroll reveal ---------- */

let revealObserver;

function reveal(element) {
  element.classList.add('is-revealed');
  revealObserver?.unobserve(element);
}

/**
 * Observe [data-reveal] elements inside `scope`.
 * Children of a [data-reveal-group] get an increasing --reveal-index for a stagger.
 * Exported so sections added later (theme editor, AJAX) can call it again.
 */
export function initReveal(scope = document) {
  scope.querySelectorAll('[data-reveal-group]').forEach((group) => {
    group.querySelectorAll(':scope > [data-reveal]').forEach((child, index) => {
      child.style.setProperty('--reveal-index', String(index));
    });
  });

  const elements = scope.querySelectorAll('[data-reveal]:not(.is-revealed)');

  if (!motionAllowed() || !('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('is-revealed'));
    return;
  }

  revealObserver ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) reveal(entry.target);
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
  );

  elements.forEach((element) => {
    // Anything already on screen at load is shown straight away, with no animation.
    if (element.getBoundingClientRect().top < window.innerHeight) {
      element.style.transition = 'none';
      reveal(element);
      requestAnimationFrame(() => element.style.removeProperty('transition'));
    } else {
      revealObserver.observe(element);
    }
  });
}

/* ---------- Level 3: GSAP on demand ---------- */

const scriptCache = new Map();

function loadScript(src) {
  if (!src) return Promise.reject(new Error('Missing script src'));
  if (!scriptCache.has(src)) {
    scriptCache.set(
      src,
      new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.append(script);
      })
    );
  }
  return scriptCache.get(src);
}

/**
 * Load GSAP (and ScrollTrigger if asked) from the theme assets.
 * Resolves to window.gsap, or null when motion is not allowed:
 * callers must then render the static end state.
 */
export async function loadGSAP({ scrollTrigger = false } = {}) {
  if (!motionAllowed()) return null;
  await loadScript(root.dataset.gsapSrc);
  if (scrollTrigger) {
    await loadScript(root.dataset.scrolltriggerSrc);
    window.gsap.registerPlugin(window.ScrollTrigger);
  }
  return window.gsap;
}

/* ---------- Init ---------- */

syncMotionClass();
initReveal();

reducedMotionQuery.addEventListener('change', () => {
  syncMotionClass();
  if (!motionAllowed()) {
    document.querySelectorAll('[data-reveal]').forEach((element) => element.classList.add('is-revealed'));
  }
});

// Theme editor support: re-run reveal when a section is added or re-rendered.
document.addEventListener('shopify:section:load', (event) => initReveal(event.target));
