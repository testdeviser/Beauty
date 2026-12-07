/*
  section-featured-product.js
  ---------------------------
  <featured-product>: product showcase with previous / next thumbnails.
    - Products come from the JSON in [data-products]; the first one is already rendered in the markup.
    - Side thumbnails (and Left / Right arrow keys while focus is in the stage) switch the product. The new photo
      slides in from that side (data-dir + .is-switching on the stage), the circle fades to the product's tone.
    - Size pills update price, compare-at, saving and stock; a sold-out size disables "Add to bag".
    - Quantity stepper (1 to 10). "Add to bag" dispatches the shared "cart:updated" event with the new count
      (prototype: header bubble + quantity; theme: POST /cart/add.js with the variant id and quantity).
    - Changes are announced in a polite status line. Reduced motion / animations off: no slide, instant swap.
*/

const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
const calm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.animations === 'off';

const stockText = (s) => (s === 0 ? 'Sold out in this size' : s <= 8 ? `Only ${s} left, order soon` : 'In stock, ready to ship');
const stockState = (s) => (s === 0 ? 'out' : s <= 8 ? 'low' : 'in');

class FeaturedProduct extends HTMLElement {
  connectedCallback() {
    try {
      this.products = JSON.parse(this.querySelector('[data-products]').textContent);
    } catch {
      return;
    }
    if (!this.products.length) return;
    this.index = 0;
    this.stage = this.querySelector('.fproduct__stage');
    this.$ = (sel) => this.querySelector(sel);

    this.$('[data-prev]').addEventListener('click', () => this.go(-1));
    this.$('[data-next]').addEventListener('click', () => this.go(1));
    this.stage.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); this.go(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); this.go(1); }
    });

    this.$('[data-sizes]').addEventListener('change', (event) => {
      if (!event.target.matches('input[type="radio"]')) return;
      this.product.selected = Number(event.target.value);
      this.renderVariant(true);
    });

    const qty = this.$('[data-qty-input]');
    this.querySelectorAll('[data-qty]').forEach((button) =>
      button.addEventListener('click', () => {
        qty.value = Math.min(10, Math.max(1, (Number(qty.value) || 1) + Number(button.dataset.qty)));
        this.renderQty();
      }),
    );
    qty.addEventListener('change', () => {
      qty.value = Math.min(10, Math.max(1, Math.round(Number(qty.value) || 1)));
      this.renderQty();
    });

    this.$('[data-add]').addEventListener('click', () => this.add());
    this.renderQty();
  }

  get product() {
    return this.products[this.index];
  }

  get variant() {
    return this.product.variants[this.product.selected];
  }

  at(offset) {
    const n = this.products.length;
    return this.products[(this.index + offset + n) % n];
  }

  go(step) {
    const n = this.products.length;
    this.index = (this.index + step + n) % n;
    const p = this.product;

    // photo: swap with a slide from the side that was pressed
    const img = this.$('[data-hero-img]');
    const apply = () => {
      img.src = p.img;
      img.alt = p.alt;
      img.width = p.w;
      img.height = p.h;
      img.style.setProperty('--img-shift', p.shift || '0%');
      if (p.shape) img.dataset.shape = p.shape; else delete img.dataset.shape;
    };
    this.stage.style.setProperty('--tone', p.tone);
    if (calm()) {
      apply();
    } else {
      this.stage.dataset.dir = step > 0 ? 'next' : 'prev';
      this.stage.classList.remove('is-switching');
      void this.stage.offsetWidth;
      apply();
      this.stage.classList.add('is-switching');
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.stage.classList.remove('is-switching'), 800);
    }

    // side thumbnails
    [['[data-prev]', this.at(-1), 'Previous'], ['[data-next]', this.at(1), 'Next']].forEach(([sel, q, word]) => {
      const button = this.$(sel);
      const thumb = button.querySelector('[data-thumb-img]');
      thumb.src = q.img;
      thumb.width = q.w;
      thumb.height = q.h;
      thumb.style.setProperty('--img-shift', q.shift || '0%');
      if (q.shape) thumb.dataset.shape = q.shape; else delete thumb.dataset.shape;
      button.querySelector('.fproduct__thumb-media').style.setProperty('--tone', q.tone);
      button.querySelector('[data-thumb-name]').textContent = q.name;
      button.querySelector('[data-thumb-price]').textContent = inr(q.variants[q.selected].price);
      button.setAttribute('aria-label', `${word} product: ${q.name}`);
    });

    // text
    this.querySelectorAll('[data-link]').forEach((a) => (a.href = `/products/${p.handle}`));
    this.$('[data-name]').textContent = p.name;
    this.$('[data-line]').textContent = p.line;
    this.$('[data-rating]').innerHTML = `<strong>${p.rating}</strong> (${p.reviews} reviews)`;
    this.$('[data-index]').textContent = String(this.index + 1).padStart(2, '0');

    // sizes
    this.$('[data-sizes]').innerHTML = p.variants
      .map(
        (v, i) => `<label class="fproduct__size"><input type="radio" name="FeaturedProductSize" value="${i}"${
          i === p.selected ? ' checked' : ''
        }${v.stock === 0 ? ' data-sold-out' : ''}><span>${v.size}</span></label>`,
      )
      .join('');

    this.$('[data-qty-input]').value = 1;
    this.renderVariant(false);
    this.renderQty();
    this.say(`Showing ${p.name}, ${this.index + 1} of ${n}.`);
  }

  renderVariant(announce) {
    const v = this.variant;
    this.$('[data-price]').textContent = inr(v.price);
    this.$('[data-compare]').textContent = inr(v.compare);
    this.$('[data-save]').textContent = `Save ${Math.round((1 - v.price / v.compare) * 100)}%`;
    const stock = this.$('[data-stock]');
    stock.dataset.state = stockState(v.stock);
    this.$('[data-stock-text]').textContent = stockText(v.stock);
    const add = this.$('[data-add]');
    add.disabled = v.stock === 0;
    this.$('[data-add-label]').textContent = v.stock === 0 ? 'Sold out' : 'Add to bag';
    if (!calm()) {
      const price = this.$('.fproduct__price');
      price.classList.remove('is-updating');
      void price.offsetWidth;
      price.classList.add('is-updating');
    }
    if (announce) this.say(`${v.size}: ${inr(v.price)}. ${stockText(v.stock)}.`);
  }

  renderQty() {
    const qty = Number(this.$('[data-qty-input]').value) || 1;
    this.$('[data-qty="-1"]').disabled = qty <= 1;
    this.$('[data-qty="1"]').disabled = qty >= 10;
  }

  add() {
    const add = this.$('[data-add]');
    if (add.disabled || add.dataset.state === 'added') return;
    const qty = Number(this.$('[data-qty-input]').value) || 1;
    const bubble = document.querySelector('[data-cart-count]');
    const itemCount = (parseInt(bubble?.textContent, 10) || 0) + qty;
    document.dispatchEvent(new CustomEvent('cart:updated', { detail: { itemCount } }));

    const label = this.$('[data-add-label]');
    add.dataset.state = 'added';
    label.textContent = 'Added to bag ✓';
    this.say(`${qty} × ${this.product.name}, ${this.variant.size}, added to your bag. ${itemCount} items in bag.`);
    setTimeout(() => {
      delete add.dataset.state;
      label.textContent = 'Add to bag';
    }, 2000);
  }

  say(message) {
    const status = this.$('[data-status]');
    status.textContent = '';
    requestAnimationFrame(() => (status.textContent = message));
  }
}

if (!customElements.get('featured-product')) customElements.define('featured-product', FeaturedProduct);
