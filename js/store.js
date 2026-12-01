/* Cart and wishlist. Saved in the visitor's own browser, so no back end is needed. */
(function () {
  const root = new URL("../", document.currentScript.src);
  const byId = new Map(window.PRODUCTS.map(p => [p.id, p]));
  const KEY = "tenas-hairline";
  let memory = { cart: {}, wish: [] };

  function load() {
    let data = memory;
    try { data = JSON.parse(localStorage.getItem(KEY)) || memory; } catch {}
    // drop anything that is no longer sold or has been tampered with
    const cart = {};
    for (const [id, n] of Object.entries(data.cart || {}))
      if (byId.has(id) && Number.isInteger(n) && n > 0) cart[id] = Math.min(n, 99);
    const wish = Array.isArray(data.wish) ? data.wish.filter(id => byId.has(id)) : [];
    return { cart, wish };
  }
  function save(data) {
    memory = data;
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
    refresh();
    document.dispatchEvent(new Event("store"));
  }

  const Store = window.Store = {
    product: id => byId.get(id),
    link: id => new URL("p/" + id, root).href,
    naira: n => "₦" + n.toLocaleString("en-NG"),
    whatsapp: text => `https://wa.me/${window.BRAND.whatsapp}?text=${encodeURIComponent(text)}`,
    cart: () => Object.entries(load().cart).map(([id, qty]) => ({ ...byId.get(id), qty })),
    wishlist: () => load().wish.map(id => byId.get(id)),
    setQty(id, qty) {
      const d = load();
      if (qty > 0) d.cart[id] = Math.min(qty, 99); else delete d.cart[id];
      save(d);
    },
    add(id) {
      Store.setQty(id, (load().cart[id] || 0) + 1);
      toast(`${byId.get(id).name} added to cart`);
    },
    toggleWish(id) {
      const d = load(), had = d.wish.includes(id);
      d.wish = had ? d.wish.filter(x => x !== id) : [...d.wish, id];
      save(d);
      toast(had ? "Removed from wishlist" : "Saved to wishlist");
    },
    clear() { const d = load(); d.cart = {}; save(d); },
    refresh
  };

  // updates the number badges and heart buttons
  function refresh() {
    const d = load();
    const counts = { cart: Object.values(d.cart).reduce((a, b) => a + b, 0), wish: d.wish.length };
    document.querySelectorAll("[data-count]").forEach(b => {
      const n = counts[b.dataset.count];
      if (b.textContent !== String(n)) {
        b.textContent = n;
        b.classList.remove("flip"); void b.offsetWidth; b.classList.add("flip");
      }
      b.hidden = n === 0;
    });
    document.querySelectorAll("[data-wish]").forEach(b => {
      const on = d.wish.includes(b.dataset.wish);
      b.setAttribute("aria-pressed", on);
      const label = b.querySelector("span");
      if (label) label.textContent = on ? "Saved to wishlist" : "Save to wishlist";
    });
  }

  let timer;
  function toast(text) {
    const t = document.getElementById("toast"); if (!t) return;
    t.textContent = text; t.classList.add("show");
    clearTimeout(timer); timer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  document.addEventListener("click", e => {
    const add = e.target.closest("[data-add]"), wish = e.target.closest("[data-wish]");
    if (add) Store.add(add.dataset.add);
    if (wish) Store.toggleWish(wish.dataset.wish);
  });
  const sync = () => { refresh(); document.dispatchEvent(new Event("store")); };
  addEventListener("storage", sync);                      // changed in another tab
  addEventListener("pageshow", e => e.persisted && sync()); // came back with the Back button
  refresh();
})();
