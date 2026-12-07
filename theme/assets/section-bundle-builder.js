/*
  section-bundle-builder.js
  -------------------------
  <bundle-builder>: pick up to data-max products into "Your ritual".
    - "Add to ritual" toggles a product (aria-pressed). Once the set is full, the other Add buttons are disabled.
    - Slots fill in pick order: thumb, name, price, remove (x). Removing frees the slot and re-enables the grid.
    - data-tiers = "% off" by item count (index = count), e.g. "0,0,5,10,15". The meter, reached tiers, hint,
      subtotal, saving and total update live. A polite status line announces each change.
    - Adding flies the product photo into its slot (skipped with reduced motion / animations off).
    - "Add ritual to bag" (2+ items): prototype only, bumps the header cart count via document "cart:updated".
      Liquid / live store: POST the variant ids to /cart/add.js, then dispatch the real count.
*/

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const X = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

class BundleBuilder extends HTMLElement {
  connectedCallback() {
    this.max = Number(this.dataset.max) || 4;
    this.tiers = (this.dataset.tiers || '').split(',').map(Number);
    this.cards = [...this.querySelectorAll('[data-product]')];
    this.slots = [...this.querySelectorAll('[data-slot]')];
    this.picked = []; // product ids in pick order
    this.$ = (sel) => this.querySelector(sel);

    this.cards.forEach((card) => {
      card.querySelector('[data-add]').addEventListener('click', (event) => this.toggle(card, event.currentTarget));
    });
    this.$('[data-slots]').addEventListener('click', (event) => {
      const remove = event.target.closest('[data-remove]');
      if (!remove) return;
      const card = this.cards.find((c) => c.dataset.product === remove.dataset.remove);
      this.remove(card);
      // keep focus somewhere sensible: that product's Add button
      card.querySelector('[data-add]').focus();
    });
    this.$('[data-cta]').addEventListener('click', () => this.addToBag());
    this.render();
  }

  get calm() {
    return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';
  }

  toggle(card) {
    if (this.picked.includes(card.dataset.product)) {
      this.remove(card);
      return;
    }
    if (this.picked.length >= this.max) return;
    this.picked.push(card.dataset.product);
    this.render();
    const slot = this.slots[this.picked.length - 1];
    this.fly(card, slot);
    this.say(`${card.dataset.name} added. ${this.picked.length} of ${this.max} picked. ${this.hintText()}`);
  }

  remove(card) {
    this.picked = this.picked.filter((id) => id !== card.dataset.product);
    this.render();
    this.say(`${card.dataset.name} removed. ${this.picked.length} of ${this.max} picked.`);
  }

  pct(count) {
    return this.tiers[Math.min(count, this.tiers.length - 1)] || 0;
  }

  nextTier(count) {
    for (let n = count + 1; n <= this.max; n++) {
      if (this.pct(n) > this.pct(count)) return { n, pct: this.pct(n) };
    }
    return null;
  }

  hintText() {
    const count = this.picked.length;
    const next = this.nextTier(count);
    if (!next) return count ? `You’re saving the most: ${this.pct(count)}% off your ritual.` : '';
    const more = next.n - count;
    return `Add ${more} more to save ${next.pct}%.`;
  }

  render() {
    const count = this.picked.length;
    const items = this.picked.map((id) => this.cards.find((c) => c.dataset.product === id));

    // Grid state
    this.cards.forEach((card) => {
      const on = this.picked.includes(card.dataset.product);
      const button = card.querySelector('[data-add]');
      card.classList.toggle('is-picked', on);
      button.setAttribute('aria-pressed', String(on));
      button.disabled = !on && count >= this.max;
      button.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${card.dataset.name} ${on ? 'from' : 'to'} your ritual`);
    });

    // Slots
    this.slots.forEach((slot, i) => {
      const card = items[i];
      const wasFilled = slot.dataset.filled;
      if (!card) {
        if (wasFilled) {
          slot.classList.remove('is-filled');
          delete slot.dataset.filled;
          slot.innerHTML = `<span class="bundle-slot__empty"><span class="bundle-slot__num">${i + 1}</span>Pick a product</span>`;
        }
        return;
      }
      if (wasFilled === card.dataset.product) return;
      slot.dataset.filled = card.dataset.product;
      slot.classList.remove('is-filled');
      void slot.offsetWidth; // restart the pop-in animation
      slot.classList.add('is-filled');
      const shift = card.dataset.shift ? ` style="--img-shift: ${card.dataset.shift};"` : '';
      slot.innerHTML = `
        <span class="bundle-slot__thumb" style="--tone: ${card.dataset.tone};"><img src="${card.dataset.img}" alt=""${shift}${card.dataset.fit ? ` data-fit="${card.dataset.fit}"` : ""}></span>
        <span class="bundle-slot__text"><span class="bundle-slot__name">${card.dataset.name}</span><span class="bundle-slot__price">${inr(card.dataset.price)}</span></span>
        <button type="button" class="bundle-slot__remove" data-remove="${card.dataset.product}" aria-label="Remove ${card.dataset.name}">${X}</button>`;
    });

    // Meter, tiers, hint
    this.$('[data-count]').textContent = count;
    this.$('[data-meter]').style.setProperty('--fill', `${(count / this.max) * 100}%`);
    this.querySelectorAll('[data-tier]').forEach((tier) => tier.classList.toggle('is-reached', count >= Number(tier.dataset.tier)));
    this.$('[data-hint]').textContent = count === 0 ? 'Add 2 products to start saving.' : this.hintText();

    // Totals
    const subtotal = items.reduce((sum, card) => sum + Number(card.dataset.price), 0);
    const saving = Math.round(subtotal * this.pct(count) / 100);
    const total = subtotal - saving;
    this.$('[data-subtotal]').textContent = inr(subtotal);
    this.$('[data-saving]').textContent = `−${inr(saving)}`;
    this.$('[data-total]').textContent = inr(total);
    const was = this.$('[data-was]');
    was.hidden = saving === 0;
    was.textContent = inr(subtotal);

    const cta = this.$('[data-cta]');
    cta.disabled = count < 2;
    this.$('[data-cta-label]').textContent = count < 2 ? 'Add ritual to bag' : `Add ${count} to bag · ${inr(total)}`;
  }

  fly(card, slot) {
    if (this.calm) return;
    const from = card.querySelector('img').getBoundingClientRect();
    const target = slot.querySelector('.bundle-slot__thumb');
    if (!target || !from.width) return;
    const to = target.getBoundingClientRect();
    const ghost = card.querySelector('img').cloneNode();
    ghost.className = 'bundle-fly';
    ghost.removeAttribute('style');
    Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    document.body.append(ghost);
    const scale = to.height / from.height;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      ghost.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
      ghost.style.opacity = '0.2';
    }));
    setTimeout(() => ghost.remove(), 700);
  }

  addToBag() {
    const count = this.picked.length;
    if (count < 2) return;
    const bubble = document.querySelector('[data-cart-count]');
    const itemCount = (parseInt(bubble?.textContent, 10) || 0) + count;
    document.dispatchEvent(new CustomEvent('cart:updated', { detail: { itemCount } }));
    const cta = this.$('[data-cta]');
    const label = this.$('[data-cta-label]');
    cta.dataset.state = 'added';
    label.textContent = 'Ritual added to bag ✓';
    this.say(`Your ritual of ${count} products was added to your bag. ${itemCount} items in bag.`);
    setTimeout(() => {
      delete cta.dataset.state;
      this.render();
    }, 2200);
  }

  say(message) {
    const status = this.$('[data-status]');
    status.textContent = '';
    requestAnimationFrame(() => { status.textContent = message; });
  }
}

if (!customElements.get('bundle-builder')) customElements.define('bundle-builder', BundleBuilder);
