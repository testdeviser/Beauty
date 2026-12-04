/*
  component-tabs.js
  -----------------
  Shared ARIA tablist behaviour (automatic activation) for sections that switch panels:
    <ingredient-spotlight>  vertical list of actives
    <routine-steps>         Morning / Evening toggle

  Markup: [role="tablist"] > [role="tab"][aria-controls], and [role="tabpanel"] with matching ids.
  Keys: arrow keys move and select (with wrap), Home / End jump to the first / last tab.
  Sets data-selected="<index>" on the tablist (the routine toggle thumb slides with it) and
  data-switched on a panel shown by the user (the routine steps replay their rise).
  Theme editor: shopify:block:select inside a panel selects that panel.
*/

class TabsSection extends HTMLElement {
  connectedCallback() {
    this.tablist = this.querySelector('[role="tablist"]');
    if (!this.tablist) return;
    this.tabs = [...this.tablist.querySelectorAll('[role="tab"]')];
    this.panels = this.tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
    this.current = Math.max(0, this.tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
    this.tablist.dataset.selected = String(this.current);

    this.tablist.addEventListener('click', (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) this.select(this.tabs.indexOf(tab));
    });
    this.tablist.addEventListener('keydown', (event) => this.onKey(event));

    this.onBlockSelect = (event) => {
      const index = this.panels.findIndex((panel) => panel?.contains(event.target));
      if (index > -1) this.select(index, { focus: false });
    };
    document.addEventListener('shopify:block:select', this.onBlockSelect);
  }

  disconnectedCallback() {
    document.removeEventListener('shopify:block:select', this.onBlockSelect);
  }

  onKey(event) {
    const last = this.tabs.length - 1;
    const map = {
      ArrowDown: this.current + 1,
      ArrowRight: this.current + 1,
      ArrowUp: this.current - 1,
      ArrowLeft: this.current - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in map)) return;
    event.preventDefault();
    let index = map[event.key];
    if (index > last) index = 0;
    if (index < 0) index = last;
    this.select(index);
  }

  select(index, { focus = true } = {}) {
    if (index === this.current || !this.tabs[index]) return;
    this.tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (this.panels[i]) this.panels[i].hidden = !selected;
    });
    this.panels[index]?.setAttribute('data-switched', '');
    this.tablist.dataset.selected = String(index);
    if (focus) this.tabs[index].focus();
    this.current = index;
  }
}

for (const name of ['ingredient-spotlight', 'routine-steps']) {
  if (!customElements.get(name)) customElements.define(name, class extends TabsSection {});
}
