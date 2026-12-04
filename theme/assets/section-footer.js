/*
  section-footer.js
  -----------------
  <footer-marquee>: copies the band's group once so the CSS loop (translate -50%) is seamless. The copy is
    aria-hidden and its links are out of the tab order, so screen readers and keyboards meet each link once.
    The pause button toggles data-paused (hover and focus also pause, in CSS).
  Clock: [data-clock] shows the time in data-timezone, updated every 30 s ("16:51 Mumbai (IST)").
  Newsletter (PROTOTYPE ONLY): checks the email and consent, then shows a thank-you line instead of posting.
    Liquid team: let {% form 'customer' %} post; show form.errors and form.posted_successfully? the same way.
  Back to top: smooth scroll (instant with reduced motion), then focus #MainContent.
  Year: [data-year] gets the current year.
*/

const reduceMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';

class FooterMarquee extends HTMLElement {
  connectedCallback() {
    const track = this.querySelector('[data-marquee-track]');
    const group = track?.firstElementChild;
    if (group && track.children.length === 1) {
      const copy = group.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('a, button').forEach((el) => el.setAttribute('tabindex', '-1'));
      track.append(copy);
    }
    const toggle = this.querySelector('[data-marquee-toggle]');
    toggle?.addEventListener('click', () => {
      const paused = toggle.getAttribute('aria-pressed') !== 'true';
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.setAttribute('aria-label', paused ? 'Play scrolling text' : 'Pause scrolling text');
      this.toggleAttribute('data-paused', paused);
    });
  }
}

if (!customElements.get('footer-marquee')) customElements.define('footer-marquee', FooterMarquee);

/* ---------- Live clock ---------- */
document.querySelectorAll('[data-clock]').forEach((clock) => {
  const timeZone = clock.dataset.timezone;
  const city = clock.dataset.city || '';
  let format;
  try {
    format = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone, timeZoneName: 'short' });
  } catch {
    return; // unknown time zone: keep the static text
  }
  const tick = () => {
    const parts = format.formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type)?.value || '';
    let zone = get('timeZoneName');
    if (timeZone === 'Asia/Kolkata') zone = 'IST'; // browsers print "GMT+5:30"
    clock.textContent = `${get('hour')}:${get('minute')} ${city} (${zone})`;
  };
  tick();
  setInterval(tick, 30000);
});

document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

/* ---------- Newsletter (prototype) ---------- */
document.querySelectorAll('[data-newsletter]').forEach((form) => {
  const email = form.querySelector('input[type="email"]');
  const consent = form.querySelector('input[type="checkbox"]');
  const success = form.querySelector('[data-success]');
  const showError = (field, key, show) => {
    const message = form.querySelector(`[data-error="${key}"]`);
    if (message) message.hidden = !show;
    field.setAttribute('aria-invalid', String(show));
  };

  email?.addEventListener('input', () => showError(email, 'email', false));
  consent?.addEventListener('change', () => showError(consent, 'consent', false));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const consentOk = consent.checked;
    showError(email, 'email', !emailOk);
    showError(consent, 'consent', !consentOk);
    if (!emailOk) return email.focus();
    if (!consentOk) return consent.focus();

    const name = form.querySelector('input[name="contact[first_name]"]')?.value.trim();
    success.textContent = `Thank you${name ? `, ${name}` : ''}! You're on the FAIR list.`;
    form.reset();
  });
});

/* ---------- Back to top ---------- */
document.querySelectorAll('[data-back-to-top]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
    document.getElementById('MainContent')?.focus({ preventScroll: true });
  });
});
