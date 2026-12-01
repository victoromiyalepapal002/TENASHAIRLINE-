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
      el("p", { className: "price", textContent: Store.naira(p.price) }),
      el("div", { className: "controls" }, ...controls)));

  function render() {
    const items = Store.cart();
    $("#blank").hidden = items.length > 0;
    $("#checkout").hidden = items.length === 0;
    // remember which button had keyboard focus, because the list is redrawn
    const focus = document.activeElement?.getAttribute("aria-label");
    $("#lines").replaceChildren(...items.map(p => row(p,
      button("−", "step", `One less ${p.name}`, () => p.qty > 1 && Store.setQty(p.id, p.qty - 1)),
      el("span", { className: "qty", textContent: p.qty }),
      button("+", "step", `One more ${p.name}`, () => Store.setQty(p.id, p.qty + 1)),
      button("Remove", "share", `Remove ${p.name}`, () => Store.setQty(p.id, 0)))));
    if (focus) [...document.querySelectorAll("#lines button")].find(b => b.getAttribute("aria-label") === focus)?.focus();
    $("#total").textContent = Store.naira(items.reduce((sum, p) => sum + p.price * p.qty, 0));
  }

  function message(form) {
    const items = Store.cart();
    const lines = items.map((p, i) =>
      `${i + 1}. ${p.name}\n${p.qty} x ${Store.naira(p.price)} = ${Store.naira(p.price * p.qty)}\n${Store.link(p.id)}`);
    const details = [["name", "Name"], ["address", "Delivery address"], ["note", "Note"]]
      .map(([key, label]) => [label, form.elements[key].value.trim()])
      .filter(([, v]) => v).map(([label, v]) => `${label}: ${v}`);
    return [
      `Hello ${window.BRAND.name}, I want to order:` + (window.SAMPLE_MODE ? " (sample listing)" : ""),
      ...lines,
      `Items total: ${Store.naira(items.reduce((s, p) => s + p.price * p.qty, 0))}`,
      details.join("\n")
    ].filter(Boolean).join("\n\n");
  }

  $("#form").addEventListener("submit", e => {
    e.preventDefault();
    if (!Store.cart().length) return;
    const url = Store.whatsapp(message(e.target));
    const tab = window.open(url, "_blank");
    if (tab) tab.opener = null; else location.href = url;
  });
  $("#clear").onclick = () => confirm("Remove everything from your cart?") && Store.clear();
  document.addEventListener("store", render);
  render();
})();
