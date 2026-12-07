/*
  section-routine-steps.js
  ------------------------
  Extras for <routine-steps> (the Morning / Evening tablist itself is component-tabs.js):
    - Timeline rail: sets --line-top / --line-h on the visible [data-steps] (from the first dot's centre to the
      last one's) and --fill (down to the step whose dot has passed 60% of the screen height).
      Those steps get .is-lit; the last lit one gets .is-current. Reduced motion / animations off: all lit.
    - "Add all to bag" ([data-add-routine]): prototype only, bumps the header cart count by data-count via
      document "cart:updated" and confirms in the button and a polite status line.
      Liquid / live store: POST the routine's variant ids to /cart/add.js (items[]), then dispatch the real count.
*/

const section = document.querySelector('routine-steps');

if (section) {
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';
  let frame = 0;

  const update = () => {
    frame = 0;
    const list = section.querySelector('.routine__panel:not([hidden]) [data-steps]');
    if (!list) return;
    const steps = [...list.querySelectorAll('[data-step]')];
    const dots = steps.map((step) => step.querySelector('.routine__dot'));
    const box = list.getBoundingClientRect();
    const centre = (dot) => {
      const r = dot.getBoundingClientRect();
      return r.top + r.height / 2 - box.top;
    };
    const first = centre(dots[0]);
    const last = centre(dots[dots.length - 1]);
    list.style.setProperty('--line-top', `${first}px`);
    list.style.setProperty('--line-h', `${last - first}px`);

    const line = innerHeight * 0.6;
    let lit = calm() ? steps.length - 1 : -1;
    if (!calm()) dots.forEach((dot, i) => { if (dot.getBoundingClientRect().top < line) lit = i; });

    steps.forEach((step, i) => {
      step.classList.toggle('is-lit', i <= lit);
      step.classList.toggle('is-current', i === lit);
    });
    list.style.setProperty('--fill', lit < 0 ? '0px' : `${centre(dots[lit]) - first}px`);
  };

  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  // after a routine switch the other panel shows: measure it on the next frame
  section.querySelector('[role="tablist"]')?.addEventListener('click', () => setTimeout(update, 0));
  section.querySelector('[role="tablist"]')?.addEventListener('keydown', () => setTimeout(update, 0));
  update();

  // Add the whole routine
  const status = section.querySelector('[data-routine-status]');
  const say = (message) => {
    status.textContent = '';
    requestAnimationFrame(() => { status.textContent = message; });
  };

  section.querySelectorAll('[data-add-routine]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.state === 'added') return;
      const count = Number(button.dataset.count) || 0;
      const bubble = document.querySelector('[data-cart-count]');
      const itemCount = (parseInt(bubble?.textContent, 10) || 0) + count;
      document.dispatchEvent(new CustomEvent('cart:updated', { detail: { itemCount } }));
      const label = button.querySelector('[data-add-routine-label]');
      const original = label.textContent;
      button.dataset.state = 'added';
      label.textContent = `${button.dataset.label} routine added ✓`;
      say(`All ${count} ${button.dataset.label.toLowerCase()} products added to your bag. ${itemCount} items in bag.`);
      setTimeout(() => {
        delete button.dataset.state;
        label.textContent = original;
      }, 2200);
    });
  });
}
