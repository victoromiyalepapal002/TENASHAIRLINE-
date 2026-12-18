(function () {
  const $ = s => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids); return n;
  };
  const button = (text, className, label, onclick) => {
    const b = el("button", { type: "button", textContent: text, className, onclick });
    b.setAttribute("aria-label", label); return b;
  };
  const row = (p, ...controls) => el("li", {},
    el("a", { className: "thumb", href: Store.link(p.id) }, el("img", { src: p.image, alt: "", width: 80, height: 100 })),
    el("div", {},
      el("h2", {}, el("a", { href: Store.link(p.id), textContent: p.name })),
      ...(Number.isFinite(p.price) ? [el("p", { className: "price", textContent: Store.naira(p.price) })] : []),
      el("div", { className: "controls" }, ...controls)));

  function render() {
    const items = Store.wishlist();
    $("#blank").hidden = items.length > 0;
    $("#lines").replaceChildren(...items.map(p => row(p,
      button("Add to cart", "btn order", `Add ${p.name} to cart`, () => Store.add(p.id)),
      button("Remove", "share", `Remove ${p.name}`, () => Store.toggleWish(p.id)))));
  }
  document.addEventListener("store", render);
  render();
})();
