/*
  section-ingredient-spotlight.js
  -------------------------------
  Motion for <ingredient-spotlight> (the tabs themselves are component-tabs.js).
    - When a panel is shown (tab change) it gets .is-entering for one run of the CSS entrance, and its
      strength figure ([data-count]) counts up from 0.
    - The first panel counts up once, when the section first scrolls into view.
    - Reduced motion / "Animations: off": the final number shows at once, no entrance class.
  The number is aria-hidden-free plain text that always ends on the real value, so screen readers and
  no-JS visitors read the correct strength.
*/

const calm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';

function countUp(el) {
  const target = Number(el.dataset.count) || 0;
  if (calm() || target === 0) {
    el.textContent = String(target);
    return;
  }
  const duration = 900;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(tick);
  };
  el.textContent = '0';
  requestAnimationFrame(tick);
}

function enter(panel) {
  panel.querySelectorAll('[data-count]').forEach(countUp);
  if (calm()) return;
  panel.classList.remove('is-entering');
  void panel.offsetWidth; // restart the CSS entrance
  panel.classList.add('is-entering');
  clearTimeout(panel._enterTimer);
  panel._enterTimer = setTimeout(() => panel.classList.remove('is-entering'), 1400);
}

document.querySelectorAll('ingredient-spotlight').forEach((section) => {
  const panels = [...section.querySelectorAll('[role="tabpanel"]')];
  if (!panels.length) return;

  const observer = new MutationObserver((records) => {
    records.forEach(({ target }) => {
      if (!target.hidden) enter(target);
    });
  });
  panels.forEach((panel) => observer.observe(panel, { attributes: true, attributeFilter: ['hidden'] }));

  // first view: count the visible panel once
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    io.disconnect();
    const shown = panels.find((panel) => !panel.hidden);
    if (shown) enter(shown);
  }, { threshold: 0.35 });
  io.observe(section.querySelector('.ingredients__body') || section);
});
